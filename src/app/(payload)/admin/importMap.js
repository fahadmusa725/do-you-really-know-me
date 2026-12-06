import { AdminIcon as AdminIcon_e00be77569adc7e0875792737886662b } from '@/components/AdminGraphics'
import { AdminLogo as AdminLogo_e00be77569adc7e0875792737886662b } from '@/components/AdminGraphics'
import { AdminAvatar as AdminAvatar_custom } from '@/components/AdminAvatar'
import { AdminLogoutButton as AdminLogoutButton_custom } from '@/components/AdminLogoutButton'
import { AdminPasswordToggle as AdminPasswordToggle_custom } from '@/components/AdminPasswordToggle'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'

/** @type import('payload').ImportMap */
export const importMap = {
  "@/components/AdminGraphics#AdminIcon": AdminIcon_e00be77569adc7e0875792737886662b,
  "@/components/AdminGraphics#AdminLogo": AdminLogo_e00be77569adc7e0875792737886662b,
  "@/components/AdminAvatar#AdminAvatar": AdminAvatar_custom,
  "@/components/AdminLogoutButton#AdminLogoutButton": AdminLogoutButton_custom,
  "@/components/AdminPasswordToggle#AdminPasswordToggle": AdminPasswordToggle_custom,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1
}
