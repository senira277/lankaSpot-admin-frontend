import type { Metadata } from "next";
import { StoreProvider } from "@/components/StoreProvider";
import { AuthBootstrap } from "@/components/AuthBootstrap";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/plus-jakarta-sans/800.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "LankaSpot Admin", template: "%s | LankaSpot Admin" },
  description: "Secure LankaSpot administration workspace.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <AuthBootstrap />
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
