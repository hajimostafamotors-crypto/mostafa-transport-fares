import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fare Desk | Mostafa Motors & Transport",
  description: "Trip fares, driver rates, and payment tracking for Mostafa Motors & Transport.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
