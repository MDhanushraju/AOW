import type React from "react";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import PageTransition from "@/components/page-transition";
import { DemoAuthProvider } from "@/contexts/demo-auth-context";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SkillKwiz - Skill Assessment Solutions",
  description:
    "SkillKwiz provides innovative skill assessment solutions for recruitment and employee development.",
  generator: "v0.dev",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DemoAuthProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-grow relative overflow-x-clip">
              <PageTransition>{children}</PageTransition>
            </main>
            <SiteFooter />
          </div>
        </DemoAuthProvider>
      </body>
    </html>
  );
}
