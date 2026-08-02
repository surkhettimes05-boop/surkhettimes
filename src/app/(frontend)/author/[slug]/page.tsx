import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleCard from '@/components/ArticleCard/ArticleCard';
import { client } from '@/sanity/client';
import { urlFor } from '@/sanity/image';
import { authorBySlugQuery, authorSlugsQuery } from '@/sanity/queries';
import styles from './page.module.css';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  try { return await client.fetch(authorSlugsQuery); } catch { return []; }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const author = await client.fetch(authorBySlugQuery, { slug });
  if (!author) return { title: 'रिपोर्टर भेटिएन' };
  return { title: author.name, description: author.bio, alternates: { canonical: `/author/${slug}` } };
}

export default async function AuthorPage({ params }: Props) {
  const { slug } = await params;
  const author = await client.fetch(authorBySlugQuery, { slug });
  if (!author) notFound();

  return <div className={styles.page}><div className="container">
    <header className={styles.profile}>
      {author.image && <Image src={urlFor(author.image).width(220).height(220).url()} width={160} height={160} alt={author.name} className={styles.photo} />}
      <div><p className={styles.eyebrow}>हाम्रा रिपोर्टर</p><h1>{author.name}</h1><p className={styles.role}>{author.role}</p><p className={styles.bio}>{author.bio}</p>
        {author.beats?.length > 0 && <p className={styles.beats}>रिपोर्टिङ क्षेत्र: {author.beats.join(' · ')}</p>}
        <div className={styles.contacts}><a href={`mailto:${author.email}`}>{author.email}</a>{author.phone && <a href={`tel:${author.phone}`}>{author.phone}</a>}{author.twitter && <a href={author.twitter} target="_blank" rel="noopener noreferrer">सामाजिक सञ्जाल</a>}</div>
      </div>
    </header>
    <section><div className={styles.sectionTitle}><h2>प्रमाणित समाचारहरू</h2><Link href="/editorial-policy">सम्पादकीय नीति</Link></div>
      {author.articles?.length ? <div className={styles.grid}>{author.articles.map((article: any) => <ArticleCard key={article._id} title={article.title} summary={article.summary} category={article.category} author={author.name} date={article.date || ''} imageUrl={article.coverImage && article.imageVerified ? urlFor(article.coverImage).width(600).height(400).url() : ''} slug={article.slug} hasAudio={article.hasAudio} hasVideo={article.hasVideo} />)}</div> : <p className={styles.empty}>यस रिपोर्टरका प्रकाशित समाचार अहिले उपलब्ध छैनन्।</p>}
    </section>
  </div></div>;
}
