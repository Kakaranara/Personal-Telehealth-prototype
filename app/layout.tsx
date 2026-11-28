import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "prsonal. — Personal care, prescribed",
  description: "Explore sample personal care plans and hair care routines.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cabin:wght@500;600;700&family=Inter:wght@400;500;600&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap" />
      </head>
      <body className="no-js">{children}</body>
    </html>
  );
}
