import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MD Faizan — Portfolio",
    short_name: "MD Faizan",
    description:
      "Software Engineer building safety-critical embedded software and full-stack AI applications.",
    start_url: "/",
    display: "standalone",
    background_color: "#0E1A2B",
    theme_color: "#0E1A2B",
    icons: [{ src: "/icon", sizes: "64x64", type: "image/png" }],
  };
}
