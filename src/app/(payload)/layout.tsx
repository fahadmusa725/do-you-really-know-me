/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
import type { Metadata } from 'next'
import { Sora } from 'next/font/google'
import configPromise from '@payload-config'
import '@payloadcms/next/css'
import './custom.css'
import { RootLayout } from '@payloadcms/next/layouts'
import React from 'react'
import { importMap } from './admin/importMap.js'

const sora = Sora({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  display: 'swap',
  variable: '--font-sora',
})

type Args = {
  children: React.ReactNode
}

export const generateMetadata = async (): Promise<Metadata> => ({
  title: 'Payload Admin',
  description: 'Payload Admin Panel',
})

const Layout = ({ children }: Args) => (
  <RootLayout
    config={configPromise}
    importMap={importMap}
    serverFunction={async function (args: any) {
      'use server'
      const { handleServerFunctions } = await import('@payloadcms/next/layouts')
      return handleServerFunctions({
        ...args,
        config: configPromise,
        importMap,
      })
    }}
  >
    <div className={sora.variable} style={{ fontFamily: 'var(--font-sora), sans-serif' }}>
      {children}
    </div>
  </RootLayout>
)

export default Layout
