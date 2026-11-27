import type { CollectionConfig } from 'payload'

export const Attempts: CollectionConfig = {
  slug: 'attempts',
  access: {
    read: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'guessPercent',
      type: 'number',
      required: true,
    },
    {
      name: 'level',
      type: 'select',
      options: ['easy', 'medium', 'hard'],
      required: true,
    },
    {
      name: 'totalQuestions',
      type: 'number',
      required: true,
    },
    {
      name: 'correctCount',
      type: 'number',
      required: true,
    },
    {
      name: 'scorePercent',
      type: 'number',
      required: true,
    },
  ],
  timestamps: true,
}
