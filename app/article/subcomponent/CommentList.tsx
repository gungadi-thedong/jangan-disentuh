"use client";

import { useEffect, useState } from "react";

type Comment = {
  id_komentar: number;
  id_review: number;
  id_user: number;
  username: string;
  komentar: string;
  permission?: string | null;
};

export default function CommentList({ reviewId, refreshKey }: { reviewId: number, refreshKey?: number }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!reviewId) return;
    setLoading(true);
    fetch(`http://127.0.0.1:8000/api/comments?review_id=${reviewId}`)
      .then((res) => res.json())
      .then((data) => {
       const fetchedComments = data.data || [];
        setComments([...fetchedComments].reverse());
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [reviewId, refreshKey]);

  if (loading) return <p className="text-gray-400">Loading comments...</p>;
  if (!comments.length) return <p className="text-gray-400">No comments yet.</p>;

  const badgeColor = (permission?: string | null) => {
    switch ((permission || '').toLowerCase()) {
      case 'admin':
        return 'bg-red-500';
      case 'penulis':
        return 'bg-blue-500';
      case 'user':
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  return (
    <div className="space-y-4">
      {comments.map((c) => (
        <div key={c.id_komentar} className="bg-gray-100 p-4 rounded-md shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="font-semibold text-gray-800">{c.username}</div>
            <div className={`text-xs px-2 py-1 rounded-md text-white ${badgeColor((c as any).permission)}`}>{((c as any).permission || 'user').toUpperCase()}</div>
          </div>
          <div className="text-gray-900 text-sm">{c.komentar}</div>
        </div>
      ))}
    </div>
  );
}
