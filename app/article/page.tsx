"use client";

import Navbar from "./subcomponent/navbarReview";
import ProductTitle from "./subcomponent/ProductArticle";
import ReviewSection from "./subcomponent/ReviewSection";
// import SpecTable from "./subcomponent/SpecSection";
import AboutSection from "../component/AboutSection";
import Footer from "../component/Footer";
import { useSearchParams } from "next/navigation";
import CommentList from "./subcomponent/CommentList";
import CommentForm from "./subcomponent/CommentForm";
import { useState } from "react";

export default function ProductArticle() {
  const searchParams = useSearchParams();

  // ambil data dari query URL
  const category = searchParams.get("category") || "Laptop";
  const id = searchParams.get("id") || "Produk Tanpa Nama";
  // parse numeric id for components that expect a number (CommentList, CommentForm)
  const parsedId = id ? parseInt(id as string, 10) : NaN;
  const isValidId = !isNaN(parsedId) && parsedId > 0;
  const [refreshKey, setRefreshKey] = useState<number>(0);

  return (
    <main>
      <Navbar />
      {id && <ProductTitle reviewId={id} />}

      {/* increase spacing after review section so comments sit a bit further down */}
      <div className="mb-16">
        <ReviewSection />
      </div>

      {/* Comments area: CommentList and CommentForm centered, ~70% width and close together */}
      {isValidId && (
        <div className="flex flex-col items-center gap-4 mt-6">
          <div className="w-[70%]">
            <CommentForm reviewId={parsedId} onPosted={() => setRefreshKey((k) => k + 1)} />
          </div>

          <div className="w-[70%]">
            <CommentList reviewId={parsedId} refreshKey={refreshKey} />
          </div>
        </div>
      )}
      <AboutSection />
      <Footer />
    </main>
  );
}
