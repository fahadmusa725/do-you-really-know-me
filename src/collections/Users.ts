import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  access: {
    admin: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
  },
   hooks: {
    beforeChange: [
      async ({ req, operation, data }) => {
        if (operation === 'create') {
          const existing = await req.payload.find({
            collection: 'users',
            limit: 1,
            depth: 0,
            pagination: false,
            overrideAccess: true,
            req,
          })
          if (existing.docs.length === 0) {
            return { ...data, role: 'admin' }
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'User', value: 'user' },
      ],
      defaultValue: 'user',
      required: true,
      saveToJWT: true,
      access: {
        create: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
        update: ({ req: { user } }) => Boolean(user && user.role === 'admin'),
      },
    },
  ],
}
