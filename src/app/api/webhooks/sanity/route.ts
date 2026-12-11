import { pausedResponse } from '@/lib/editorial-safety';

// Publication and social broadcast are distinct founder approvals.
// Never forward a CMS webhook automatically, even if authenticated.
export function POST() { return pausedResponse(); }
