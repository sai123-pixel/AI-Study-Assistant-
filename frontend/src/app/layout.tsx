import type { Metadata } from "next";
import "./globals.css";
import "./components.css";
import Sidebar from "./components/Sidebar";

export const metadata: Metadata = {
  title: "AI Study Assistant | Premium Learning",
  description: "Learn smarter with AI-powered summaries, quizzes, and flashcards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Sidebar />
        <main className="main-content">
          {children}
        </main>
      </body>
    </html>
  );
}
