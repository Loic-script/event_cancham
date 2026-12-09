import type { Metadata, Viewport } from "next";
import { Montserrat, Open_Sans } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: { default: "La Traversée", template: "%s · La Traversée" },
  description: "Plateforme des participants de La Traversée, le gala des 10 ans de la CanCham, vendredi 19 février 2027 au CCI Ivato, Antananarivo.",
  authors: [{ name: "TwinsDev", url: "https://twinsdev.ucan-mih.com" }],
  creator: "TwinsDev",
  publisher: "CanCham Madagascar",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${openSans.variable} ${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
