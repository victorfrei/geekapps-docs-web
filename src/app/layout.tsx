import type { Metadata } from "next";
import "./globals.css";
import { DM_Sans } from "next/font/google";
import { ThemeManagerProvider } from "@/contexts/ThemeManager";
import { EditorManagerProvider } from "@/contexts/EditorManager";

export const metadata: Metadata = {
  title: "GeekApps Docs",
  description: "Documentacao de APIs por organizacao e projeto.",
};

const DMSans = DM_Sans({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--dm-sans",
  style: "normal",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="w-full h-full">
      <ThemeManagerProvider>
        <EditorManagerProvider>
          <body
            className={`antialiased transition-colors duration-500 h-full ${DMSans.variable}`}
          >
            {children}
          </body>
        </EditorManagerProvider>
      </ThemeManagerProvider>
    </html>
  );
}
