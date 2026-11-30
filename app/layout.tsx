import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Barangay San Rafael I | Online Services",
  description:
    "Access barangay services online: request documents, follow community announcements, and stay informed about your applications.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
