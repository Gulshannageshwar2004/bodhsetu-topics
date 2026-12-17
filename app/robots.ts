import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/studio", "/studio/", "/topics/studio", "/topics/studio/"],
      },
    ],
    sitemap: "https://bodhsetu.in/topics/sitemap.xml",
  };
}
