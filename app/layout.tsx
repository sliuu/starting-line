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
      {/* Browser extensions (e.g. ColorZilla) inject attributes onto <body>
          before React hydrates, which trips the hydration warning. Suppressing
          it here is the sanctioned fix and is scoped to this one element — it
          does NOT propagate to children, so real hydration bugs in the app
          still surface. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
