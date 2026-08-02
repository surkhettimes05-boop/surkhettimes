export const verifiedArticleFilter = `
  _type == "article" &&
  editorialStatus == "published" &&
  language == "ne" &&
  sourceType == "human" &&
  reportingType == "original_local" &&
  sourceReliability in ["primary", "reliable"] &&
  defined(sourceUrl) &&
  defined(authorProfile) &&
  defined(editorName) &&
  defined(reviewedAt) &&
  defined(localArea) &&
  defined(fullStory)
`;

export const articleProjection = `
  _id,
  _createdAt,
  _updatedAt,
  title,
  "slug": slug.current,
  category,
  language,
  localArea,
  reportingType,
  sourceType,
  sourceReliability,
  sourceUrl,
  editorName,
  reviewedAt,
  publishedAt,
  reviewNotes,
  corrections,
  authorProfile->{
    _id,
    name,
    "slug": slug.current,
    image,
    bio,
    role,
    email,
    phone,
    beats,
    twitter
  },
  date,
  coverImage,
  imageVerified,
  imageCaption,
  imageCredit,
  editorialStatus,
  facts,
  fullStory,
  "summary": coalesce(summary, string::split(fullStory, "")[0..220] + "..."),
  hasAudio,
  hasVideo,
  audioUrl,
  videoUrl
`;

export const articlesQuery = `*[${verifiedArticleFilter}] | order(coalesce(publishedAt, date) desc)[0..4] {
  ${articleProjection}
}`;

export const articleBySlugQuery = `*[${verifiedArticleFilter} && slug.current == $slug][0] {
  ${articleProjection}
}`;

export const articleSlugsQuery = `*[${verifiedArticleFilter} && defined(slug.current)][]{
  "slug": slug.current,
  _updatedAt
}`;

export const authorBySlugQuery = `*[_type == "author" && slug.current == $slug][0]{
  _id, name, "slug": slug.current, image, bio, role, email, phone, beats, twitter,
  "articles": *[${verifiedArticleFilter} && references(^._id)] | order(coalesce(publishedAt, date) desc) {
    ${articleProjection}
  }
}`;

export const authorSlugsQuery = `*[_type == "author" && defined(slug.current)][]{"slug": slug.current}`;
export const authorsQuery = `*[_type == "author" && defined(slug.current)] | order(name asc){_id,name,"slug":slug.current,image,bio,role,email,phone,beats}`;

export const reviewArticlesQuery = `*[_type == "article"] | order(_updatedAt desc){
  ${articleProjection}
}`;

export const obituariesQuery = `*[_type == "obituary" && verified == true && consentConfirmed == true] | order(dateOfDeath desc){
  _id, name, age, dateOfDeath, description, photo, verifiedBy, "imageUrl": photo.asset->url
}`;

export const jobsQuery = `*[_type == "job" && verified == true && defined(sourceUrl) && (!defined(deadline) || deadline >= now())] | order(deadline asc){
  _id, title, company, location, deadline, "summary": pt::text(description), applyLink, sourceUrl, verifiedBy
}`;

export const noticesQuery = `*[_type == "notice" && verified == true && defined(sourceUrl)] | order(date desc){
  _id, title, issuer, date, description, sourceUrl, verifiedBy, "attachmentUrl": pdfAttachment.asset->url
}`;

export const agricultureArticlesQuery = `*[${verifiedArticleFilter} && category == "agriculture"] | order(coalesce(publishedAt, date) desc)[0..2]{
  ${articleProjection}
}`;

export const advertisementsQuery = `*[_type == "advertisement"] | order(date desc)`;
