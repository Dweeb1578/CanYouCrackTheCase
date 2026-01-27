import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/AuthContext";
import { ThemeProvider } from "@/lib/ThemeContext";
import { Navbar } from "./_components/Navbar";

export const metadata: Metadata = {
  title: "Cracked.Inc | Consulting Interview Trainer",
  description: "Master consulting case interviews with voice-interactive training. Practice your pitch, eliminate filler words, and ace your interviews!",
  keywords: ["consulting", "case interview", "interview prep", "MBB", "McKinsey", "BCG", "Bain"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          <AuthProvider>
            {/* 8-bit consulting background decorations */}
            <div className="consulting-bg" />
            <div className="decor-corner-tl" />
            <div className="decor-corner-br" />
            <Navbar />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
