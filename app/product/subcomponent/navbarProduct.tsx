"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function Navbar() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const [user, setUser] = useState<any | null>(null);

  const [categories, setCategories] = useState<string[]>(["All"]);
  const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

  useEffect(() => {
    // fetch categories from backend
    fetch(`${API_BASE}/api/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.data) {
          const names = data.data.map((c: any) => c.name);
          setCategories(["All", ...names]);
        }
      })
      .catch((err) => {
        console.error("Failed to load categories:", err);
      });
    // fetch session info using relative URL so proxy rewrite applies
    fetch(`/api/session`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => { if (d && d.data) setUser(d.data); })
      .catch(() => {});
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newSearch = e.target.value.trim();
    const currentCategory = searchParams.get("category");

    const matchedCategory = categories.find(
      (cat) => cat.toLowerCase() === newSearch.toLowerCase()
    );

    if (matchedCategory && matchedCategory !== "All") {
      router.push(`/product?category=${encodeURIComponent(matchedCategory)}`);
    } else {
      const newUrl = currentCategory
        ? `/product?category=${currentCategory}&search=${encodeURIComponent(newSearch)}`
        : `/product?search=${encodeURIComponent(newSearch)}`;
      router.push(newUrl);
    }
  };

  const handleCategorySelect = (category: string) => {
    setIsDropdownOpen(false);
    if (category === "All") {
      router.push("/product");
    } else {
      router.push(`/product?category=${encodeURIComponent(category)}`);
    }
  };

  return (
    <nav className="fixed w-full flex items-center justify-between px-16 py-5 bg-[#0b1623] text-white font-sans z-50">
      {/* Logo */}
      <div className="flex flex-col leading-tight cursor-pointer" onClick={() => router.push("/")}>
        <span className="font-extrabold text-xl">Kang</span>
        <span className="font-extrabold text-xl">Review</span>
      </div>

      {/* Menu Tengah */}
      <div className="flex items-center gap-10 font-semibold text-base">
        {/* Search Bar */}
        <div className="flex items-center border border-white rounded-lg px-3 py-2 w-[300px] gap-2">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search products..."
            defaultValue={searchParams.get("search") || ""}
            onChange={handleSearchChange}
            className="bg-transparent outline-none text-white placeholder-gray-400 w-full"
          />
        </div>

        <Link href="/" className="hover:text-gray-400 transition-colors">
          Home
        </Link>

        {/* Dropdown Category */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="hover:text-gray-400 transition-colors"
          >
            By Category
          </button>
          {isDropdownOpen && (
            <div className="absolute top-full left-0 mt-2 bg-[#0b1623] border border-gray-600 rounded-md shadow-lg z-50">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategorySelect(category)}
                  className="block text-left w-full px-4 py-2 hover:bg-gray-700 transition-colors"
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>
        <Link href="/Author" className="hover:text-gray-500">
          Editor REview
        </Link>
      </div>

      {/* Login area */}
      <div className="flex items-center pr-5">
        {!user ? (
          <Link
            href="/login"
            className="bg-white text-black px-10 py-1 rounded-full hover:bg-black hover:text-white transition-colors duration-300"
          >
            Login
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-[#1b1b1b] flex items-center justify-center text-white text-sm font-bold">
              {user.username.substring(0, 2).toUpperCase()}
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${user.permission === 'penulis' ? 'bg-blue-500 text-white' : user.permission === 'user' ? 'bg-gray-500 text-white' : 'bg-red-500 text-white'}`}>
              {(user.permission || 'user').toUpperCase()}
            </div>
            <button onClick={async () => { await fetch(`/api/logout`, { method: 'POST', credentials: 'include' }); setUser(null); router.push('/'); }} className="bg-white text-black px-4 py-1 rounded-full text-sm font-semibold hover:bg-gray-200 transition-colors duration-300">Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
}

