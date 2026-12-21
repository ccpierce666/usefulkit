# Roblox daily chart

The initial snapshot uses Roblox Explore Top Playing Now. Visits and favorites were supplemented with Rolimon's public game list by root place ID. Local icons come from Roblox CDN. Confirm image usage rights before release.

Manual refresh from the project root with Node 20+
- node scripts/update-roblox-chart.mjs
- node scripts/chart-icons.mjs

For daily production refresh configure CRON_SECRET and a separate Redis REST database with UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL and KV_REST_API_TOKEN) in Vercel. Do not commit secrets. Cron runs at 03:57 UTC subject to platform scheduling. GET /api/refresh-chart requires a Bearer token matching CRON_SECRET. No scheduled Git commits. Cached local images only update on a manual refresh and deployment. Failed chart requests keep the previous snapshot. No history is invented on first launch.
