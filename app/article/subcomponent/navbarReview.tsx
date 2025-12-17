"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const [user, setUser] = useState<any | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Fetch session info using relative URL so proxy rewrite applies
    fetch(`/api/session`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => { if (d && d.data) setUser(d.data); })
      .catch(() => {});
  }, []);

  return (
    <nav className=" fixed w-full flex justify-between items-center px-50 pt-7 pb-5 bg-[#0b1623] text-white">
      
      {/* Logo */}
      <div>
       <Image 
        src="/Kang Riview.png"
        alt="logo"
        width={80}
        height={40}/>
      </div>

      {/* Menu */}
      <div className=" w-full justify-center flex gap-15 font-bold text-base">
        <Link href="/" className="hover:text-gray-500">
          Home
        </Link>
        <Link href="/product" className="hover:text-gray-500">
          Product
        </Link>
        <Link href="/Author" className="hover:text-gray-500">
          Editor REview
        </Link>
        <Link href="/AboutSection" className="hover:text-gray-500">
          About
        </Link>
      </div>

      {/* Tombol login */}
       <div className="flex justify-center pr-5">
        {!user ? (
          <Link href="/login" className="bg-white text-black px-10 py-1 rounded-full hover:bg-black hover:text-white transition-colors duration-300">Login</Link>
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
