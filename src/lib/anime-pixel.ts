import roster from "./pixel-roster.json";
export const base = "/roblox/games/anime-pixel-legends";
export const game = "Anime Pixel Legends";
export const play = base + "/play";
export const pages = [
  {slug:"", label:"Overview", title:"Game Guide & Tools", intro:"Plan a four-hero team, check reward requirements and work out how many gems you need for your next Mythic."},
  {slug:"best-team", label:"Best Team", title:"Best Team Recommendations", intro:"Choose a four-hero team for Story, waves or raids. Check front and back positions and swap in heroes you own."},
  {slug:"team-builder", label:"Team Builder", title:"Team Builder", intro:"Build a four-hero lineup from 90 heroes, swap front and back positions, and save or share your team."},
  {slug:"my-roster", label:"My Roster", title:"My Roster & Collection Tracker", intro:"Track your 90-hero collection, levels, stars and awakenings. Find missing heroes and build teams with your own roster."},
  {slug:"banners", label:"Banners", title:"Banner Tracker & Rotation Timer", intro:"Log the Standard banner from your game, track the remaining time and check which featured Mythics you still need."},
  {slug:"summon-simulator", label:"Summon Simulator", title:"Summon Simulator", intro:"Try single, 10 or 50 pulls across Normal, Gold and Diamond. Track simulated gem costs, hero drops and shared Mythic pity."},
  {slug:"tier-list", label:"Tier list", title:"Tier List by Team Role", intro:"Compare selected heroes for a balanced team, a stronger front line or a lower-rarity Story run."},
  {slug:"characters", label:"Characters", title:"Character Guide & Role Finder", intro:"Search all 90 base heroes by name, rarity or element. Filter by role to find a substitute for a missing team member."},
  {slug:"gallery", label:"Hero gallery", title:"Character Art Gallery", intro:"Browse pixel art by role, rarity or element. Select a portrait to view stats, positioning and awakening details."},
  {slug:"codes", label:"Codes", title:"Codes, Rewards & Level Requirements", intro:"Check the reported minimum level for each code and copy it into the game. Availability may change without notice."},
  {slug:"pity-calculator", label:"Pity calculator", title:"Mythic Pity Calculator", intro:"Enter your shared pity counter and gem balance to compare Normal, Gold and Diamond summons."},
  {slug:"compare", label:"Compare", title:"Hero Comparison Tool", intro:"Pick two heroes to compare HP, attack, bonuses and awakened forms. Share the page URL to show your selected pair."},
];
const picks = [
  ["Soul King","Divine","Ranged","Light","Back line. Restores allied energy while draining enemies’ energy every eight seconds."],
  ["Absolute Despair","Secret","Ranged","Light","Back line. Try this Light attacker behind a tank when you already have healing."],
  ["Crimson Lioness","Secret","Fighter","Fire","Front line. A Fire damage pick when your team survives but cannot finish a wave."],
  ["Final Moon Fang","Secret","Fighter","Dark","Front line. Try this Dark fighter alongside a dedicated tank."],
  ["Number One Hero","Secret","Fighter","Light","Front line. Pair with a tank to leave two back slots for energy and healing."],
  ["Wind Spirit Mage","Mythic","Ranged","Nature","Back line. Use as a Nature damage option when your front line holds."],
  ["Phantom Knight","Mythic","Tank","Light","Front line. Protect a fragile damage dealer before adding another fighter."],
  ["Pure-White Devil","Mythic","Tank","Dark","Front line. A Dark alternative to Phantom Knight for a defensive slot."],
  ["Tempest Slime","Mythic","Fighter","Water","Front line. Compare this Water fighter against your Fire options at equal gear."],
  ["Ashen Knight Commander","Mythic","Fighter","Light","Front line. A Light fighter to try before chasing a Secret replacement."],
  ["Golden Gangstar","Legendary","Healer","Nature","Back line. Try this healer if your front line falls late in a wave."],
  ["Silver Princess","Legendary","Healer","Light","Back line. Pair with Stone World Scientist for a Legendary Story core."],
  ["Stone World Scientist","Legendary","Support","Nature","Back line. Start with a healer and two front-line allies in Story."],
] as const;

export const frames:Record<string,string> = {
  Divine:"#facc15", Secret:"#ec4899", Mythic:"#ef4444",
  Legendary:"#f97316", Epic:"#a855f7", Rare:"#3b82f6",
};
export const heroes = roster.map(hero=>({
  ...hero, note:picks.find(p=>p[0]===hero.name)?.[4],
}));
export const profiles = base+"/characters/";
export const codes = [
  ["CONTRACTQUEEN",25,50000,0,500],["310KCCU",55,450000,100000,1500],
  ["200KCCU",50,150000,50000,500],["150KCCU",50,300000,50000,500],
  ["100KCCU",40,300000,50000,500],["50KCCU",30,200000,50000,500],
] as const;
export const pulls = [["Normal",1],["Gold",15],["Diamond",75]] as const;
export function estimate(pity:number, gems:number, points:number) {
  const count = Math.ceil((5000-pity)/points);
  const cost = count * points * 100;
  return {count, cost, short:Math.max(cost-gems,0)};
}
