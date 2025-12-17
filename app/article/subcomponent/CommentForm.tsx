"use client";

import { useState } from "react";

export default function CommentForm({ reviewId, onPosted }: { reviewId: number, onPosted?: () => void }) {
  const [username, setUsername] = useState<string>("cj");
  const [text, setText] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id_review: reviewId, username, komentar: text }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setText("");
        if (onPosted) onPosted();
      } else {
        console.error("Failed to post comment", data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-md p-4 mb-6">
      <h3 className="text-lg font-semibold mb-3 text-gray-800">Kolom Komentar</h3>

      <div className="flex gap-3 items-start">

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 px-3 py-2 rounded-md border text-gray-900"
          placeholder="Tulis komentar anda di sini..."
        />

        <button
          onClick={submit}
          disabled={loading}
          className="bg-yellow-400 text-black px-4 py-2 rounded-md font-semibold"
        >
          {loading ? 'Sending...' : 'Kirim'}
        </button>
      </div>
    </div>
  );
}
