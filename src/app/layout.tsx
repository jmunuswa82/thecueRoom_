
import type { Metadata } from "next";
import "./globals.css";
import { Inter, Source_Code_Pro } from "next/font/google";
import { cn } from "@/lib/utils";
import Providers from "./components/providers";
import Logo from "@/components/logo";
import { FirebaseClientProvider } from "@/firebase";
import AuthModalContainer from "@/components/auth-modal";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: "variable",
});

const scp = Source_Code_Pro({
  subsets: ["latin"],
  variable: "--font-source-code-pro",
  display: "swap",
});


export const metadata: Metadata = {
  title: "thecueRoom",
  description: "Creative tools for the modern artist.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn(inter.variable, scp.variable, "dark")}>
      <body>
        <FirebaseClientProvider>
          <Providers>
            {children}
            <AuthModalContainer />
            <div id="modal-root"></div>
          </Providers>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
