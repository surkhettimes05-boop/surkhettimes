// Default-deny gates. Do not enable external generation without a budget and owner approval.
export function hasBearer(header: string | null, secret: string | undefined): boolean {
  return typeof secret === 'string' && secret.trim().length > 0 && header === `Bearer ${secret}`;
}
export function draftSubmissionEnabled(env: Record<string, string | undefined>): boolean {
  return env.NEWSROOM_DRAFT_SUBMISSION_ENABLED === 'true';
}
export function pausedResponse(): Response {
  return Response.json({ error: 'This service is paused pending editorial and security review.' },
    { status: 503, headers: { 'Cache-Control': 'no-store' } });
}
