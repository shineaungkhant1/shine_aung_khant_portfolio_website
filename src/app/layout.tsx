import type { Metadata, Viewport } from "next";
import { Fraunces, Outfit } from "next/font/google";
import Script from "next/script";
import { SiteCursor } from "@/components/site-cursor";
import { ThemeSync } from "@/components/theme-sync";
import { ViewportSync } from "@/components/viewport-sync";
import { profile } from "@/lib/data";
import "./globals.css";

const themeScript = `(function(){try{var stored=localStorage.getItem("theme");var theme=stored==="light"||stored==="dark"?stored:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",theme);}catch(e){document.documentElement.setAttribute("data-theme",window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");}})();`;

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.shineaungkhant.me"),
  title: {
    default: `${profile.name} · Flutter developer`,
    template: `%s · ${profile.name}`,
  },
  description: profile.summary,
  openGraph: {
    title: `${profile.name} · Flutter developer`,
    description: profile.summary,
    type: "website",
    images: ["/portrait.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <ThemeSync />
        <ViewportSync />
        <SiteCursor />
        {children}
      </body>
    </html>
  );
}
