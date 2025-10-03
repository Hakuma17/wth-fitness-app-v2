// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import RegisterSW from "@/components/RegisterSW";

export const metadata: Metadata = {
  title: {
    default: "WTH Fitness App",
    template: "%s | WTH Fitness App"
  },
  description: "Weight Training for Health - แอปพลิเคชันฝึกอบรมและติดตามสมรรถภาพสำหรับผู้สูงอายุ",
  manifest: "/manifest.webmanifest",
  themeColor: "#000000",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "WTH Fitness"
  },
  formatDetection: {
    telephone: false
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}