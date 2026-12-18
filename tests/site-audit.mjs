const origin=process.env.TEST_ORIGIN||"http://127.0.0.1:3000";
const site="https://www.usefulkit.io";
const fetchPage=async path=>fetch(origin+path,{redirect:"manual",headers:{"User-Agent":"Googlebot"}});
const xml=await (await fetchPage("/sitemap.xml")).text();
const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
const paths=new Set(urls.map(u=>new URL(u).pathname));
const links=new Set(),issues=[],titles=new Map(),descs=new Map();
if(!urls.length||urls.length!==paths.size)issues.push("Empty/duplicate sitemap");
let i=0;
await Promise.all(Array.from({length:5},async()=>{
while(i<urls.length){
 const url=urls[i++],path=new URL(url).pathname;
 const response=await fetchPage(path);
 const raw=await response.text();
 const html=raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,"");
 const check=(ok,label)=>{if(!ok) issues.push(path+" "+label)};
 if(path.includes("/anime-pixel-legends")){
   check(html.includes('property="og:image"'),"missing image");
   check(html.includes('name="twitter:title"')&&!html.includes('name="twitter:title" content="UsefulKit"'),"twitter title");
   check([...raw.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].some(m=>JSON.parse(m[1])["@type"]==="BreadcrumbList"),"breadcrumb");
 }
 check(response.status===200,response.status);
 check(html.includes('rel="canonical" href="'+url+'"'),"canonical "+html.match(/rel="canonical" href="([^"]*)"/)?.[1]);
 check(!/name="robots" content="[^"]*noindex/.test(html),"noindex");
 check((html.match(/<h1\b/g)||[]).length===1,"h1");
 for(const [map,value,label] of [[titles,html.match(/<title>(.*?)<\/title>/)?.[1],"title"],[descs,html.match(/name="description" content="([^"]*)"/)?.[1],"description"]]){
 check(value&&!map.has(value),label+" duplicate/missing "+map.get(value));map.set(value,path);
 }
 for(const m of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g))links.add(m[1]);
}
}));
for(const p of links)if(!paths.has(p)){
 const r=await fetchPage(p);await r.body?.cancel();if(r.status>=400)issues.push("broken "+p);
}
console.log(paths.size,"pages",links.size,"links",issues.length,"issues",issues.slice(0,20));
if(issues.length)process.exitCode=1;
