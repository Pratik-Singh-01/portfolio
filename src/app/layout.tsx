import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, Space_Grotesk } from "next/font/google";
import { getPublishedContent } from "@/lib/content/store";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Heading fonts: only the preset chosen in Appearance is actually downloaded by the browser.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", preload: false });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPublishedContent();
  const description = profile.tagline || `Portfolio of ${profile.name}`;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${profile.name} · Portfolio`, template: `%s · ${profile.name}` },
    description,
    applicationName: profile.name,
    authors: [{ name: profile.name }],
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: profile.name,
      title: `${profile.name} · Portfolio`,
      description,
      url: "/",
      locale: "en_IN",
    },
    twitter: { card: "summary_large_image", title: `${profile.name} · Portfolio`, description },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0e" },
  ],
};

// Runs before first paint: the visitor's saved choice wins, otherwise the site default.
const themeScript = `(function(){try{var d=document.documentElement;d.classList.add("js");var s=localStorage.getItem("theme");var t=s==="light"||s==="dark"?s:d.getAttribute("data-default-theme");if(t==="dark"){d.classList.add("dark")}}catch(e){}})();`;

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { appearance } = await getPublishedContent();
  return (
    <html
      lang="en"
      data-default-theme={appearance.defaultTheme}
      className={`${inter.variable} ${fraunces.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
