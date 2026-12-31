import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Decimal — School management for Kenyan CBE schools",
    short_name: "Decimal",
    description:
      "Decimal is a Kenyan CBE school management platform for administration, academics, attendance, finance, admissions, communication and timetabling.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F1FA",
    theme_color: "#7C3AED",
    lang: "en-KE",
    icons: [
      {
        src: "/logo-mark.png",
        sizes: "828x935",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "113x128",
        type: "image/png",
      },
    ],
  };
}
