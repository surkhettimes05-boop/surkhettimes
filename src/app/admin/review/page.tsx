import type { Metadata } from 'next';
import ReviewDashboard from './ReviewDashboard';

export const metadata: Metadata = { title: 'Editorial review dashboard', robots: { index: false, follow: false } };

export default function ReviewPage() {
  return <ReviewDashboard />;
}
