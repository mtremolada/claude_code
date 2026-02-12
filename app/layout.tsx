import type { Metadata } from "next";
import { SolanaProvider } from "@/components/providers/SolanaProvider";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import "./globals.css";

export const metadata: Metadata = {
  title: "DEGEN CRASH — Solana Crash Game",
  description:
    "The ultimate crash game on Solana. Connect your wallet, place bets with $DEGEN tokens, and cash out before the crash!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-crash-bg text-white">
        <SolanaProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </SolanaProvider>
      </body>
    </html>
  );
}
