"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ArticleForm, { ArticleData } from "../../../component/ArticleForm";
import Navbar from "../../../component/Navbar";

export default function CreateArticlePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (
    data: ArticleData,
    files?: { gambar_1?: File; gambar_2?: File }
  ) => {
    setIsLoading(true);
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

      const res = await fetch("/api/articles/create", {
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
        alert("Artikel berhasil dibuat!");
        router.push("/Author");
      } else {
        alert(result.message || "Gagal membuat artikel");
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert(`Gagal membuat artikel: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <ArticleForm
        buttonLabel="Buat Artikel"
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </>
  );
}

