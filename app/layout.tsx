import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ChallengeDraftProvider } from "./lib/challenge-draft";
import { ThemeProvider } from "./lib/theme-provider";
import Script from "next/script";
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
      <body className="min-h-full flex flex-col">
        <Script id="investlab-theme-init" strategy="beforeInteractive">
          {`const savedTheme = window.localStorage.getItem("investlab-theme"); if (savedTheme === "light") { document.documentElement.classList.add("theme-light"); document.documentElement.style.colorScheme = "light"; }`}
        </Script>
        <ThemeProvider>
          <ChallengeDraftProvider>{children}</ChallengeDraftProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
