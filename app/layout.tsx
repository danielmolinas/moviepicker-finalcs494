import type { Metadata } from "next";
import Providers from "./providers";
import { Courier_Prime, DM_Sans } from "next/font/google";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

const courierPrime = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-courier-prime",
});

export const metadata: Metadata = {
  title: "scriptd.",
  description: "Search movie dialogue, browse matching quotes, and reveal the films behind them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={[dmSans.variable, courierPrime.variable].join(" ")}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
