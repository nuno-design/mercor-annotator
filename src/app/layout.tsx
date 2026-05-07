import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";

import { SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Studio",
  description: "Mercor Studio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="h-svh overflow-hidden" suppressHydrationWarning>
        <TooltipProvider>
          <SidebarProvider className="h-svh">{children}</SidebarProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
