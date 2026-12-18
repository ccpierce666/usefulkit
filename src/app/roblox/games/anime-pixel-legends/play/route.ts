export function GET() {
  return new Response(null, {
    status: 307,
    headers: { Location: "https://www.roblox.com/games/127888232241302/Anime-Pixel-Legends", "X-Robots-Tag": "noindex" },
  });
}
