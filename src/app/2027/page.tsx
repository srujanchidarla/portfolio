import type { Metadata } from "next";
import VisionBoard from "@/components/vision/VisionBoard";
import VisionStory from "@/components/vision/VisionStory";
import { SITE } from "@/lib/site";
import "./vision.css";

const description =
  "Srujan Chidarla's 2027 vision board: day one as a full-time software engineer, mcp-scope's first outside contributor, AlgoChronicle at 10,000 learners, turning badminton bronze into gold, more summits, calisthenics, eating well and exploring the USA.";

export const metadata: Metadata = {
  title: `2027 Vision Board | ${SITE.name}`,
  alternates: { canonical: "/2027" },
  description,
  openGraph: {
    title: `2027: Ship it. Then ship the next one. | ${SITE.name}`,
    description,
    type: "website",
    url: `${SITE.website}/2027`,
  },
};

export default function VisionBoardPage() {
  return (
    <main id="main-content" className="vb-page" tabIndex={-1}>
      <section id="board" className="vb-hero" aria-label="2027 vision board">
        <VisionBoard />
      </section>
      <VisionStory />
    </main>
  );
}
