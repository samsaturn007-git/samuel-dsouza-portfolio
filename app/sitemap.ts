import type { MetadataRoute } from "next";
import { origin, sections } from "@/lib/site";
import { projects } from "@/lib/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: origin + "/" },
    ...sections.map(section => ({ url: origin + "/" + section })),
    ...projects.map(({ slug }) => ({ url: origin + "/work/" + slug })),
  ];
}
