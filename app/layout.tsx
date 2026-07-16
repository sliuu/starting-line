import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Starting Line",
  description:
    "How much does WHEN you started investing affect a fixed buy-and-hold strategy?",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
