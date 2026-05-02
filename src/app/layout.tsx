import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Shell } from "@/components/Shell";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kawn National Team Community Feed Engine",
  description:
    "Automated national team fan content: daily drafts, approvals, and Kawn publishing.",
  icons: {
    icon: [{ url: "/kawn-logo.svg", type: "image/svg+xml" }],
    shortcut: "/kawn-logo.svg",
    apple: "/kawn-logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      {/* Browser extensions (e.g. Grammarly) mutate <body>; suppress known mismatch. */}
      <body className="min-h-full" suppressHydrationWarning>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
