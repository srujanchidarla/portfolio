import type { Metadata } from "next";
import VisionBoard from "@/components/vision/VisionBoard";
import { SITE } from "@/lib/site";
import "./vision.css";

const description =
  "Srujan Chidarla's 2027 vision board: day one as a full-time software engineer, mcp-scope's first outside contributor, AlgoChronicle at 10,000 learners, a badminton podium and a new city.";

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
      <VisionBoard />
    </main>
  );
}
