import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import {
  EB_Garamond,
  Geist_Mono,
  Inter,
  Libre_Baskerville,
  Merriweather,
  Raleway,
  Source_Serif_4,
  Spectral,
} from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const raleway = Raleway({
  subsets: ["latin"],
  variable: "--font-raleway",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Landing wordmarks — approximations of each school’s typographic character */
const fontSchoolRotman = Source_Serif_4({
  variable: "--font-school-rotman",
  subsets: ["latin"],
  display: "swap",
});
const fontSchoolIvey = Libre_Baskerville({
  variable: "--font-school-ivey",
  weight: "700",
  subsets: ["latin"],
  display: "swap",
});
const fontSchoolQueens = EB_Garamond({
  variable: "--font-school-queens",
  weight: ["600", "700"],
  subsets: ["latin"],
  display: "swap",
});
const fontSchoolMcGill = Merriweather({
  variable: "--font-school-mcgill",
  weight: "700",
  subsets: ["latin"],
  display: "swap",
});
const fontSchoolWharton = Spectral({
  variable: "--font-school-wharton",
  weight: "700",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PE Outreach",
  description:
    "Cold outreach tracking for PE networking — Rotman / Toronto · Summer 2027.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${raleway.variable} ${inter.variable} ${geistMono.variable} ${fontSchoolRotman.variable} ${fontSchoolIvey.variable} ${fontSchoolQueens.variable} ${fontSchoolMcGill.variable} ${fontSchoolWharton.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <ClerkProvider>
          <Providers>{children}</Providers>
        </ClerkProvider>
      </body>
    </html>
  );
}
