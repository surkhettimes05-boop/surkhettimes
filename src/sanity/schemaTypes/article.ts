import { defineField, defineType } from 'sanity';

export const article = defineType({
  name: 'article',
  title: 'Article',
  type: 'document',
  groups: [
    { name: 'ai', title: 'AI Automation' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title',
        maxLength: 96,
      },
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          { title: 'News', value: 'news' },
          { title: 'Politics', value: 'politics' },
          { title: 'Sports', value: 'sports' },
          { title: 'Business', value: 'business' },
          { title: 'Agriculture', value: 'agriculture' },
        ],
      },
    }),
    defineField({
      name: 'language',
      title: 'Publication language',
      type: 'string',
      options: { list: [{ title: 'नेपाली', value: 'ne' }, { title: 'English section', value: 'en' }], layout: 'radio' },
      initialValue: 'ne',
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'string',
      description: 'Legacy field. Please use Author Profile going forward.',
    }),
    defineField({
      name: 'authorProfile',
      title: 'Author Profile',
      type: 'reference',
      to: [{ type: 'author' }],
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
    }),
    defineField({
      name: 'localArea',
      title: 'Reporting location',
      description: 'नगरपालिका/जिल्ला, कर्णाली प्रदेश',
      type: 'string',
    }),
    defineField({
      name: 'reportingType',
      title: 'Reporting type',
      type: 'string',
      options: { list: [
        { title: 'Original Surkhet/Karnali reporting', value: 'original_local' },
        { title: 'Press release rewrite', value: 'press_release' },
        { title: 'Syndicated/wire report', value: 'wire' },
      ] },
      initialValue: 'original_local',
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'imageVerified',
      title: 'Image verified for this story',
      description: 'Confirm that the image genuinely depicts this story before it appears publicly.',
      type: 'boolean',
      initialValue: false,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'imageCaption',
      title: 'Image caption / credit',
      type: 'string',
      hidden: ({ parent }) => !parent?.coverImage,
    }),
    defineField({
      name: 'imageCredit',
      title: 'Image credit / photographer',
      type: 'string',
      hidden: ({ parent }) => !parent?.coverImage,
    }),
    defineField({
      name: 'editorialStatus',
      title: 'Editorial status',
      type: 'string',
      description: 'Only editor-approved stories are visible on the public website.',
      options: {
        list: [
          { title: 'Draft — needs verification', value: 'draft' },
          { title: 'Published — fact checked', value: 'published' },
        ],
        layout: 'radio',
      },
      initialValue: 'draft',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceUrl',
      title: 'Primary source URL',
      type: 'url',
      description: 'A reliable source used to verify the story.',
    }),
    defineField({
      name: 'sourceReliability',
      title: 'Source reliability',
      type: 'string',
      options: { list: [
        { title: 'Primary source / direct reporting', value: 'primary' },
        { title: 'Highly reliable secondary source', value: 'reliable' },
        { title: 'Unverified', value: 'unverified' },
      ], layout: 'radio' },
      initialValue: 'unverified',
    }),
    defineField({ name: 'editorName', title: 'Approving editor', type: 'string', readOnly: true }),
    defineField({ name: 'reviewedAt', title: 'Reviewed at', type: 'datetime', readOnly: true }),
    defineField({ name: 'publishedAt', title: 'Published at', type: 'datetime', readOnly: true }),
    defineField({ name: 'reviewNotes', title: 'Editor review notes', type: 'text' }),
    defineField({
      name: 'corrections',
      title: 'Corrections and updates',
      type: 'array',
      of: [{ type: 'object', fields: [
        defineField({ name: 'date', title: 'Date', type: 'datetime', validation: (rule) => rule.required() }),
        defineField({ name: 'note', title: 'What changed', type: 'text', validation: (rule) => rule.required() }),
      ] }],
    }),
    defineField({
      name: 'facts',
      title: 'Facts',
      type: 'array',
      of: [{ type: 'string' }],
    }),
    defineField({
      name: 'fullStory',
      title: 'Full Story',
      type: 'text',
      rows: 10,
    }),
    defineField({
      name: 'hasAudio',
      title: 'Has Audio',
      type: 'boolean',
    }),
    defineField({
      name: 'hasVideo',
      title: 'Has Video',
      type: 'boolean',
    }),
    defineField({
      name: 'audioUrl',
      title: 'Audio URL',
      type: 'url',
    }),
    defineField({
      name: 'videoUrl',
      title: 'YouTube Video URL',
      type: 'url',
      hidden: ({ parent }) => !parent?.hasVideo,
    }),
    defineField({
      name: 'rawInput',
      title: 'Raw AI Input',
      description: 'The original bullet points submitted to the AI agent for this article.',
      type: 'text',
      readOnly: true,
      group: 'ai',
    }),
    defineField({
      name: 'sourceType',
      title: 'Source Type',
      type: 'string',
      options: {
        list: [
          { title: 'Human Written', value: 'human' },
          { title: 'AI Generated (Needs Review)', value: 'ai_draft' },
        ],
      },
      initialValue: 'human',
      group: 'ai',
    }),
    defineField({
      name: 'suggestedTags',
      title: 'AI Suggested Tags',
      type: 'array',
      of: [{ type: 'string' }],
      group: 'ai',
    }),
  ],
});
