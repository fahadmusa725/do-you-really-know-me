import type { CollectionConfig } from 'payload'

export const Questions: CollectionConfig = {
  slug: 'questions',
  admin: {
    useAsTitle: 'question',
    defaultColumns: ['question', 'createdAt'],
  },
  access: {
    read: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
    create: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
    update: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
    delete: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      required: true,
    },
    {
      name: 'options',
      type: 'array',
      required: true,
      minRows: 4,
      maxRows: 4,
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      name: 'correctIndex',
      type: 'number',
      required: true,
      min: 0,
      max: 3,
      // Never expose correctIndex to any public read or non-admin user
      access: {
        read: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
      },
    },
  ],
}
