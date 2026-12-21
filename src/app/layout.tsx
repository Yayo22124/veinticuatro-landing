import type { Metadata } from "next";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { I18nProvider } from "@/components/I18nProvider";
import { ThemeRegistry } from "@/components/ThemeRegistry";
import { esMessages } from "@/i18n/messages/es";
import { getRequestLocale } from "@/i18n/server";
import { SITE_URL } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: esMessages["app.title"],
  description: esMessages["app.description"],
  robots: {
    index: false,
    follow: false,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const locale = await getRequestLocale();

  return (
    <html lang={locale} className={inter.variable} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript attribute="class" defaultMode="system" />
        <ThemeRegistry>
          <I18nProvider initialLocale={locale}>{children}</I18nProvider>
        </ThemeRegistry>
      </body>
    </html>
  );
}
