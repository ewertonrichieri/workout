import type { Metadata, Viewport } from "next";
import { AppSplash } from "@/components/splash/app-splash";
import { APP_THEME_COLOR } from "@/lib/constants/app";
import { translate } from "@/lib/i18n/translate";
import { buildAppleStartupImages } from "@/lib/splash/apple-startup-images";
import { buildSplashScript } from "@/lib/splash/splash-script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: translate("app.name"),
  description: translate("app.description"),
  appleWebApp: { capable: true, title: translate("app.name"), statusBarStyle: "black-translucent", startupImage: buildAppleStartupImages() },
  // Next only writes the standard tag; iOS needs this one to show the startup images.
  other: { "apple-mobile-web-app-capable": "yes" },
};

/** Browser UI color of the installed app (step 3.8). */
export const viewport: Viewport = { themeColor: APP_THEME_COLOR };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: buildSplashScript() }} />
      </head>
      <body className="min-h-full flex flex-col">
        <AppSplash />
        {children}
      </body>
    </html>
  );
}
