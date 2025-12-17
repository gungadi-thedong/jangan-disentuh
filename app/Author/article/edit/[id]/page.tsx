"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ArticleForm, { ArticleData } from "../../../../component/ArticleForm";
import Navbar from "../../../../component/Navbar";

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [article, setArticle] = useState<ArticleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      if (!id) return;
      try {
        const res = await fetch(`/api/articles/${id}`);
        const data = await res.json();
        if (data.success && data.data) {
          setArticle({
            id_produk: data.data.id_produk,
            rating: data.data.rating,
            judul: data.data.judul,
            paragraf_buka: data.data.paragraf_buka || "",
            paragraf_jelaskan: data.data.paragraf_jelaskan || "",
            paragraf_tutup: data.data.paragraf_tutup || "",
          });
        } else {
          alert("Artikel tidak ditemukan");
          router.push("/Author");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        alert("Gagal memuat artikel");
        router.push("/Author");
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id, router]);

  const handleSubmit = async (
    data: ArticleData,
    files?: { gambar_1?: File; gambar_2?: File }
  ) => {
    if (!id) return;

    setIsSubmitting(true);
    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append("id_produk", String(data.id_produk));
      formData.append("rating", String(data.rating));
      formData.append("judul", data.judul);
      formData.append("paragraf_buka", data.paragraf_buka);
      formData.append("paragraf_jelaskan", data.paragraf_jelaskan);
      formData.append("paragraf_tutup", data.paragraf_tutup);

      if (files?.gambar_1) {
        formData.append("gambar_1", files.gambar_1);
      }
      if (files?.gambar_2) {
        formData.append("gambar_2", files.gambar_2);
      }

      const res = await fetch(`/api/articles/${id}/update`, {
        method: "POST",
        credentials: "include",
        body: formData,
      });

      let result;
      const contentType = res.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        result = await res.json();
      } else {
        const text = await res.text();
        console.error("Non-JSON response:", text);
        alert(`Error: Server returned ${res.status}. Check console for details.`);
        return;
      }

      if (result.success) {
        alert("Artikel berhasil diperbarui!");
        router.push("/Author");
      } else {
        alert(result.message || "Gagal memperbarui artikel");
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert(`Gagal memperbarui artikel: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div style={{ textAlign: "center", marginTop: "100px", color: "white" }}>
          <p>Memuat artikel...</p>
        </div>
      </>
    );
  }

  if (!article) {
    return (
      <>
        <Navbar />
        <div style={{ textAlign: "center", marginTop: "100px", color: "white" }}>
          <p>Artikel tidak ditemukan</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <ArticleForm
        initialData={article}
        buttonLabel="Simpan Perubahan"
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
      />
    </>
  );
}

