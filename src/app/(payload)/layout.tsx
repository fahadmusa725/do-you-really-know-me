/* THIS FILE WAS GENERATED AUTOMATICALLY BY PAYLOAD. */
/* DO NOT MODIFY IT BECAUSE IT COULD BE REWRITTEN AT ANY TIME. */
import type { Metadata } from 'next'
import configPromise from '@payload-config'
import '@payloadcms/next/css'
import { RootLayout } from '@payloadcms/next/layouts'
import React from 'react'
import { importMap } from './admin/importMap.js'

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
    {children}
  </RootLayout>
)

export default Layout
