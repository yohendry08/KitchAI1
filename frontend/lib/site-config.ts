export const siteConfig = {
  restaurantName: process.env.NEXT_PUBLIC_RESTAURANT_NAME || "KitchAI",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contacto@kitchai.com",
  contactPhone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "+1 234 557 880",
  address: process.env.NEXT_PUBLIC_RESTAURANT_ADDRESS || "Calle Bonita 4:45, Ciudad Gourmet",
  openTime: process.env.NEXT_PUBLIC_OPEN_TIME || "11:00",
  closeTime: process.env.NEXT_PUBLIC_CLOSE_TIME || "22:00",
  copyrightYear: process.env.NEXT_PUBLIC_COPYRIGHT_YEAR || "2026",
  mapEmbedUrl:
    process.env.NEXT_PUBLIC_MAP_EMBED_URL ||
    "https://www.openstreetmap.org/export/embed.html?bbox=-99.175%2C19.41%2C-99.165%2C19.42&layer=mapnik",
}
