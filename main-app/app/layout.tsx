import { ReactNode } from "react";
import "./globals.css";
import "@video/monochrome/styles.css";
import Providers from "@/lib/providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
