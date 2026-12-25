import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "LiftLog", description: "Track sets, reps and progressive overload", appleWebApp: { capable: true, title: "LiftLog" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#2a78d6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
