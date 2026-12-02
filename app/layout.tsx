import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ChallengeDraftProvider } from "./lib/challenge-draft";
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
    >
      <body className="min-h-full flex flex-col">
        <ChallengeDraftProvider>{children}</ChallengeDraftProvider>
      </body>
    </html>
  );
}
