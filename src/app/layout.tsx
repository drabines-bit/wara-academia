import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import '@waragps/design-system/css'
import './globals.css'
import { WaraInit } from '@/components/wara/WaraInit'
import { THEME_BOOT_SCRIPT } from '@/lib/theme'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    template: '%s | Academia WARA GPS',
    default: 'Academia WARA GPS',
  },
  description: 'Portal de capacitación para clientes de WARA GPS.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es-AR" data-theme="light" className={inter.variable} suppressHydrationWarning>
      <head>
        {/* Evita flash de tema incorrecto al cargar */}
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body>
        {children}
        <WaraInit />
        <Analytics />
      </body>
    </html>
  )
}
