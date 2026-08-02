import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getEditorialReadinessIssues } from '@/lib/editorial';
import { sanityWriteClient } from '@/sanity/serverClient';
import { articleProjection, reviewArticlesQuery } from '@/sanity/queries';

function authorized(request: Request) {
  const configuredToken = process.env.ADMIN_REVIEW_TOKEN;
  const providedToken = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  return Boolean(configuredToken && providedToken === configuredToken);
}

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!process.env.SANITY_WRITE_TOKEN) return NextResponse.json({ error: 'SANITY_WRITE_TOKEN is not configured' }, { status: 503 });

  const articles = await sanityWriteClient.fetch(reviewArticlesQuery);
  return NextResponse.json({
    articles: articles.map((article: Record<string, unknown>) => ({
      ...article,
      readinessIssues: getEditorialReadinessIssues(article),
    })),
  });
}

export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!process.env.SANITY_WRITE_TOKEN) return NextResponse.json({ error: 'SANITY_WRITE_TOKEN is not configured' }, { status: 503 });

  const { id, action, editorName, notes } = await request.json();
  if (!id || !['approve', 'return'].includes(action)) {
    return NextResponse.json({ error: 'Invalid review request' }, { status: 400 });
  }

  if (action === 'return') {
    await sanityWriteClient.patch(id).set({ editorialStatus: 'draft', reviewNotes: notes || 'Returned for revision' }).commit();
    revalidatePath('/admin/review');
    return NextResponse.json({ success: true });
  }

  if (!editorName?.trim()) return NextResponse.json({ error: 'Approving editor name is required' }, { status: 400 });

  const article = await sanityWriteClient.fetch(
    `*[_id == $id][0]{${articleProjection}, authorProfile, "authorProfileDetails": authorProfile->{name,email}}`,
    { id },
    { perspective: 'raw' },
  );
  if (!article) return NextResponse.json({ error: 'Article not found' }, { status: 404 });

  const readinessIssues = getEditorialReadinessIssues({ ...article, authorProfile: article.authorProfileDetails });
  if (readinessIssues.length) {
    return NextResponse.json({ error: 'Article is not ready', readinessIssues }, { status: 422 });
  }

  const now = new Date().toISOString();
  const publishedId = String(id).replace(/^drafts\./, '');
  const { _rev, _createdAt, _updatedAt, authorProfileDetails, ...document } = article;
  void _rev; void _createdAt; void _updatedAt; void authorProfileDetails;

  await sanityWriteClient.createOrReplace({
    ...document,
    _id: publishedId,
    _type: 'article',
    editorialStatus: 'published',
    editorName: editorName.trim(),
    reviewedAt: now,
    publishedAt: article.publishedAt || now,
    reviewNotes: notes || '',
  });
  if (String(id).startsWith('drafts.')) await sanityWriteClient.delete(id);

  revalidatePath('/');
  revalidatePath('/admin/review');
  revalidatePath(`/article/${article.slug}`);
  return NextResponse.json({ success: true, publishedId });
}
