export const MIN_ORIGINAL_STORY_LENGTH = 700;

export type EditorialArticle = {
  title?: string | null;
  fullStory?: string | null;
  sourceUrl?: string | null;
  sourceReliability?: string | null;
  sourceType?: string | null;
  reportingType?: string | null;
  language?: string | null;
  localArea?: string | null;
  authorProfile?: { name?: string | null; email?: string | null } | null;
  coverImage?: unknown;
  imageVerified?: boolean | null;
  imageCaption?: string | null;
  imageCredit?: string | null;
};

export function containsNepali(text?: string | null) {
  return Boolean(text && /[\u0900-\u097F]/.test(text));
}

export function getEditorialReadinessIssues(article: EditorialArticle): string[] {
  const issues: string[] = [];

  if (!article.title?.trim()) issues.push("शीर्षक छैन");
  if (!containsNepali(article.title)) issues.push("शीर्षक नेपालीमा छैन");
  if (!article.fullStory?.trim()) issues.push("समाचारको पूर्ण पाठ छैन");
  if (!containsNepali(article.fullStory)) issues.push("समाचारको मुख्य पाठ नेपालीमा छैन");
  if (article.language !== 'ne') issues.push("मुख्य प्रकाशन भाषा नेपाली चयन गरिएको छैन");
  if ((article.fullStory?.trim().length || 0) < MIN_ORIGINAL_STORY_LENGTH) {
    issues.push(`समाचार कम्तीमा ${MIN_ORIGINAL_STORY_LENGTH} अक्षरको हुनुपर्छ`);
  }
  if (!article.sourceUrl) issues.push("प्राथमिक वा विश्वसनीय स्रोत URL छैन");
  if (!['primary', 'reliable'].includes(article.sourceReliability || '')) {
    issues.push("स्रोतको विश्वसनीयता प्रमाणित गरिएको छैन");
  }
  if (article.sourceType !== 'human') issues.push("AI/स्वचालित मस्यौदा मानव रिपोर्टिङमा रूपान्तरण गरिएको छैन");
  if (article.reportingType !== 'original_local') issues.push("मौलिक स्थानीय रिपोर्टिङका रूपमा पुष्टि गरिएको छैन");
  if (!article.localArea?.trim()) issues.push("सुर्खेत/कर्णाली स्थान उल्लेख गरिएको छैन");
  if (!article.authorProfile?.name || !article.authorProfile?.email) issues.push("नाम र सम्पर्कसहित रिपोर्टर प्रोफाइल छैन");
  if (article.coverImage) {
    if (!article.imageVerified) issues.push("तस्बिर प्रमाणित गरिएको छैन");
    if (!article.imageCaption?.trim()) issues.push("तस्बिर क्याप्सन छैन");
    if (!article.imageCredit?.trim()) issues.push("तस्बिर क्रेडिट छैन");
  }

  return issues;
}

export function isEditoriallyReady(article: EditorialArticle) {
  return getEditorialReadinessIssues(article).length === 0;
}
