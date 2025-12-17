"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Pagination from "./Pagination";
import { useEffect, useState } from "react";

type Review = {
  id_review: number;
  judul: string;
  paragraf_buka: string;
  gambar_1: string;
  kategori?: string;
  rating?: number;
};

export default function ProductPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedCategory = searchParams.get("category") || "";
  const searchTerm = searchParams.get("search") || "";

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10; // show 10 per page

  // Base URL for backend static files (images). Prefer environment var in production.
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  // 🔹 Fetch all reviews (Laravel API)
  useEffect(() => {
    fetch(`${API_BASE}/api/reviews`)
      .then((res) => res.json())
      .then((data) => {
        setReviews(data.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to fetch reviews:", err);
        setLoading(false);
      });
  }, []);

  // 🔹 Filter by category & search
  const filteredReviews = reviews.filter((review) => {
    const categoryMatch = selectedCategory
      ? review.kategori?.toLowerCase() === selectedCategory.toLowerCase()
      : true;

    const searchMatch =
      review.judul.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.paragraf_buka.toLowerCase().includes(searchTerm.toLowerCase());

    return categoryMatch && searchMatch;
  });

  // pagination
  const totalPages = Math.max(1, Math.ceil(filteredReviews.length / PAGE_SIZE));
  const pagedReviews = filteredReviews.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // 🔹 Navigate to article
  const goToArticle = (id: number) => {
    router.push(`/article?id=${id}`);
  };

  if (loading) {
    return (
      <section className="bg-[#0b1623] text-white min-h-screen pt-40 px-20">
        <p className="text-gray-400">Loading products...</p>
      </section>
    );
  }

  return (
    <section className="bg-[#0b1623] text-white min-h-screen pt-40 pb-20 px-20 font-sans">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-2xl font-bold border-b-2 border-white inline-block pb-2">
          {selectedCategory || "Semua Produk"}
        </h1>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {pagedReviews.length > 0 ? (
          pagedReviews.map((review) => (
            <article
              key={review.id_review}
              onClick={() => goToArticle(review.id_review)}
              className="bg-gray-800 rounded-lg overflow-hidden shadow-lg cursor-pointer
                         hover:scale-105 hover:shadow-xl transition-transform duration-300"
            >
              <div className="aspect-video bg-gray-700">
                <img
                  src={
                    // If API returned a full URL or absolute path, use it; otherwise build URL to backend public/gambar
                    review.gambar_1 && (review.gambar_1.startsWith("http") || review.gambar_1.startsWith("/"))
                      ? review.gambar_1
                      : `${API_BASE}/gambar/${review.gambar_1}`
                  }
                  alt={review.judul}
                  className="w-full h-full object-cover"
                  onError={(e) => (e.currentTarget.src = "/Kang Riview.png")}
                />
              </div>

              <div className="p-6">
                {/* Read-only stars (determined by DB rating) - non-interactive */}
                <div className="flex items-center mb-3 pointer-events-none" aria-hidden>
                  {(() => {
                    const rating = Number((review as any).rating || 0);
                    return [1, 2, 3, 4, 5].map((i) => (
                      <span
                        key={i}
                        className={`text-xl mr-1 ${i <= rating ? "text-yellow-400" : "text-gray-500"}`}
                      >
                        ★
                      </span>
                    ));
                  })()}
                </div>

                <h3 className="text-xl font-bold mb-2">{review.judul}</h3>
                <p className="text-gray-400 text-sm">
                  {review.paragraf_buka.slice(0, 120)}...
                </p>
              </div>
            </article>
          ))
        ) : (
          <p className="text-gray-400 col-span-full text-center">
            Produk tidak ditemukan.
          </p>
        )}
      </div>
      {/* Pagination controls */}
      <div className="mt-6 flex justify-center">
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={(p) => setCurrentPage(p)} />
      </div>
    </section>
  );
}
