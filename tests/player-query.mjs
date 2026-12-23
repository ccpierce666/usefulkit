import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/player-query.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { parsePlayerQuery } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));

for (const link of [
  "https://www.roblox.com/users/156/profile",
  "roblox.com/users/156/profile/",
  " https://www.roblox.com/pt-br/users/156/profile?ref=abc#about ",
]) {
  assert.deepEqual(parsePlayerQuery(link), { mode: "userId", value: "156", source: "profile_link" });
}
assert.deepEqual(parsePlayerQuery(" 156 "), { mode: "userId", value: "156", source: "userId" });
assert.deepEqual(parsePlayerQuery("@156"), { mode: "username", value: "156", source: "username" });
assert.deepEqual(parsePlayerQuery(" @builderman "), { mode: "username", value: "builderman", source: "username" });
for (const invalid of [
  "", "0", "-156", "1.5", "9007199254740993", "@", "display name",
  "https://example.org/users/156/profile", "https://roblox.com.example.org/users/156/profile",
  "https://www.roblox.com/users/0/profile", "roblox.com/groups/156", "roblox.com/games/156/test",
]) {
  assert.equal(parsePlayerQuery(invalid), null, invalid);
}
console.log("Player usernames, user IDs and profile links passed.");
