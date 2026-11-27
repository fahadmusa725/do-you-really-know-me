import type { CollectionConfig } from 'payload'

export const Questions: CollectionConfig = {
  slug: 'questions',
  admin: {
    useAsTitle: 'question',
  },
  access: {
    read: () => true,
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
      // Never expose correctIndex to any public read
      access: {
        read: ({ req }) => {
          return Boolean(req.user)
        },
      },
    },
  ],
}
