import type { Metadata } from "next";
import {
  absoluteUrl,
  createPageMetadata,
  homepageKeywords,
  siteConfig,
} from "@/lib/seo";

// Shared by "/" and its static signed-out copy, so both ship the same SEO data.
export const homeMetadata: Metadata = createPageMetadata({
  title: siteConfig.defaultTitle,
  description: siteConfig.description,
  path: "/",
  keywords: homepageKeywords,
  absoluteTitle: true,
});

export const homeStructuredData = [
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    description: siteConfig.description,
    url: siteConfig.url,
    inLanguage: "en-US",
  },
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    url: siteConfig.url,
    email: siteConfig.contactEmail,
    logo: absoluteUrl("/icon"),
    sameAs: [siteConfig.githubUrl],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: siteConfig.name,
    applicationCategory: "ProductivityApplication",
    operatingSystem: "Web",
    url: siteConfig.url,
    description: siteConfig.fullDescription,
    image: absoluteUrl(siteConfig.defaultOgImagePath),
    browserRequirements: "Requires JavaScript and a modern web browser.",
    keywords: [...siteConfig.defaultKeywords, ...homepageKeywords].join(", "),
    featureList: [
      "Intelligent query routing",
      "RAG-powered document analysis",
      "Deep research with sub-agents",
      "Web search and scraping",
      "Cross-conversation memory",
      "Multi-model support with vision",
      "Native integrations (Gmail, Drive, Slack, Notion, GitHub, Linear)",
      "Human-in-the-loop workflows",
      "Privacy-first architecture",
    ],
  },
];
