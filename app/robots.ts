import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/preview/", "/report/", "/success/", "/checkout/"],
    },
    sitemap: `${appUrl()}/sitemap.xml`,
  };
}
