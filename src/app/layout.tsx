import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./animations.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "MarketMind - AI-Powered Marketing Platform",
    description: "Centralized marketing platform with AI content generation, collaboration tools, and social media scheduler. Built for HACK MATRIX 4.0",
    keywords: ["marketing", "AI", "content generation", "social media", "collaboration"],
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className={inter.className}>{children}</body>
        </html>
    );
}
