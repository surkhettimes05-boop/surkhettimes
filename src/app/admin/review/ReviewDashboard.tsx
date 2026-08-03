'use client';

import { useMemo, useState } from 'react';
import styles from './review.module.css';

type ReviewArticle = {
  _id: string;
  title?: string;
  slug?: string;
  localArea?: string;
  editorialStatus?: string;
  sourceType?: string;
  reportingType?: string;
  sourceUrl?: string;
  authorProfile?: { name?: string; email?: string };
  _updatedAt?: string;
  readinessIssues: string[];
};

export default function ReviewDashboard() {
  const [token, setToken] = useState(() => typeof window === 'undefined' ? '' : sessionStorage.getItem('surkhettimes-review-token') || '');
  const [editorName, setEditorName] = useState(() => typeof window === 'undefined' ? '' : sessionStorage.getItem('surkhettimes-editor-name') || '');
  const [articles, setArticles] = useState<ReviewArticle[]>([]);
  const [message, setMessage] = useState('सम्पादकीय पासवर्ड लेखेर सुरक्षित समीक्षा सूची खोल्नुहोस्।');
  const [loading, setLoading] = useState(false);
  const readyCount = useMemo(() => articles.filter((article) => article.readinessIssues.length === 0).length, [articles]);

  async function loadArticles(currentToken = token) {
    setLoading(true);
    const response = await fetch('/api/admin/review', { headers: { Authorization: `Bearer ${currentToken}` }, cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) {
      setArticles([]);
      setMessage(data.error === 'Unauthorized' ? 'पासवर्ड मिलेन।' : data.error || 'समीक्षा सूची खोल्न सकिएन।');
    } else {
      sessionStorage.setItem('surkhettimes-review-token', currentToken);
      sessionStorage.setItem('surkhettimes-editor-name', editorName);
      setArticles(data.articles || []);
      setMessage(`${data.articles?.length || 0} मस्यौदा/समाचार भेटिए।`);
    }
    setLoading(false);
  }

  async function review(article: ReviewArticle, action: 'approve' | 'return') {
    const notes = action === 'return' ? window.prompt('सुधार गर्नुपर्ने कुरा लेख्नुहोस्:') : window.prompt('सम्पादकीय टिप्पणी (वैकल्पिक):', '') || '';
    if (action === 'return' && !notes) return;
    setLoading(true);
    const response = await fetch('/api/admin/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: article._id, action, editorName, notes }),
    });
    const data = await response.json();
    setMessage(response.ok ? (action === 'approve' ? 'समाचार प्रकाशित भयो।' : 'मस्यौदा सुधारका लागि फिर्ता गरियो।') : `${data.error || 'कारबाही असफल'}${data.readinessIssues ? `: ${data.readinessIssues.join(', ')}` : ''}`);
    if (response.ok) await loadArticles();
    setLoading(false);
  }

  return <div className={styles.dashboard}>
    <header className={styles.header}>
      <div><p className={styles.eyebrow}>SurkhetTimes newsroom</p><h1>सम्पादकीय समीक्षा</h1><p>प्रमाण, स्थानीय मौलिकता, रिपोर्टर र तस्बिर जाँच पूरा नभएसम्म प्रकाशन हुँदैन।</p></div>
      <div className={styles.stats}><strong>{articles.length}</strong><span>कुल</span><strong>{readyCount}</strong><span>प्रकाशनयोग्य</span></div>
    </header>
    <section className={styles.loginPanel}>
      <label>सम्पादकको नाम<input value={editorName} onChange={(event) => setEditorName(event.target.value)} /></label>
      <label>समीक्षा पासवर्ड<input type="password" value={token} onChange={(event) => setToken(event.target.value)} /></label>
      <button onClick={() => loadArticles()} disabled={loading || !token || !editorName}>{loading ? 'खोल्दै…' : 'सुरक्षित सूची खोल्नुहोस्'}</button>
    </section>
    <p className={styles.message} role="status">{message}</p>
    <div className={styles.list}>
      {articles.map((article) => <article className={styles.card} key={article._id}>
        <div className={styles.cardTop}><span className={`${styles.status} ${article.readinessIssues.length ? styles.blocked : styles.ready}`}>{article.readinessIssues.length ? `${article.readinessIssues.length} रोकावट` : 'प्रकाशनयोग्य'}</span><span>{article.editorialStatus || 'draft'}</span></div>
        <h2>{article.title || 'शीर्षक नभएको मस्यौदा'}</h2>
        <p className={styles.meta}>{article.localArea || 'स्थान छैन'} · {article.authorProfile?.name || 'रिपोर्टर छैन'} · {article.sourceType || 'source type छैन'}</p>
        {article.readinessIssues.length > 0 && <ul>{article.readinessIssues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
        <div className={styles.actions}>
          <a href={`/studio/structure/article;${article._id}`} target="_blank" rel="noopener noreferrer">Sanity मा सम्पादन</a>
          {article.sourceUrl && <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">स्रोत जाँच</a>}
          <button onClick={() => review(article, 'return')} disabled={loading}>सुधारका लागि फिर्ता</button>
          <button className={styles.approve} onClick={() => review(article, 'approve')} disabled={loading || article.readinessIssues.length > 0}>अनुमोदन र प्रकाशन</button>
        </div>
      </article>)}
    </div>
  </div>;
}
