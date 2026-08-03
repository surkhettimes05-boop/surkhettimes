import 'server-only';
import { createClient } from 'next-sanity';

export const sanityWriteClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'your-project-id',
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2026-08-03',
  useCdn: false,
  token: process.env.SANITY_WRITE_TOKEN,
  perspective: 'drafts',
});
