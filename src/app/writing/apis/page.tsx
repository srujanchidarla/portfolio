import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ReadProgress from "@/components/fx/ReadProgress";
import ApiStylesArticle from "@/components/writing/ApiStylesArticle";
import { API_GUIDE } from "@/lib/api-styles";
import { ContactProvider } from "@/components/ContactProvider";
import "./apis.css";

export const metadata: Metadata = {
  title: `${API_GUIDE.title} | Srujan Chidarla`,
  description: API_GUIDE.summary,
  alternates: { canonical: API_GUIDE.href },
  authors: [{ name: "Srujan Chidarla", url: "https://srujanchidarla.com" }],
  openGraph: {
    title: API_GUIDE.title,
    description: API_GUIDE.summary,
    type: "article",
    url: `https://srujanchidarla.com${API_GUIDE.href}`,
  },
};

export default function ApiStylesPage() {
  return (
    <ContactProvider>
      <Navbar />
      <ReadProgress />
      <main className="site-main sd-page">
        <div className="wrap ap-page__wrap">
          <ApiStylesArticle />
        </div>
      </main>
      <Footer />
    </ContactProvider>
  );
}
