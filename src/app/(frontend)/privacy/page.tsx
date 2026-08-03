import type { Metadata } from "next";
import styles from "../info.module.css";

export const metadata: Metadata = { title: "गोपनीयता नीति", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return <div className={styles.page}><article className={styles.article}>
    <p className={styles.eyebrow}>कानुनी जानकारी</p><h1 className={styles.title}>गोपनीयता नीति</h1>
    <p className={styles.intro}>SurkhetTimes ले पाठकको गोपनीयताको सम्मान गर्छ। यो नीतिले हामीले कुन जानकारी किन प्रयोग गर्छौं भन्ने स्पष्ट गर्छ।</p>
    <section className={styles.section}><h2>हामीले संकलन गर्ने जानकारी</h2><p>तपाईंले स्वेच्छाले पठाएको इमेल, सम्पर्क विवरण वा सदस्यता जानकारी मात्र संकलन हुन सक्छ। आधारभूत प्रयोगसम्बन्धी तथ्याङ्क सेवा सुधार र सुरक्षा प्रयोजनका लागि प्रयोग हुन सक्छ।</p></section>
    <section className={styles.section}><h2>प्रयोग र साझेदारी</h2><p>जानकारी अनुरोध पूरा गर्न, सदस्यता सञ्चालन गर्न र साइट सुधार गर्न प्रयोग हुन्छ। कानुनी आवश्यकता बाहेक व्यक्तिगत जानकारी बिक्री वा अनावश्यक रूपमा तेस्रो पक्षसँग साझा गरिँदैन।</p></section>
    <section className={styles.section}><h2>तपाईंको अधिकार</h2><p>आफ्नो विवरण सच्याउन वा हटाउन <a href="mailto:surkhettimes05@gmail.com">surkhettimes05@gmail.com</a> मा सम्पर्क गर्नुहोस्। नीति अन्तिम अद्यावधिक: ३ अगस्ट २०२६।</p></section>
  </article></div>;
}
