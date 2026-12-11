import { notFound } from "next/navigation";
import Image from "next/image";
import FactsToggle from "@/components/FactsToggle/FactsToggle";
import AudioVideoPlayer from "@/components/AudioVideoPlayer/AudioVideoPlayer";
import ArticleCard from "@/components/ArticleCard/ArticleCard";
import styles from "./page.module.css";
import type { Metadata } from "next";
import { client } from "@/sanity/client";
import { articleBySlugQuery, articleSlugsQuery, articlesQuery, advertisementsQuery } from "@/sanity/queries";
import { urlFor } from "@/sanity/image";
import Advertisement from "@/components/Advertisement/Advertisement";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  try {
    const slugs = await client.fetch(articleSlugsQuery);
    return slugs || [];
  } catch (error) {
    console.warn("Could not fetch Sanity slugs for static generation. Returning empty array.");
    return [];
  }
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await client.fetch(articleBySlugQuery, { slug });

  if (!article) {
    return { title: "Article Not Found" };
  }

  return {
    title: article.title,
    description: article.summary,
    alternates: {
      canonical: `/article/${slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.summary,
      url: `/article/${slug}`,
      type: "article",
      publishedTime: article.date,
      ...(article.author && { authors: [article.author] }),
    },
  };
}

export const revalidate = 60; // revalidate every 60 seconds

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = await client.fetch(articleBySlugQuery, { slug });

  if (!article) {
    notFound();
  }

  const allArticles = await client.fetch(articlesQuery);
  const ads = await client.fetch(advertisementsQuery);
  const articleAd = ads[0] || null;

  const relatedArticles = allArticles.filter(
    (a: any) => a._id !== article._id
  ).slice(0, 3);

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'https://surkhettimes.vercel.app'));
  
  const authorName = article.authorProfile?.name || article.author || 'SurkhetTimes Desk';
  
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "headline": article.title,
    "image": article.coverImage ? [
      urlFor(article.coverImage).width(1200).height(1200).url(), // 1x1
      urlFor(article.coverImage).width(1200).height(900).url(),  // 4x3
      urlFor(article.coverImage).width(1200).height(675).url()   // 16x9
    ] : [],
    "datePublished": article.date,
    "dateModified": article.date,
    "author": [{
      "@type": "Person",
      "name": authorName,
      "url": `${baseUrl}/author/${encodeURIComponent(authorName.toLowerCase().replace(/\\s+/g, '-'))}`
    }],
    "publisher": {
      "@type": "NewsMediaOrganization",
      "name": "SurkhetTimes",
      "logo": {
        "@type": "ImageObject",
        "url": `${baseUrl}/favicon.ico`
      }
    },
    "isAccessibleForFree": true
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "गृहपृष्ठ", "item": baseUrl },
      { "@type": "ListItem", "position": 2, "name": article.category || 'News', "item": `${baseUrl}/category/${article.category ? article.category.toLowerCase() : 'news'}` },
      { "@type": "ListItem", "position": 3, "name": article.title, "item": `${baseUrl}/article/${article.slug}` }
    ]
  };

  return (
    <div className={styles.articlePage}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify([articleJsonLd, breadcrumbJsonLd]).replace(/</g, "\\u003c") }}
      />
      <div className={`container ${styles.articleLayout}`}>
        {/* Main Content */}
        <article className={styles.articleMain}>
          {/* Breadcrumb */}
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <a href="/">गृहपृष्ठ</a>
            <span className={styles.breadcrumbSep}>›</span>
            <a href="#">{article.category}</a>
            <span className={styles.breadcrumbSep}>›</span>
            <span className={styles.breadcrumbCurrent}>{article.title}</span>
          </nav>

          {/* Category Badge */}
          <span className={styles.categoryBadge}>{article.category}</span>

          {/* Title */}
          <h1 className={styles.articleTitle}>{article.title}</h1>

          {/* Meta */}
          <div className={styles.articleMeta}>
            <div className={styles.authorInfo}>
              <div className={styles.authorAvatar}>
                {article.authorProfile?.image ? (
                  <Image src={urlFor(article.authorProfile.image).width(40).height(40).url()} alt={authorName} width={40} height={40} style={{borderRadius: '50%'}} />
                ) : authorName.charAt(0)}
              </div>
              <div>
                <span className={styles.authorName}>{authorName}</span>
                <span className={styles.publishDate}>{article.date}</span>
              </div>
            </div>
            <div className={styles.shareButtons}>
              <button className={styles.shareBtn} aria-label="Share on Facebook">
                📘
              </button>
              <button className={styles.shareBtn} aria-label="Share on WhatsApp">
                📱
              </button>
              <button className={styles.shareBtn} aria-label="Copy link">
                🔗
              </button>
            </div>
          </div>

          {/* Hero Image */}
          <div className={styles.articleImage}>
            {article.coverImage ? (
              <Image 
                src={urlFor(article.coverImage).width(1200).height(800).url()} 
                alt={article.title} 
                width={1200}
                height={800}
                priority
                style={{ width: '100%', height: 'auto', display: 'block' }} 
              />
            ) : (
              <div className={styles.imagePlaceholder}>
                <span>📰</span>
              </div>
            )}
          </div>

          {/* Audio/Video Player */}
          {(article.audioUrl || article.videoUrl) && (
            <AudioVideoPlayer
              audioUrl={article.audioUrl}
              videoUrl={article.videoUrl}
              title={article.title}
            />
          )}

          {/* Facts / Full Story Toggle */}
          <FactsToggle
            facts={article.facts}
            fullStory={article.fullStory}
          />

          {article.sourceType === "ai_draft" && (
            <p>यो सामग्री एआईको सहयोगमा तयार गरी सम्पादकीय समीक्षा गरिएको हो।</p>
          )}
          {Array.isArray(article.sourceUrls) && article.sourceUrls.length > 0 && (
            <section aria-label="समाचारका स्रोतहरू">
              <h2>समाचारका स्रोतहरू</h2>
              <ul>
                {article.sourceUrls.filter((url: unknown): url is string => typeof url === "string" && URL.canParse(url) && new URL(url).protocol === "https:").map((url: string, index: number) => (
                  <li key={index}><a href={url} target="_blank" rel="noopener noreferrer">{url}</a></li>
                ))}
              </ul>
            </section>
          )}

          {/* Corrections Notice */}
          <div className={styles.correctionsNotice}>
            <p>
              📝 यो कथामा कुनै त्रुटि भेट्टाउनुभयो? हामीलाई{" "}
              <a href="mailto:surkhettimes05@gmail.com">जानकारी दिनुहोस्</a>।
            </p>
          </div>
        </article>

        {/* Sidebar */}
        <aside className={styles.sidebar}>
          {/* Article Sidebar Ad Slot */}
          <Advertisement ad={articleAd} />

          <div className={styles.sidebarSection}>
            <h3 className={styles.sidebarHeading}>सम्बन्धित समाचार</h3>
            <div className={styles.relatedList}>
              {relatedArticles.map((related: any) => (
                <a
                  key={related._id}
                  href={`/article/${related.slug}`}
                  className={styles.relatedItem}
                >
                  <span className={styles.relatedCategory}>
                    {related.category}
                  </span>
                  <h4 className={styles.relatedTitle}>{related.title}</h4>
                  <span className={styles.relatedDate}>{related.date}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Audio Brief CTA */}
          <div className={styles.sidebarCta}>
            <div className={styles.ctaPulse}></div>
            <h3>🎧 दैनिक अडियो ब्रिफ</h3>
            <p>
              दैनिक अडियो ब्रिफ पुनः सुरु गर्ने तयारीमा छौँ।
            </p>

          </div>
        </aside>
      </div>

      {/* More Articles */}
      <section className={styles.moreArticles}>
        <div className="container">
          <h2 className={styles.moreTitle}>थप समाचारहरू</h2>
          <div className={styles.moreGrid}>
            {allArticles.filter((a: any) => a._id !== article._id)
              .slice(0, 3)
              .map((a: any) => (
                <ArticleCard
                  key={a._id}
                  title={a.title}
                  summary={a.summary}
                  category={a.category}
                  author={a.author}
                  date={a.date || ""}
                  imageUrl={a.coverImage ? urlFor(a.coverImage).width(600).height(400).url() : ""}
                  slug={a.slug}
                  hasAudio={a.hasAudio}
                  hasVideo={a.hasVideo}
                />
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
