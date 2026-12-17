import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const id = params.get("id") ?? "";
  const view = params.get("view");
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(+id) ||
      (view !== "headshot" && view !== "bust" && view !== "body" && view !== "thumb")) {
    return new Response(null, { status: 400 });
  }
  const path = view === "thumb" ? "avatar-headshot" : view === "body" ? "avatar" : "avatar-" + view;
  const size = view === "thumb" ? 150 : view === "headshot" ? 720 : 420;
  const signal = AbortSignal.timeout(13000);
  try {
    let imageUrl: string;
    if (process.env.NODE_ENV === "development" && process.env.USE_DEPLOYED_PLAYER_LOOKUP === "1") {
      // The local network cannot reliably reach thumbnails.roblox.com.
      const profile = await fetch("https://www.usefulkit.io/api/roblox-user?userId=" + id,
        { signal, redirect: "error", next: { revalidate: 120 } });
      const headshot = (await profile.json()).user?.avatarUrl;
      if (!headshot?.includes("/352/352/AvatarHeadshot/")) return new Response(null, { status: 503 });
      const variant = view === "body" ? "Avatar" : view === "bust" ? "AvatarBust" : "AvatarHeadshot";
      imageUrl = headshot.replaceAll("AvatarHeadshot", variant).replace("/352/352/", "/" + size + "/" + size + "/");
    } else {
      // The headshot metadata endpoint supports 420px. Try the larger CDN rendition below.
      const apiSize = view === "headshot" ? 420 : size;
      const meta = await fetch(
        "https://thumbnails.roblox.com/v1/users/" + path + "?userIds=" + id +
        "&size=" + apiSize + "x" + apiSize + "&format=Png&isCircular=false",
        { signal, next: { revalidate: 120 } },
      );
      if (!meta.ok) return new Response(null, { status: meta.status });
      const row = (await meta.json()).data?.[0];
      if (row?.state !== "Completed" || !row.imageUrl) return new Response(null, { status: 503 });
      imageUrl = row.imageUrl;
    }
    const url = new URL(imageUrl);
    if (url.origin !== "https://tr.rbxcdn.com") throw new Error();
    let png: Response | undefined;
    if (view === "headshot" && url.pathname.includes("/420/420/AvatarHeadshot/")) {
      const large = new URL(url);
      large.pathname = url.pathname.replace("/420/420/", "/720/720/");
      const candidate = await fetch(large, {
        redirect: "error", signal: AbortSignal.any([signal, AbortSignal.timeout(3500)]),
      }).catch(() => null);
      if (candidate?.ok && candidate.headers.get("content-type")?.toLowerCase().startsWith("image/png")) {
        png = candidate;
        url.pathname = large.pathname;
      }
    }
    png ??= await fetch(url, { redirect: "error", signal });
    if (!png.ok || !png.headers.get("content-type")?.toLowerCase().startsWith("image/png")) throw new Error();
    return new Response(png.body, { headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=120",
      "X-Avatar-URL": url.href,
      "X-Robots-Tag": "noindex",
    } });
  } catch {
    return new Response(null, { status: signal.aborted ? 504 : 502 });
  }
}
