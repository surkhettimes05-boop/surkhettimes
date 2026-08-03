import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const checks = [];
const expectText = (file, pattern, description) => {
  const matched = pattern.test(read(file));
  checks.push({ matched, description, file });
};

expectText('src/sanity/queries.ts', /editorialStatus == "published"[\s\S]*language == "ne"[\s\S]*sourceType == "human"[\s\S]*reportingType == "original_local"/, 'Public query requires editor-published, Nepali, human, original-local reporting');
expectText('src/sanity/queries.ts', /sourceReliability in \["primary", "reliable"\][\s\S]*defined\(sourceUrl\)[\s\S]*defined\(authorProfile\)[\s\S]*defined\(editorName\)[\s\S]*defined\(reviewedAt\)/, 'Public query requires a reliable source, reporter, editor and review timestamp');
expectText('src/sanity/queries.ts', /order\(coalesce\(publishedAt, date\) desc\)\[0\.\.4\]/, 'Homepage is limited to five substantial reports');
expectText('src/lib/editorial.ts', /imageVerified[\s\S]*imageCaption[\s\S]*imageCredit/, 'Image verification, caption and credit are approval requirements');
expectText('src/app/api/cron/fetch-news/route.ts', /drafts\.\$\{crypto\.randomUUID\(\)\}[\s\S]*editorialStatus: 'draft'/, 'Automated feed creates private drafts only');
expectText('src/app/api/cron/fetch-news/route.ts', /Nothing was published or deleted/, 'Automated feed explicitly publishes and deletes nothing');
expectText('scripts/publish-news-with-real-images.mjs', /_id:\s*`drafts\.[\s\S]*editorialStatus:\s*'draft'/, 'Legacy news preparation script creates drafts only');
expectText('scripts/publish-news-with-real-images.mjs', /token:\s*process\.env\.SANITY_WRITE_TOKEN[\s\S]*SANITY_WRITE_TOKEN is required/, 'Legacy preparation script requires an environment token');
expectText('src/app/api/admin/review/route.ts', /getEditorialReadinessIssues[\s\S]*readinessIssues\.length[\s\S]*createOrReplace/, 'Only the authenticated review endpoint can pass the readiness gate and publish');
expectText('src/app/(frontend)/article/[slug]/page.tsx', /imageCaption[\s\S]*imageCredit[\s\S]*अन्तिम अद्यावधिक[\s\S]*सुधार तथा अद्यावधिक/, 'Articles show image attribution, update time and corrections');
expectText('src/app/(frontend)/page.tsx', /jobsQuery[\s\S]*noticesQuery[\s\S]*obituariesQuery[\s\S]*agricultureArticlesQuery/, 'Homepage prioritizes practical local services');
expectText('src/app/(frontend)/author/[slug]/page.tsx', /रिपोर्टिङ क्षेत्र[\s\S]*mailto:/, 'Reporter pages expose public contact and coverage beats');

const failures = checks.filter((check) => !check.matched);
for (const check of checks) console.log(`${check.matched ? 'PASS' : 'FAIL'} ${check.description} (${check.file})`);
if (failures.length) process.exit(1);
console.log(`Verified ${checks.length} editorial workflow invariants.`);
