import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { MotionProvider } from "@/app/components/animations";
import { SignInProvider } from "@/app/components/account/SignIn";

export const metadata: Metadata = {
  title: "OZTTRO — Premium Global Spice Exports",
  description:
    "OZTTRO delivers world-class spices sourced from the finest farms, exported with precision to over 40 countries. Premium Cardamom, Black Pepper, Cinnamon and more.",
  icons: {
    icon: "/favicon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-body min-h-screen font-sans">
        <MotionProvider>
          <SignInProvider>
            <Navbar />
            <main className="overflow-x-clip">{children}</main>
            <Footer />
          </SignInProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
