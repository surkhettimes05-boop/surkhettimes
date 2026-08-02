import type { Metadata } from "next";
import Link from "next/link";
import styles from "../info.module.css";

export const metadata: Metadata = {
  title: "दैनिक अडियो ब्रिफ",
  description: "सुर्खेत र कर्णालीका प्रमाणित मुख्य समाचारको छोटो दैनिक अडियो ब्रिफ।",
  alternates: { canonical: "/audio-brief" },
};

export default function AudioBriefPage() {
  return (
    <div className={styles.page}>
      <article className={styles.article}>
        <p className={styles.eyebrow}>SurkhetTimes Audio</p>
        <h1 className={styles.title}>दैनिक अडियो ब्रिफ</h1>
        <p className={styles.intro}>सम्पादकीय रूपमा प्रमाणित समाचार उपलब्ध भएपछि दैनिक अडियो ब्रिफ यहाँ प्रकाशित हुनेछ।</p>
        <section className={styles.section}>
          <h2>अपडेट प्राप्त गर्नुहोस्</h2>
          <p>नयाँ ब्रिफ प्रकाशित हुँदा हाम्रो आधिकारिक WhatsApp वा Telegram च्यानलमार्फत जानकारी पाउनुहोस्।</p>
          <div className={styles.links}>
            <a className={styles.button} href="https://whatsapp.com/channel/surkhettimes" target="_blank" rel="noopener noreferrer">WhatsApp</a>
            <a className={styles.button} href="https://t.me/surkhettimes" target="_blank" rel="noopener noreferrer">Telegram</a>
            <Link className={styles.button} href="/">गृहपृष्ठ</Link>
          </div>
        </section>
      </article>
    </div>
  );
}
