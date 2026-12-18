export function extractId(raw: string, player: boolean) {
  const text = raw.trim();
  if (/^\d+$/.test(text)) return text;
  if (!player && /^rbxassetid:\/\/\d+$/i.test(text)) return text.split("//")[1];
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : "https://" + text);
    if (!/^(?:www\.|create\.|assetdelivery\.)?roblox\.com$/i.test(url.hostname)) return "";
    if (player) return url.pathname.match(/^\/(?:[a-z-]+\/)?users\/(\d+)\/profile\/?$/i)?.[1] || "";
    if (/^\/(?:v1\/)?asset\/?$/i.test(url.pathname)) return url.searchParams.get("id")?.match(/^\d+$/)?.[0] || "";
    return url.pathname.match(/^\/(?:[a-z-]+\/)?(?:catalog|library|store\/asset|marketplace\/asset)\/(\d+)(?:\/|$)/i)?.[1] || "";
  } catch { return ""; }
}

export function calculate(amount: string, rate: string, reverse: boolean) {
  if (!/^\d{1,10}$/.test(amount) || !/^\d{1,2}(?:\.\d{1,2})?$/.test(rate)) return null;
  const keep = 10000 - Math.round(Number(rate) * 100);
  const gross = reverse ? Math.ceil(Number(amount) * 10000 / keep) : Number(amount);
  if (!Number.isSafeInteger(gross) || gross <= 0) return null;
  const net = Math.floor(gross * keep / 10000);
  return { gross, net, fee: gross - net };
}
