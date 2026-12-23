import assert from "node:assert/strict";

const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
const site = "https://www.usefulkit.io";
async function get(path) {
  const response = await fetch(origin + path, { headers: { "User-Agent": "Googlebot" } });
  assert.equal(response.status, 200, path);
  return (await response.text()).replace(/<script>[^<]*<\/script>/g, "");
}

const sitemap = await get("/sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.ok(urls.every(url => new URL(url).origin === site));
assert.ok(urls.includes(site + "/categories/roblox-tools"));
assert.ok((await get("/robots.txt")).includes(site + "/sitemap.xml"));
const home = await get("/");
assert.match(home, /<title>[^<]*Roblox[^<]*UsefulKit<\/title>/);
assert.ok(home.includes('rel="canonical" href="' + site + '"'));
const directory = await get("/tools");
assert.match(directory, /<h1[^>]*>All Roblox Tools<\/h1>/);
for (const page of [home, directory]) {
  assert.doesNotMatch(page, /href="\/tools\/(?!roblox-)|Everyday Tools|Browse By Category|file converters/i);
}
const category = await get("/categories/roblox-tools");
const lookups = urls.filter(url => url.startsWith(site + "/tools/roblox-"));
const finder = "/tools/roblox-username-to-id";
const reverse = "/tools/roblox-user-id-lookup";
assert.ok(home.split("<main")[1].split("</header>")[0].includes('href="' + finder + '"'));
for (const slug of ["username-to-id", "user-id-lookup", "outfit-viewer", "item-lookup", "decal-id-finder", "tax-calculator"]) {
  assert.ok(lookups.includes(site + "/tools/roblox-" + slug), slug);
}
for (const url of lookups) {
  const path = new URL(url).pathname;
  for (const page of [home, category, directory]) assert.ok(page.includes('href="' + path + '"'), path);
  const html = await get(path);
  assert.ok(html.includes('rel="canonical" href="' + url + '"'), path);
  assert.doesNotMatch(html, /bulk text cleanup|Calculation Logic|formatting and line breaks/i);
  assert.equal(html.split('href="/roblox/games/anime-pixel-legends"').length - 1, 1, path);
  assert.match(html, /How It Works<\/h2>[\s\S]*?<\/section>\s*<aside aria-label="Roblox game guide"/, path);
  const related = html.split("Related Tools</h2>")[1]?.split("</section>")[0];
  assert.ok(related, path);
  const links = [...related.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  assert.ok(new Set(links).size >= 3 && links.every(link => link !== path && lookups.includes(site + link)), path);
  if (path === "/tools/roblox-player-lookup" || path === "/tools/roblox-user-groups-lookup") {
    assert.ok(links.includes(finder) && links.includes(reverse), path);
  }
  if (path === finder || path === reverse) {
    const main = html.split("<main")[1].split("</main>")[0];
    const header = main.split("</header>")[0];
    const name = path === finder ? "Roblox User ID Finder" : "Roblox User ID Lookup";
    assert.ok(html.includes("<title>" + name), path);
    assert.ok(header.includes(">" + name + "</h1>"), path);
    assert.equal(main.match(/<form\b/g)?.length, 1, path);
    assert.match(header, /<form\b[^>]*>[\s\S]*?<input type="search"/, path);
    assert.ok(header.includes(path === finder ? "Find user ID" : "Find username"), path);
    assert.ok(main.includes("roblox.com/users/"), path);
    assert.ok(links.includes(path === finder ? reverse : finder), path);
    assert.doesNotMatch(main, /Choose lookup mode|Lookup Status|compliance-sensitive/i);
  }
  const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  const faq = schemas.map(match => JSON.parse(match[1])).find(item => item["@type"] === "FAQPage");
  assert.ok(faq?.mainEntity.length >= 2, path);
}
assert.match(await get("/tools/word-counter"), /Word Counter/);
console.log("SEO checks passed for home, robots, sitemap, category, word counter and", lookups.length, "Roblox tools.");
