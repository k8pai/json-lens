import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = localFont({
  src: "./fonts/inter-latin.woff2",
  display: "swap",
  weight: "100 900",
  variable: "--font-sans",
});

const sourceCode = localFont({
  src: "./fonts/source-code-pro-latin.woff2",
  display: "swap",
  weight: "200 900",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "JSON Lens — DevTools",
  description: "Turn JSON into a searchable, filterable table in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${inter.variable} ${sourceCode.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}<Toaster /></body>
    </html>
  );
}
