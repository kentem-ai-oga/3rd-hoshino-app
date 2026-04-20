import type { Metadata } from "next";
import { Shippori_Mincho_B1, Zen_Kaku_Gothic_New } from "next/font/google";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PaperVeil from "@/components/paper-veil";
import NavigationProgress from "@/components/navigation-progress";
import { SITE_META } from "@/constants/copy";
import "./globals.css";

const fontDisplay = Shippori_Mincho_B1({
  variable: "--font-shippori",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  preload: true,
});

const fontBody = Zen_Kaku_Gothic_New({
  variable: "--font-zen-kaku",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: SITE_META.title,
  description: SITE_META.description,
};

type Props = Readonly<{
  children: React.ReactNode;
}>;

const RootLayout = ({ children }: Props) => {
  return (
    <html
      lang="ja"
      className={`${fontDisplay.variable} ${fontBody.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        <PaperVeil />
        <NavigationProgress />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
};

export default RootLayout;
