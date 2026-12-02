import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ChallengeDraftProvider } from "./lib/challenge-draft";
import { ThemeProvider } from "./lib/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "InvestLab | Aprenda a investir na prática",
  description:
    "Aprenda educação financeira montando uma carteira e explorando cenários de investimento em uma simulação educacional.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{const theme=window.localStorage.getItem("investlab-theme")==="light"?"light":"dark";document.documentElement.classList.toggle("theme-light",theme==="light");document.documentElement.style.colorScheme=theme}catch{document.documentElement.classList.remove("theme-light");document.documentElement.style.colorScheme="dark"}',
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ChallengeDraftProvider>{children}</ChallengeDraftProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
