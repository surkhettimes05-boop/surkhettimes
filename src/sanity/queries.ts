export const publicArticleFilter = '_type == "article" && !(_id in path("drafts.**")) && !(_id in path("versions.**")) && (!defined(sourceType) || sourceType != "ai_draft" || (editorialStatus == "approved" && defined(sourceUrls[0]) && defined(reviewedBy) && defined(reviewedAt))) && (!defined(editorialStatus) || editorialStatus == "approved")';

export const articlesQuery = `*[${publicArticleFilter} && defined(date)] | order(date desc) {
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
  facts,
  fullStory,
  sourceType,
  sourceUrls,
  reviewedBy,
  reviewedAt,
  "summary": array::join(string::split(pt::text(fullStory), "")[0..200], "") + "...",
  hasAudio,
  hasVideo,
  audioUrl,
  videoUrl
}`;

export const articleBySlugQuery = `*[${publicArticleFilter} && slug.current == $slug][0] {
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
  facts,
  fullStory,
  sourceType,
  sourceUrls,
  reviewedBy,
  reviewedAt,
  "summary": array::join(string::split(pt::text(fullStory), "")[0..200], "") + "...",
  hasAudio,
  hasVideo,
  audioUrl,
  videoUrl
}`;

export const articleSlugsQuery = `*[${publicArticleFilter} && defined(slug.current)][]{"slug": slug.current, "_updatedAt": _updatedAt}`;

export const obituariesQuery = `*[_type == "obituary"] | order(date desc)`;
export const jobsQuery = `*[_type == "job"] | order(date desc)`;
export const noticesQuery = `*[_type == "notice"] | order(date desc)`;
export const advertisementsQuery = `*[_type == "advertisement"] | order(date desc)`;
