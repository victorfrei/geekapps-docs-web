import type { Metadata } from "next";
import "./globals.css";
import { DM_Sans } from "next/font/google";
import { EditorManagerProvider } from "@/contexts/EditorManager";
import { SidebarManagerProvider } from "@/contexts/SidebarManager";
import { ThemeManagerProvider } from "@/contexts/ThemeManager";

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
          <SidebarManagerProvider>
            <body
              className={`antialiased transition-colors duration-500 h-full ${DMSans.variable}`}
            >
              {children}
            </body>
          </SidebarManagerProvider>
        </EditorManagerProvider>
      </ThemeManagerProvider>
    </html>
  );
}
