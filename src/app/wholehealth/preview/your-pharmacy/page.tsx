import type { Metadata } from "next";
import TypedSample from "@/components/wholehealth/TypedSample";

export const metadata: Metadata = {
  title: { absolute: "Your Pharmacy: Sample Website | Canadian Web Designs" },
  description: "Type your pharmacy's details and see a sample website. $0 upfront, $75 a month plus tax.",
  alternates: { canonical: "/wholehealth/preview/your-pharmacy" },
};

export default function Page() { return <TypedSample />; }
