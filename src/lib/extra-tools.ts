export const extraTools: Record<string, {
  mode: "item" | "outfit" | "decal" | "tax"; name: string; summary: string; steps: string[];
  faq: {question:string;answer:string}[]; related:string[];
}> = {
  "roblox-outfit-viewer": {
    mode: "outfit",
    name: "Roblox Outfit Viewer",
    summary: "See the public items a player is wearing now, with asset IDs and links to item details.",
    steps: ["Enter a username, numeric ID or profile link.","Search and choose an equipped item.","Open Item details for its public price and creator."],
    faq: [
      { question: "Does this show saved outfits?", answer: "Only the current public avatar is included. Saved outfits and private inventories are excluded." },
      { question: "Why is an image missing?", answer: "Roblox renders previews separately. An item ID can still be available while an image is pending." },
    ],
    related: ["roblox-item-lookup","roblox-avatar-lookup","roblox-player-lookup"],
  },
  "roblox-item-lookup": {
    mode: "item",
    name: "Roblox Item Lookup",
    summary: "Look up a Roblox asset ID or catalog link to check the creator, description and public sale price.",
    steps: ["Paste an asset number or a Roblox catalog URL.","Check the extracted number and select Search.","Compare the name and creator with the official listing."],
    faq: [
      { question: "Is this a resale valuation?", answer: "No. Only a listed direct sale price is shown. An unavailable price does not mean the item is free." },
      { question: "Can I enter a bundle ID?", answer: "Bundle numbers and asset IDs belong to separate catalogs. Enter the individual asset URL instead." },
    ],
    related: ["roblox-outfit-viewer","roblox-decal-id-finder","roblox-tax-calculator"],
  },
  "roblox-decal-id-finder": {
    mode: "decal",
    name: "Roblox Decal ID Finder",
    summary: "Search public decals by keyword or extract an asset ID from a Roblox Creator Store link.",
    steps: ["Paste a decal link or enter a keyword such as clouds.","Use Search to check the asset type or browse matching thumbnails.","Copy the numeric asset ID or its rbxassetid URI."],
    faq: [
      { question: "Is a decal ID the same as an image ID?", answer: "No. The decal asset references an image. This tool returns the decal asset number, not the underlying texture ID." },
      { question: "Does copying an ID grant permission?", answer: "No. Check creator permissions and asset availability before using a decal in Studio." },
    ],
    related: ["roblox-item-lookup","roblox-outfit-viewer","roblox-game-lookup"],
  },
  "roblox-tax-calculator": {
    mode: "tax",
    name: "Robux Tax Calculator",
    summary: "Estimate Robux after fees or find the minimum sale price for a target payout.",
    steps: ["Choose Sale price or Target payout.","Enter a whole Robux amount and confirm the fee percentage.","Copy the estimated payout or minimum price."],
    faq: [
      { question: "Why does 100 Robux require a price of 143?", answer: "At a 30% fee, 142 × 0.70 gives 99.4. Rounding down yields 99. A price of 143 yields 100." },
      { question: "Does this rate cover every sale?", answer: "No. The default models your own pass sold in your own experience. Other channels and regional prices can change the payout." },
    ],
    related: ["roblox-item-lookup","roblox-game-lookup","roblox-group-lookup"],
  },
};
