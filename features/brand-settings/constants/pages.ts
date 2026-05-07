export const AVATAR_GRADIENTS = [
  "bg-gradient-to-br from-purple-400 to-pink-400",
  "bg-gradient-to-br from-blue-400 to-cyan-400",
  "bg-gradient-to-br from-orange-400 to-red-400",
  "bg-gradient-to-br from-green-400 to-teal-400",
];

export const DISCONNECT_CONFIG = {
  page: {
    title: (brandName: string) => `Disconnect Page from ${brandName}?`,
    description: (brandName: string) =>
      `This will disconnect this page from ${brandName}, removing access to the page and any linked Instagram account. You can reconnect anytime.`,
  },
  instagram: {
    title: (brandName: string) => `Disconnect Instagram Account from ${brandName}?`,
    description: (brandName: string) =>
      `This will disconnect this Instagram account from ${brandName}. You can reconnect it anytime.`,
  },
  tiktok: {
    title: (brandName: string) => `Disconnect TikTok Account from ${brandName}?`,
    description: (brandName: string) =>
      `This will disconnect this TikTok account from ${brandName}. The account remains connected and can be linked to a brand again anytime.`,
  },
} as const;
