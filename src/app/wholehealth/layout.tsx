import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import "./wholehealth.css";

// Linked from the member newsletter only. Not for search engines: the samples carry the
// names of pharmacies that have not asked for them to be found.
export const metadata: Metadata = {
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const display = Fraunces({ subsets: ["latin"], variable: "--font-wh", display: "swap", weight: ["600", "700"] });

export default function WholehealthLayout({ children }: { children: React.ReactNode }) {
  return <div className={display.variable}>{children}</div>;
}
