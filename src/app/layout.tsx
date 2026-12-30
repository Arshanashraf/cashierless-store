import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./smartstore-theme.css";
export const metadata: Metadata = {
  title: "SmartStore — Walk In. Pick Up. Walk Out.",
  description:
    "An AI-powered cashierless smart store showcase and interactive web shopping experience with automated carts and simulated checkout-free receipts.",
};
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
