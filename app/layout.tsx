import './globals.css'
import type { Metadata } from 'next'
import { Kanit } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import { Toaster } from 'sonner'
import { cn } from '@/lib/cn'
import { Header } from '@/components/app/header'

const kanit = Kanit({ subsets: ['latin', 'thai'], weight: ['300', '400', '600'], variable: '--font-kanit' })

export const metadata: Metadata = {
  title: 'WTH Fitness App',
  description: 'Weight Training for Health — Fitness testing and reporting',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body className={cn(kanit.variable, 'min-h-dvh')}>        
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Header />
          <main className="container py-4">{children}</main>
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  )
}
