import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WritingIndex from "@/components/writing/WritingIndex";
import { ContactProvider } from "@/components/ContactProvider";
import { SITE } from "@/lib/site";
import "./writing.css";

export const metadata: Metadata = {
  title: `Writing | ${SITE.name}`,
  alternates: { canonical: "/writing" },
  description:
    "Interactive deep dives on APIs, networking and system design, plus shorter engineering notes from Srujan Chidarla.",
  openGraph: {
    title: `Writing | ${SITE.name}`,
    description: "Interactive deep dives on APIs, networking and system design, plus shorter engineering notes.",
    type: "website",
    url: `${SITE.website}/writing`,
  },
};

export default function WritingPage() {
  return (
    <ContactProvider>
      <Navbar />
      <main id="main-content" className="site-main wx-page" tabIndex={-1}>
        <div className="wrap">
          <WritingIndex />
        </div>
      </main>
      <Footer />
    </ContactProvider>
  );
}
