import type { Metadata } from "next";
import Link from "next/link";
import BucketList from "@/components/bucket/BucketList";
import Farmhouse from "@/components/bucket/Farmhouse";
import { SITE } from "@/lib/site";
import "./bucket.css";

const description =
  "Srujan Chidarla's bucket list: adventures like skydiving, the Zambezi and Everest, places from the Faroe Islands to Salar de Uyuni, skills to master, and a 3D plan of a self-sufficient dream farmhouse.";

export const metadata: Metadata = {
  title: `Bucket list | ${SITE.name}`,
  alternates: { canonical: "/bucket-list" },
  description,
  openGraph: {
    title: `Bucket list | ${SITE.name}`,
    description,
    type: "website",
    url: `${SITE.website}/bucket-list`,
  },
};

export default function BucketListPage() {
  return (
    <div className="bl-page">
      <BucketList>
        <Farmhouse />
      </BucketList>
      <footer className="bl-footer">
        <div className="bl-wrap">
          <p>One life. Long list. Start ticking.</p>
          <nav aria-label="More from Srujan">
            <Link href="/2027">2027 vision board</Link>
            <Link href="/">Portfolio</Link>
            <a href={SITE.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          </nav>
          <small>Place photos from Wikimedia Commons; credits on each photo.</small>
        </div>
      </footer>
    </div>
  );
}
