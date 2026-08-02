import styles from "./page.module.css";
import { client } from "@/sanity/client";
import { agricultureArticlesQuery, articlesQuery, advertisementsQuery, jobsQuery, noticesQuery, obituariesQuery } from "@/sanity/queries";
import { urlFor } from "@/sanity/image";
import Advertisement from "@/components/Advertisement/Advertisement";
import Image from "next/image";
import Link from "next/link";

export const revalidate = 60; // revalidate every 60 seconds

export default async function HomePage() {
  let articles: any[] = [];
  let ads: any[] = [];
  let jobs: any[] = [];
  let notices: any[] = [];
  let obituaries: any[] = [];
  let agriculture: any[] = [];
  try {
    [articles, ads, jobs, notices, obituaries, agriculture] = await Promise.all([
      client.fetch(articlesQuery), client.fetch(advertisementsQuery), client.fetch(jobsQuery),
      client.fetch(noticesQuery), client.fetch(obituariesQuery), client.fetch(agricultureArticlesQuery),
    ]);
  } catch {
    console.warn("Could not fetch Sanity data for HomePage.");
  }
  const heroArticle = articles[0] || null;
  const homeAd = ads[0] || null;

  return (
    <div className={styles.page}>
      {/* Breaking News Ticker */}
      {articles.length > 0 && <div className={styles.ticker}>
        <span className={styles.tickerLabel}>ताजा</span>
        <div className={styles.tickerTrack}>
          <p className={styles.tickerText}>
            {articles.slice(0, 5).map((a: { title: string }) => a.title).join(" • ")}
          </p>
        </div>
      </div>}

      {/* Front Page Layout */}
      {heroArticle ? <section className={styles.frontPageSection}>
        <div className={`container ${styles.frontPageInner}`}>
          {/* Left Column (Lead Story) */}
          <div className={styles.leadStory}>
            {heroArticle.coverImage && heroArticle.imageVerified && (
              <div className={styles.leadImageWrapper}>
                <Image
                  src={urlFor(heroArticle.coverImage).width(1200).height(800).url()} 
                  alt={heroArticle.title} 
                  className={styles.leadImage}
                  width={1200}
                  height={800}
                  priority
                />
              </div>
            )}
            <div className={styles.leadContent}>
              <h1 className={styles.leadHeadline}>
                <Link href={`/article/${heroArticle.slug}`} lang={/[\u0900-\u097F]/.test(heroArticle.title) ? "ne" : "en"}>
                  {heroArticle.title}
                </Link>
              </h1>
              <div className={styles.leadMeta}>
                <Link className={styles.leadByline} href={`/author/${heroArticle.authorProfile.slug}`}>{heroArticle.authorProfile.name}</Link>
                <span className={styles.metaDivider}>|</span>
                <span className={styles.leadDate}>{heroArticle.date}</span>
                {heroArticle.hasAudio && (
                  <span className={styles.leadAiBadge}>🎧 AI अडियो</span>
                )}
              </div>
              <p className={styles.leadExcerpt}>{heroArticle.summary}</p>
            </div>
          </div>

          {/* Right Column (Secondary Stories) */}
          <div className={styles.secondaryStories}>
            {articles.slice(1, 5).map((article: any) => (
              <div key={article._id} className={styles.secondaryArticle}>
                <span className={styles.secondaryCategory}>
                  {({ news: 'समाचार', politics: 'राजनीति', sports: 'खेलकुद', business: 'व्यापार', agriculture: 'कृषि' } as Record<string, string>)[article.category] || article.category}
                </span>
                <h3 className={styles.secondaryHeadline}>
                  <Link href={`/article/${article.slug}`} lang={/[\u0900-\u097F]/.test(article.title) ? "ne" : "en"}>{article.title}</Link>
                </h3>
                <p className={styles.secondaryExcerpt}>{article.summary}</p>
              </div>
            ))}
          </div>
        </div>
      </section> : <section className={styles.verificationEmpty}><div className="container"><p className={styles.verificationKicker}>विश्वसनीयता पहिले</p><h1>प्रमाणित स्थानीय समाचार तयार हुँदैछन्</h1><p>स्रोत, रिपोर्टर, स्थान र सम्पादकीय जाँच पूरा भएका समाचार मात्र यहाँ देखिन्छन्। स्थानीय सेवाहरू तल उपलब्ध छन्।</p><Link href="/editorial-policy">हाम्रो सम्पादकीय नीति पढ्नुहोस्</Link></div></section>}

      {/* Leaderboard Ad Slot */}
      <div className="container">
        <Advertisement ad={homeAd} />
      </div>

      {/* Editorial Audio Brief CTA */}
      <section className={styles.editorialAudioSection}>
        <div className={`container ${styles.editorialAudioInner}`}>
          <div className={styles.editorialAudioContent}>
            <h3 className={styles.editorialAudioTitle}>
              दैनिक अडियो ब्रिफ
            </h3>
            <p className={styles.editorialAudioDesc}>
              हरेक दिन बिहान ७ बजे — सुर्खेत र कर्णालीका मुख्य समाचार, २ मिनेटमा सुन्नुहोस्।
            </p>
          </div>
          <div className={styles.editorialAudioChannels}>
            <a href="https://whatsapp.com/channel/surkhettimes" target="_blank" rel="noopener noreferrer" className={styles.editorialChannelBtn}>WhatsApp</a>
            <a href="https://t.me/surkhettimes" target="_blank" rel="noopener noreferrer" className={styles.editorialChannelBtn}>Telegram</a>
            <Link href="/audio-brief" className={styles.editorialChannelBtn}>वेबमा सुन्नुहोस्</Link>
          </div>
        </div>
      </section>

      {/* Local Utilities Section */}
      <section className={styles.utilitiesSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>स्थानीय सेवाहरू</h2>
            <div className={styles.sectionLine}></div>
          </div>
          <div className={styles.utilitiesGrid}>
            <Link href="/obituaries" className={styles.utilityCard}>
              <span className={styles.utilityIcon}>🕯️</span>
              <h3>शोक सूचना</h3>
              <p>{obituaries[0]?.name ? `${obituaries[0].name} — श्रद्धाञ्जली` : 'शोक सन्देश र श्रद्धाञ्जली'}</p>
              <span>{obituaries.length} सूचना</span>
            </Link>
            <Link href="/jobs" className={styles.utilityCard}>
              <span className={styles.utilityIcon}>💼</span>
              <h3>रोजगारी</h3>
              <p>{jobs[0]?.title || 'स्थानीय जागिर र अवसरहरू'}</p>
              <span>{jobs.length} खुला अवसर</span>
            </Link>
            <Link href="/gov-notices" className={styles.utilityCard}>
              <span className={styles.utilityIcon}>📋</span>
              <h3>सरकारी सूचना</h3>
              <p>{notices[0]?.title || 'टेन्डर, परीक्षा नतिजा, नोटिस'}</p>
              <span>{notices.length} सूचना</span>
            </Link>
            <Link href="/category/agriculture" className={styles.utilityCard}>
              <span className={styles.utilityIcon}>🌾</span>
              <h3>कृषि / मौसम</h3>
              <p>{agriculture[0]?.title || 'कृषि समाचार र स्थानीय सल्लाह'}</p>
              <span>{agriculture.length} प्रमाणित समाचार</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
