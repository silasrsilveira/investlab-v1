import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist } from "next/font/google";
import Script from "next/script";
import ClassroomProgressSync from "./components/ClassroomProgressSync";
import { ChallengeDraftProvider } from "./lib/challenge-draft";
import { ThemeProvider } from "./lib/theme-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "InvestLab | Simulador Educacional de Investimentos",
  description:
    "Plataforma educacional e gamificada para simulação de investimentos e tomada de decisões financeiras.",
  authors: [{ name: "Silas Ribeiro da Silveira" }],
  icons: {
    icon: "/investlab-icon.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <Script
          id="investlab-theme-init"
          src="/investlab-theme-init.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ChallengeDraftProvider>
            <Suspense fallback={null}>
              <ClassroomProgressSync />
            </Suspense>
            {children}
          </ChallengeDraftProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
