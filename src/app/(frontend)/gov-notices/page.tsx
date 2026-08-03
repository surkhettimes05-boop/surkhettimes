import React from 'react';
import { client } from '@/sanity/client';
import styles from './page.module.css';
import { noticesQuery } from '@/sanity/queries';

interface Notice {
  _id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
  sourceUrl: string;
  attachmentUrl?: string;
}

import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'सरकारी सूचना | Government Notices | SurkhetTimes',
  description: 'कर्णाली प्रदेश र स्थानीय तहका सरकारी सूचनाहरू (Government notices from Karnali Province and local municipalities)',
  alternates: {
    canonical: "/gov-notices",
  },
};

export const revalidate = 60;

export default async function NoticesPage() {
  let notices: Notice[] = [];
  try {
    notices = await client.fetch<Notice[]>(noticesQuery);
  } catch {
    console.warn("Could not fetch Sanity notices. Falling back to empty array.");
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>सरकारी सूचना</h1>
        <p className={styles.subtitle}>आधिकारिक स्रोतबाट प्रमाणित कर्णाली र स्थानीय तहका सूचना</p>
      </div>

      {notices.length === 0 ? (
        <div className={styles.emptyState}>
          अहिले प्रमाणित सरकारी सूचना उपलब्ध छैन।
        </div>
      ) : (
        <div className={styles.noticeList}>
          {notices.map((notice) => (
            <div key={notice._id} className={styles.noticeCard}>
              <h2 className={styles.noticeTitle}>{notice.title}</h2>
              <div className={styles.noticeMeta}>
                <span className={styles.issuedBy}>{notice.issuer}</span>
                <span className={styles.date}>
                  {new Date(notice.date).toLocaleDateString('ne-NP', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <div className={styles.noticeContent}>
                {notice.description}
              </div>
              <a href={notice.sourceUrl} target="_blank" rel="noopener noreferrer" className={styles.attachmentLink}>आधिकारिक स्रोत</a>
              {notice.attachmentUrl && (
                <a
                  href={notice.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.attachmentLink}
                >
                  📄 मूल सूचना डाउनलोड
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
