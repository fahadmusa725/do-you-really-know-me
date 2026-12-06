import type { CollectionConfig } from 'payload'

export const Attempts: CollectionConfig = {
  slug: 'attempts',
  admin: {
    useAsTitle: 'playerName',
    defaultColumns: ['playerName', 'level', 'scorePercent', 'durationSeconds', 'guessChoice', 'createdAt'],
  },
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
    delete: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'playerName',
      type: 'text',
      required: false,
    },
    {
      name: 'sessionId',
      type: 'text',
      unique: true,
      index: true,
      required: false,
    },
    {
      name: 'guessChoice',
      type: 'select',
      options: [
        { label: 'Just a little', value: 'little' },
        { label: 'Pretty well', value: 'pretty_well' },
        { label: 'Almost everything', value: 'almost_everything' },
        { label: 'I know you inside out!', value: 'inside_out' },
      ],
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
    {
      name: 'durationSeconds',
      type: 'number',
      required: true,
    },
  ],
  timestamps: true,
}
