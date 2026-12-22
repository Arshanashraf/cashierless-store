import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./night-theme.css";
export const metadata: Metadata = { title: "SmartStore — shop freely", description: "A simpler way to shop. Walk in, pick what you love, and leave. The rest just happens." };
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
