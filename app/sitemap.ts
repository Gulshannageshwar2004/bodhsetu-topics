import type { MetadataRoute } from "next";
import { client } from "../sanity/lib/client";

export const revalidate = 3600; // Har 1 ghante mein naye Sanity topics auto-update honge

const BASE_URL = "https://bodhsetu.in/topics";

interface SitemapSubject {
  slug: string;
  _updatedAt?: string;
}

interface SitemapTopic {
  slug: string;
  subjectSlug: string;
  _updatedAt?: string;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
  ];

  try {
    const [subjects, topics] = await Promise.all([
      client.fetch<SitemapSubject[]>(
        `*[_type == "subject" && defined(slug.current)]{
          "slug": slug.current,
          _updatedAt
        }`
      ),
      client.fetch<SitemapTopic[]>(
        `*[_type == "topic" && defined(slug.current) && defined(subject->slug.current)]{
          "slug": slug.current,
          "subjectSlug": subject->slug.current,
          _updatedAt
        }`
      ),
    ]);

    const subjectPages: MetadataRoute.Sitemap = (subjects || []).map((s) => ({
      url: `${BASE_URL}/${s.slug}`,
      lastModified: s._updatedAt ? new Date(s._updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.9,
    }));

    const topicPages: MetadataRoute.Sitemap = (topics || []).map((t) => ({
      url: `${BASE_URL}/${t.subjectSlug}/${t.slug}`,
      lastModified: t._updatedAt ? new Date(t._updatedAt) : now,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    return [...staticPages, ...subjectPages, ...topicPages];
  } catch (error) {
    console.error("Topics sitemap fetch failed:", error);
    return staticPages;
  }
}
