import type { Metadata } from "next";
import { IBM_Plex_Sans_Thai, Inter } from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans-thai",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Personal Finance Management",
    template: "%s | Personal Finance Management",
  },
  description:
    "ระบบบริหารจัดการการเงินส่วนบุคคล ติดตามรายรับ-รายจ่าย กระเป๋าเงิน งบประมาณ และเป้าหมายการออม",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", ibmPlexSansThai.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full bg-background font-sans text-foreground flex flex-col">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
