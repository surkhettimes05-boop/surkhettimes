import { defineField, defineType } from 'sanity';

export const notice = defineType({
  name: 'notice',
  title: 'Notice',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
    }),
    defineField({
      name: 'issuer',
      title: 'Issuer',
      type: 'string',
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
    }),
    defineField({
      name: 'pdfAttachment',
      title: 'PDF Attachment',
      type: 'file',
      options: {
        accept: 'application/pdf',
      },
    }),
    defineField({ name: 'sourceUrl', title: 'Official notice source', type: 'url', validation: (rule) => rule.required() }),
    defineField({ name: 'verified', title: 'Verified by editor', type: 'boolean', initialValue: false, validation: (rule) => rule.required() }),
    defineField({ name: 'verifiedBy', title: 'Verifying editor', type: 'string' }),
  ],
});
