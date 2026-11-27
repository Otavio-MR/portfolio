import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { StarfieldBackground } from "@/components/StarfieldBackground";
import { Analytics } from "@vercel/analytics/next";
import { profile } from "@/data/profile";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE = "https://www.otavioramalho.dev";
const SEO_DESCRIPTION =
  "Portfólio de Otavio Ramalho, desenvolvedor full stack com foco em front-end, em Londrina (PR). Sites, sistemas web e interfaces com React, Next.js e Node.js, do backend ao design. Aberto a projetos e freelas.";

// Dados estruturados: dizem ao Google quem é a pessoa por trás do site
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: "Otavio Marcondes Ramalho",
  url: SITE,
  image: `${SITE}/penguin.png`,
  jobTitle: "Desenvolvedor Full Stack",
  description: SEO_DESCRIPTION,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Londrina",
    addressRegion: "PR",
    addressCountry: "BR",
  },
  alumniOf: { "@type": "CollegeOrUniversity", name: "Instituto Federal do Paraná (IFPR)" },
  knowsAbout: ["React", "Next.js", "TypeScript", "Node.js", "MongoDB", "UI Design", "Acessibilidade"],
  sameAs: [profile.links.github, profile.links.linkedin, profile.links.instagram].filter(Boolean),
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.otavioramalho.dev"),
  alternates: { canonical: "/" },
  title: `${profile.name} | Desenvolvedor Full Stack · Front-end & Design`,
  description: SEO_DESCRIPTION,
  keywords: [
    "Otavio Ramalho",
    "Otavio Marcondes Ramalho",
    "desenvolvedor full stack",
    "desenvolvedor front-end",
    "desenvolvedor web Londrina",
    "portfólio",
    "React",
    "Next.js",
    "Node.js",
    "freelancer",
    "IFPR",
  ],
  authors: [{ name: profile.name, url: "https://www.otavioramalho.dev" }],
  creator: profile.name,
  openGraph: {
    title: `${profile.name} | Desenvolvedor Full Stack · Front-end & Design`,
    description: SEO_DESCRIPTION,
    type: "website",
    url: "/",
    siteName: profile.name,
    locale: "pt_BR",
  },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: [{ url: "/penguin.png", type: "image/png" }],
    shortcut: [{ url: "/penguin.png", type: "image/png" }],
    apple: [{ url: "/penguin.png" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <LanguageProvider>
          <StarfieldBackground />
          <div className="noise-overlay" />
          {children}
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  );
}
