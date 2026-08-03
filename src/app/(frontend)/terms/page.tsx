import type { Metadata } from "next";
import styles from "../info.module.css";

export const metadata: Metadata = { title: "सेवा शर्तहरू", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return <div className={styles.page}><article className={styles.article}>
    <p className={styles.eyebrow}>कानुनी जानकारी</p><h1 className={styles.title}>सेवा शर्तहरू</h1>
    <p className={styles.intro}>यो वेबसाइट प्रयोग गर्दा यी शर्तहरू स्वीकार गरेको मानिन्छ।</p>
    <section className={styles.section}><h2>समाचार र शुद्धता</h2><p>हामी तथ्य जाँच र समयमै सुधार गर्न प्रतिबद्ध छौं। प्रकाशित सामग्री सूचनामूलक हो; त्रुटि भेटिएमा सम्पादकीय टोलीलाई जानकारी दिन सकिन्छ।</p></section>
    <section className={styles.section}><h2>प्रतिलिपि अधिकार</h2><p>अनुमति बिना पूर्ण सामग्री पुनःप्रकाशन गर्न पाइँदैन। उचित श्रेय र मूल सामग्रीको लिंकसहित छोटो अंश उद्धृत गर्न सकिन्छ।</p></section>
    <section className={styles.section}><h2>बाह्य लिंक र सम्पर्क</h2><p>बाह्य सेवाको सामग्री वा गोपनीयता अभ्यासका लागि ती सेवा स्वयं जिम्मेवार हुन्छन्। प्रश्नका लागि <a href="mailto:surkhettimes05@gmail.com">surkhettimes05@gmail.com</a> मा सम्पर्क गर्नुहोस्। अन्तिम अद्यावधिक: ३ अगस्ट २०२६।</p></section>
  </article></div>;
}
