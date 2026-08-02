import React from 'react';
import styles from './Advertisement.module.css';
import { urlFor } from '@/sanity/image';
import Image from 'next/image';

interface AdvertisementData {
  title: string;
  client: string;
  bannerImage: any;
  targetUrl: string;
  startDate: string;
  endDate: string;
}

interface AdvertisementProps {
  ad?: AdvertisementData | null;
}

export default function Advertisement({ ad }: AdvertisementProps) {
  // If there's an active ad passed from Sanity
  if (ad && ad.bannerImage && ad.startDate && ad.endDate) {
    const currentDate = new Date();
    const start = new Date(ad.startDate);
    const end = new Date(ad.endDate);

    // Only show if we are within the active campaign date range
    if (currentDate >= start && currentDate <= end) {
      return (
        <div className={styles.advertisementWrapper}>
          <a
            href={ad.targetUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.advertisementLink}
          >
            <span className={styles.advertisementLabel}>विज्ञापन</span>
            <Image
              src={urlFor(ad.bannerImage).url()}
              alt={ad.title}
              className={styles.advertisementImage}
              width={1200}
              height={300}
            />
            <div className={styles.advertisementOverlay}>
              <p className={styles.advertisementTitle}>{ad.title}</p>
              <p className={styles.advertisementClient}>प्रस्तुतकर्ता: {ad.client}</p>
            </div>
          </a>
        </div>
      );
    }
  }

  // Fallback state if no ad is active
  return (
    <div className={`${styles.advertisementWrapper} ${styles.fallbackWrapper}`}>
      <span className={styles.advertisementLabel}>विज्ञापन स्थान उपलब्ध</span>
      <h3 className={styles.fallbackTitle}>यहाँ विज्ञापन दिनुहोस्</h3>
      <p className={styles.fallbackText}>
        कर्णालीभरिका स्थानीय पाठकसम्म आफ्नो व्यवसाय पुर्‍याउनुहोस्।
      </p>
      <a href="mailto:advertise@surkhettimes.com" className={styles.fallbackCta}>
        सम्पर्क गर्नुहोस्
      </a>
    </div>
  );
}
