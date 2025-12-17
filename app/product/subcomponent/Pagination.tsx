"use client";

interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}

export default function Pagination({ currentPage, totalPages, onPageChange }: Props) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        className="px-3 py-1 bg-gray-700 text-white rounded-md"
      >
        &lt;&lt;
      </button>

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`px-3 py-1 rounded-md ${p === currentPage ? 'bg-yellow-400 text-black' : 'bg-gray-800 text-white'}`}
        >
          {p}
        </button>
      ))}

      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        className="px-3 py-1 bg-gray-700 text-white rounded-md"
      >
        &gt;&gt;
      </button>
    </div>
  );
}
