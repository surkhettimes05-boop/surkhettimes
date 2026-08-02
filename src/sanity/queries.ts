export const articlesQuery = `*[_type == "article" && defined(date) && editorialStatus == "published"] | order(date desc) {
  _id,
  title,
  "slug": slug.current,
  category,
  author,
  authorProfile->{
    name,
    "slug": slug.current,
    image,
    bio,
    twitter
  },
  date,
  coverImage,
  imageVerified,
  imageCaption,
  editorialStatus,
  sourceUrl,
  facts,
  fullStory,
  "summary": coalesce(summary, string::split(fullStory, "")[0..200] + "..."),
  hasAudio,
  hasVideo,
  audioUrl,
  videoUrl
}`;

export const articleBySlugQuery = `*[_type == "article" && slug.current == $slug && editorialStatus == "published"][0] {
  _id,
  title,
  "slug": slug.current,
  category,
  author,
  authorProfile->{
    name,
    "slug": slug.current,
    image,
    bio,
    twitter
  },
  date,
  coverImage,
  imageVerified,
  imageCaption,
  editorialStatus,
  sourceUrl,
  facts,
  fullStory,
  "summary": coalesce(summary, string::split(fullStory, "")[0..200] + "..."),
  hasAudio,
  hasVideo,
  audioUrl,
  videoUrl
}`;

export const articleSlugsQuery = `*[_type == "article" && defined(slug.current)][]{"slug": slug.current, "_updatedAt": _updatedAt}`;

export const obituariesQuery = `*[_type == "obituary"] | order(date desc)`;
export const jobsQuery = `*[_type == "job"] | order(date desc)`;
export const noticesQuery = `*[_type == "notice"] | order(date desc)`;
export const advertisementsQuery = `*[_type == "advertisement"] | order(date desc)`;
