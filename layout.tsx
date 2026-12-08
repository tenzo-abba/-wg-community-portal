import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WORST GENERATION | Community Portal",
  description: "The official Worst Generation community portal.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
