import type { Metadata, Viewport } from "next";
import { M_PLUS_Rounded_1c, Noto_Sans_Myanmar } from "next/font/google";
import AccountSync from "./components/AccountSync";
import AppUpdate from "./components/AppUpdate";
import ExplorePanel from "./components/ExplorePanel";
import OfflineSetup from "./components/OfflineSetup";
import { PreferencesProvider } from "./components/PreferencesProvider";
import UndoNote from "./components/UndoNote";
import { ApplyTextSize } from "./components/TextSize";
import { SITE_URL } from "./data/site";
import "./globals.css";

const rounded = M_PLUS_Rounded_1c({
  variable: "--font-rounded",
  weight: ["500", "800"],
  subsets: ["latin"],
  // The Japanese letters are split over 120 files: load only those on screen.
  preload: false,
});

// Without its own font, Burmese looks different on every phone.
const myanmar = Noto_Sans_Myanmar({
  variable: "--font-myanmar",
  weight: ["500", "800"],
  subsets: ["myanmar"],
  preload: false,
});

// Runs before the page is drawn, so a dark app never opens white and a returning
// learner never sees the welcome of a new one.
const applyTheme = `try{var t=localStorage.getItem("kanji-sakura-theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;document.documentElement.classList.toggle("dark",t==="dark");document.documentElement.dataset.textSize=JSON.parse(localStorage.getItem("kanji-sakura-view")||"{}").size||"normal";if(localStorage.getItem("kanji-sakura-level")||localStorage.getItem("kanji-sakura-plan"))document.documentElement.dataset.known="1"}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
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
  appleWebApp: {
    capable: true,
    title: "Kanji Sakura",
  },
  openGraph: {
    title: "Kanji Sakura | JLPT Kanji Learning",
    description:
      "Study JLPT kanji with Japanese readings, English and Myanmar meanings, vocabulary, practice, and quizzes.",
    type: "website",
    locale: "ja_JP",
    siteName: "Kanji Sakura",
    images: [`${SITE_URL}/icons/icon-512.png`],
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#ffe3ec",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${rounded.variable} ${myanmar.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
      </head>
      <body className="flex min-h-full flex-col">
        <OfflineSetup />
        <AccountSync />
        <PreferencesProvider>
          {children}
          <ExplorePanel />
          <UndoNote />
          <ApplyTextSize />
          <AppUpdate />
        </PreferencesProvider>
      </body>
    </html>
  );
}
