"use client";

import { useState, useEffect } from "react";

export interface ArticleData {
  id_produk?: number;
  rating: number;
  judul: string;
  paragraf_buka: string;
  paragraf_jelaskan: string;
  paragraf_tutup: string;
  gambar_1?: File | null;
  gambar_2?: File | null;
}

interface Product {
  id_produk: number;
  nama_produk: string;
}

interface Props {
  initialData?: Partial<ArticleData>;
  buttonLabel: string;
  onSubmit: (data: ArticleData, files?: { gambar_1?: File; gambar_2?: File }) => Promise<void>;
  isLoading?: boolean;
}

export default function ArticleForm({
  initialData = {},
  buttonLabel,
  onSubmit,
  isLoading = false,
}: Props) {
  const [idProduk, setIdProduk] = useState<number | null>(initialData.id_produk || null);
  const [rating, setRating] = useState<number>(initialData.rating || 1);
  const [judul, setJudul] = useState<string>(initialData.judul || "");
  const [paragrafBuka, setParagrafBuka] = useState<string>(initialData.paragraf_buka || "");
  const [paragrafJelaskan, setParagrafJelaskan] = useState<string>(initialData.paragraf_jelaskan || "");
  const [paragrafTutup, setParagrafTutup] = useState<string>(initialData.paragraf_tutup || "");
  const [gambar1File, setGambar1File] = useState<File | null>(null);
  const [gambar2File, setGambar2File] = useState<File | null>(null);
  const [gambar1Preview, setGambar1Preview] = useState<string>("");
  const [gambar2Preview, setGambar2Preview] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products-list');
        const data = await res.json();
        if (data.success && data.data && Array.isArray(data.data)) {
          setProducts(data.data);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isFirst: boolean) => {
    const file = e.target.files?.[0];
    if (file) {
      if (isFirst) {
        setGambar1File(file);
        setGambar1Preview(URL.createObjectURL(file));
      } else {
        setGambar2File(file);
        setGambar2Preview(URL.createObjectURL(file));
      }
    }
  };

  const handleSubmit = async () => {
    if (!idProduk || !judul || !rating) {
      alert('Produk, judul, dan rating harus diisi');
      return;
    }

    await onSubmit(
      {
        id_produk: idProduk,
        rating,
        judul,
        paragraf_buka: paragrafBuka,
        paragraf_jelaskan: paragrafJelaskan,
        paragraf_tutup: paragrafTutup,
      },
      {
        gambar_1: gambar1File || undefined,
        gambar_2: gambar2File || undefined,
      }
    );
  };

  return (
    <div className="wrapper">
      <h1>Kelola Artikel</h1>

      <label>Produk *</label>
      <select
        value={idProduk || ""}
        onChange={(e) => setIdProduk(Number(e.target.value) || null)}
        disabled={loadingProducts || isLoading}
        style={{ width: "100%" }}
      >
        <option value="">-- Pilih Produk --</option>
        {products.map((p) => (
          <option key={p.id_produk} value={p.id_produk}>
            {p.nama_produk}
          </option>
        ))}
      </select>

      <label>Rating *</label>
      <div className="rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`star ${i <= rating ? "active" : ""}`}
            onClick={() => setRating(i)}
            style={{ cursor: isLoading ? "not-allowed" : "pointer" }}
          >
            ★
          </span>
        ))}
      </div>

      <label>Judul *</label>
      <textarea
        value={judul}
        onChange={(e) => setJudul(e.target.value)}
        placeholder="Masukkan judul artikel"
        disabled={isLoading}
        style={{ minHeight: "80px" }}
      />

      <label>Paragraf Pembuka</label>
      <textarea
        value={paragrafBuka}
        onChange={(e) => setParagrafBuka(e.target.value)}
        placeholder="Masukkan paragraf pembuka"
        disabled={isLoading}
        style={{ minHeight: "100px" }}
      />

      <label>Gambar 1 (Opsional)</label>
      {gambar1Preview && (
        <img
          src={gambar1Preview}
          alt="Preview gambar 1"
          style={{ maxWidth: "200px", marginBottom: "10px", borderRadius: "6px" }}
        />
      )}
      <input
        type="file"
        accept="image/*"
        onChange={(e) => handleFileChange(e, true)}
        disabled={isLoading}
        style={{ marginBottom: "16px" }}
      />

      <label>Paragraf Penjelas</label>
      <textarea
        value={paragrafJelaskan}
        onChange={(e) => setParagrafJelaskan(e.target.value)}
        placeholder="Masukkan paragraf penjelas"
        disabled={isLoading}
        style={{ minHeight: "100px" }}
      />

      <label>Gambar 2 (Opsional)</label>
      {gambar2Preview && (
        <img
          src={gambar2Preview}
          alt="Preview gambar 2"
          style={{ maxWidth: "200px", marginBottom: "10px", borderRadius: "6px" }}
        />
      )}
      <input
        type="file"
        accept="image/*"
        onChange={(e) => handleFileChange(e, false)}
        disabled={isLoading}
        style={{ marginBottom: "16px" }}
      />

      <label>Paragraf Penutup</label>
      <textarea
        value={paragrafTutup}
        onChange={(e) => setParagrafTutup(e.target.value)}
        placeholder="Masukkan paragraf penutup"
        disabled={isLoading}
        style={{ minHeight: "100px" }}
      />

      <button
        onClick={handleSubmit}
        disabled={isLoading}
        style={{ opacity: isLoading ? 0.6 : 1, cursor: isLoading ? "not-allowed" : "pointer" }}
      >
        {isLoading ? "Mengirim..." : buttonLabel}
      </button>

      <style jsx>{`
        .wrapper {
          max-width: 600px;
          margin: auto;
          padding: 32px 16px;
          background: #0b1623;
          min-height: 100vh;
          color: white;
        }
        h1 {
          text-align: center;
          margin-bottom: 24px;
          color: white;
        }
        label {
          display: block;
          margin: 16px 0 6px;
          font-size: 14px;
          color: #e5e7eb;
        }
        input[type="file"],
        input,
        textarea,
        select {
          width: 100%;
          background: #111827;
          color: #e5e7eb;
          border: 1px solid #24303a;
          padding: 10px;
          border-radius: 6px;
          font-family: inherit;
          font-size: 14px;
          box-sizing: border-box;
        }
        textarea {
          min-height: 120px;
          resize: vertical;
        }
        .rating {
          margin-bottom: 10px;
          display: flex;
          gap: 4px;
        }
        .star {
          font-size: 28px;
          cursor: pointer;
          color: #555;
          transition: color 0.2s;
        }
        .star:hover {
          color: #ffd700;
        }
        .active {
          color: #ffd700;
        }
        button {
          margin-top: 24px;
          padding: 10px 20px;
          background: #1e40af;
          color: #ffffff;
          border: none;
          cursor: pointer;
          border-radius: 6px;
          font-weight: 600;
          transition: background 0.2s;
          width: 100%;
        }
        button:hover {
          background: #1e3a8a;
        }
        button:disabled {
          background: #4b5563;
        }
      `}</style>
    </div>
  );
}
