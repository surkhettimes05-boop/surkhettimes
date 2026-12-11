import { pausedResponse } from '@/lib/editorial-safety';

// Deliberately disabled: discovery belongs in the private editorial queue.
// No RSS ingestion, public content creation, or deletion happens here.
export function GET() { return pausedResponse(); }
