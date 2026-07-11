import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_JP } from "next/font/google";
import { PreferencesProvider } from "./components/PreferencesProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Kanji Sakura | JLPT Kanji Learning",
    template: "%s | Kanji Sakura",
  },
  description:
    "Learn JLPT N5–N1 kanji with Japanese readings, English and Myanmar meanings, vocabulary, practice, and quizzes.",
  keywords: [
    "Kanji Sakura",
    "JLPT",
    "Japanese kanji",
    "Japanese vocabulary",
    "Myanmar Japanese learning",
    "N5",
    "N4",
    "N3",
    "N2",
    "N1",
  ],
  authors: [{ name: "Aye Theingi" }],
  creator: "Aye Theingi",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Kanji Sakura | JLPT Kanji Learning",
    description:
      "Study JLPT kanji with Japanese readings, English and Myanmar meanings, vocabulary, practice, and quizzes.",
    type: "website",
    locale: "ja_JP",
    siteName: "Kanji Sakura",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansJP.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
