// Single source of truth for all brand identity.
// Update this file to rebrand the product.
export const BRAND = {
  name: "Aisha",
  aiName: "Aisha AI",
  fullName: "Aisha Amplifier",
  description: "AI-powered social media management",

  manifest: {
    name: "Aisha Amplifier",
    shortName: "Aisha",
    description: "Create Stunning AI Content with Custom Personas",
    backgroundColor: "#1D0231",
    themeColor: "#FFBF00",
    logoSrc: "/aisha_logo.svg",
  },

  // Hex values for reference / non-CSS usage (e.g. manifest, meta tags).
  // The canonical CSS tokens live in app/brand-variables.css.
  colors: {
    primary: "#FFBF00",
    primaryDark: "#1D0231",
    brandAi: "#7C86FF",
  },
} as const;
