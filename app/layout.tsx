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
          <div className="relative">
            <div className="pointer-events-none absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(50%_50%_at_50%_0%,black,transparent)]">
              <div className="mx-auto h-40 w-full max-w-5xl bg-gradient-to-b from-primary-200/40 to-transparent dark:from-primary-600/10" />
            </div>
            <main className="container py-6 md:py-8">{children}</main>
          </div>
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  )
}
