import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'
import { Users } from './collections/Users'
import { Questions } from './collections/Questions'
import { Attempts } from './collections/Attempts'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: 'light',
    meta: {
      titleSuffix: '- Do You Really Know Me',
    },
    avatar: {
      Component: '@/components/AdminAvatar#AdminAvatar',
    },
    components: {
      graphics: {
        Logo: '@/components/AdminGraphics#AdminLogo',
        Icon: '@/components/AdminGraphics#AdminIcon',
      },
      logout: {
        Button: '@/components/AdminLogoutButton#AdminLogoutButton',
      },
      afterLogin: ['@/components/AdminPasswordToggle#AdminPasswordToggle'],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Questions, Attempts],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
  }),
  sharp,
})
