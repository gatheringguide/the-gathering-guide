"use client";

import { useState } from "react";

type GifResult = {
  id: string;
  url: string;
  preview: string;
};

export default function GifPicker({
  onSelect,
}: {
  onSelect: (url: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GifResult[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSearch(q: string) {
    setQuery(q);
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);

    try {
      const res = await fetch(
        `/api/giphy/search?q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      setResults(data.results || []);
    } catch {
      setResults([]);
    }
    setLoading(false);
  }

  return (
    <div className="border border-gray-200 rounded-lg p-3 bg-white">
      <input
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search GIFs..."
        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm mb-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
      />
      {loading && (
        <p className="text-xs text-gray-400 text-center py-2">Searching...</p>
      )}
      <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto">
        {results.map((gif) => (
          <button
            key={gif.id}
            type="button"
            onClick={() => onSelect(gif.url)}
            className="rounded-lg overflow-hidden hover:ring-2 hover:ring-purple-500 transition"
          >
            <img
              src={gif.preview}
              alt="GIF"
              className="w-full h-20 object-cover"
            />
          </button>
        ))}
      </div>
      {results.length > 0 && (
        <p className="text-[10px] text-gray-300 text-center mt-2">
          Powered by GIPHY
        </p>
      )}
    </div>
  );
}
