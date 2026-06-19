import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blogPosts";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://importa-coche.example.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/importar`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/rentabilidad`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/mercado`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/ruta`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/itv`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/contacto`, changeFrequency: "yearly", priority: 0.5 },
  ];
  const posts: MetadataRoute.Sitemap = BLOG_POSTS.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: p.date,
    changeFrequency: "yearly",
    priority: 0.6,
  }));
  return [...staticPages, ...posts];
}
