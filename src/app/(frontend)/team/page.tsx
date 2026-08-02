import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { client } from '@/sanity/client';
import { urlFor } from '@/sanity/image';
import { authorsQuery } from '@/sanity/queries';
import styles from './page.module.css';

export const metadata: Metadata = { title: 'हाम्रो समाचार कक्ष', description: 'SurkhetTimes का नाम र सम्पर्कसहितका रिपोर्टर तथा सम्पादक।', alternates: { canonical: '/team' } };

export default async function TeamPage() {
  let authors: any[] = [];
  try { authors = await client.fetch(authorsQuery); } catch { /* rendered empty state */ }
  return <div className={styles.page}><div className="container"><header className={styles.header}><p>उत्तरदायी पत्रकारिता</p><h1>हाम्रो समाचार कक्ष</h1><span>हरेक प्रकाशित समाचारमा नाम, जिम्मेवारी र सार्वजनिक सम्पर्क भएको रिपोर्टर अनिवार्य छ।</span></header>
    {authors.length ? <div className={styles.grid}>{authors.map((author) => <article key={author._id} className={styles.card}>{author.image && <Image src={urlFor(author.image).width(300).height(300).url()} width={120} height={120} alt={author.name} />}<div><h2><Link href={`/author/${author.slug}`}>{author.name}</Link></h2><p className={styles.role}>{author.role}</p><p>{author.bio}</p><a href={`mailto:${author.email}`}>{author.email}</a></div></article>)}</div> : <p className={styles.empty}>रिपोर्टर प्रोफाइल तयार हुँदैछन्। नामरहित सामग्री प्रकाशन हुने छैन।</p>}
  </div></div>;
}
