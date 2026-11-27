import type { CollectionConfig } from 'payload'

export const Attempts: CollectionConfig = {
  slug: 'attempts',
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false
      if (user.role === 'admin') return true
      return {
        user: {
          equals: user.id,
        },
      }
    },
    create: () => false,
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
