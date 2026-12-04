import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Behind the Keys",
    short_name: "Behind the Keys",
    lang: "fr",
    display: "standalone",
    background_color: "#F8F9FA",
    theme_color: "#18181B",
    start_url: "/",
    icons: [
      { src: "/icon1", sizes: "192x192", type: "image/png" },
      { src: "/icon", sizes: "512x512", type: "image/png" },
    ],
  };
}
