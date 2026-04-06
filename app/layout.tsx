import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/footer";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";
import ThemeColorProvider from '../components/themeProvider'
import { Provider as TanstackQueryProvider } from '../components/provider'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Developed by sukesh reddy",
  icons: {
    icon: '/logo.png',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <main className="min-h-screen">
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            <Toaster richColors position="bottom-right" />
              <TanstackQueryProvider>
                <ThemeColorProvider>
                {children}
              </ThemeColorProvider>
            </TanstackQueryProvider>
            <Footer />
          </ThemeProvider>
        </main>
      </body>
    </html>
  );
}
