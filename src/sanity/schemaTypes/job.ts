import { defineField, defineType } from 'sanity';

export const job = defineType({
  name: 'job',
  title: 'Job',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'company',
      title: 'Company',
      type: 'string',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
    }),
    defineField({
      name: 'deadline',
      title: 'Deadline',
      type: 'date',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'array',
      of: [{ type: 'block' }],
    }),
    defineField({
      name: 'applyLink',
      title: 'Apply Link',
      type: 'url',
    }),
    defineField({ name: 'sourceUrl', title: 'Official vacancy source', type: 'url', validation: (rule) => rule.required() }),
    defineField({ name: 'verified', title: 'Verified by editor', type: 'boolean', initialValue: false, validation: (rule) => rule.required() }),
    defineField({ name: 'verifiedBy', title: 'Verifying editor', type: 'string' }),
  ],
});
