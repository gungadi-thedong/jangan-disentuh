"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Article {
  id_review: number;
  judul: string;
  rating: number;
}

export default function MyArticlePage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        const res = await fetch('/api/my-articles', { credentials: 'include' });
        const data = await res.json();
        if (data.success && data.data) {
          setArticles(data.data);
        }
      } catch (err) {
        console.error('Failed to load articles:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('Yakin ingin menghapus artikel ini?')) return;

    try {
      const res = await fetch(`/api/articles/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        setArticles(articles.filter(a => a.id_review !== id));
      } else {
        alert(data.message || 'Gagal menghapus artikel');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Gagal menghapus artikel');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b1623] to-[#06081a] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* LEFT CARD */}
        <div className="bg-gray-800 rounded-2xl p-6 shadow-lg">
          <div className="w-20 h-20 rounded-full bg-gray-700 mb-4" />

          <h1 className="text-xl font-bold mb-2 text-white">Editor Artikel</h1>
          <p className="text-gray-300 text-sm">Kelola artikel yang telah kamu buat</p>
        </div>

        {/* RIGHT CARD */}
        <div className="bg-gray-800 rounded-2xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-lg text-white">Daftar Artikel</h2>

            <Link href="/Author/article/create">
              <button className="w-8 h-8 flex items-center justify-center rounded-md bg-gray-700 hover:bg-gray-600 text-white font-bold">
                +
              </button>
            </Link>
          </div>

          {loading ? (
            <p className="text-gray-400">Memuat artikel...</p>
          ) : articles.length === 0 ? (
            <p className="text-gray-400">Belum ada artikel. Buat artikel baru!</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {articles.map((a) => (
                <div
                  key={a.id_review}
                  className="flex justify-between items-center bg-gray-700 rounded-xl px-4 py-3 hover:bg-gray-600 transition"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-semibold truncate">{a.judul}</p>
                    <p className="text-xs text-gray-400">Rating: {a.rating}⭐</p>
                  </div>

                  <div className="flex gap-2 ml-2">
                    <Link href={`/Author/article/edit/${a.id_review}`}>
                      <button className="text-xs px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        Edit
                      </button>
                    </Link>
                    <button
                      onClick={() => handleDelete(a.id_review)}
                      className="text-xs px-3 py-1 bg-red-600 text-white rounded-md hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
