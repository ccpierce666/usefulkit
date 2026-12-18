import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/asset-tools.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { calculate, extractId } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));

assert.equal(extractId("https://www.roblox.com/users/156/profile", true), "156");
assert.equal(extractId("https://create.roblox.com/store/asset/2513175982/name", false), "2513175982");
assert.equal(extractId("www.roblox.com/catalog/1029025/hat", false), "1029025");
assert.equal(extractId("rbxassetid://123", false), "123");
assert.equal(extractId("https://example.org/catalog/123", false), "");
assert.equal(extractId("https://www.roblox.com/users/156/profile", false), "");
assert.deepEqual(calculate("1000","30",false), { gross:1000, fee:300, net:700 });
assert.equal(calculate("100","30",true).gross, 143);
assert.equal(calculate("100","100",true), null);
assert.equal(calculate("-1","30",false), null);
for (const rate of ["0","12.75","30","99.99"]) {
  for (let n=1; n<=1000; n++) {
    const {gross,net} = calculate(String(n),rate,true);
    assert.equal(net,n);
    if (gross>1) assert.ok(calculate(String(gross-1),rate,false).net<n);
  }
}
console.log("Asset links and 4,000 minimum-price calculations passed.");
