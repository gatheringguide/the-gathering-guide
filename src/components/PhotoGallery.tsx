"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

type Photo = {
  id: string;
  storage_path: string;
  uploaded_by_name: string;
  caption: string | null;
  created_at: string;
};

export default function PhotoGallery({
  eventId,
  initialPhotos,
}: {
  eventId: string;
  initialPhotos: Photo[];
}) {
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos);
  const [name, setName] = useState("");
  const [uploading, setUploading] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel("photos")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "photos",
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          setPhotos((prev) => [payload.new as Photo, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId, supabase]);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || !name.trim()) return;
    setUploading(true);

    for (const file of Array.from(files)) {
      const ext = file.name.split(".").pop();
      const path = `${eventId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("event-photos")
        .upload(path, file);

      if (!uploadError) {
        await supabase.from("photos").insert({
          event_id: eventId,
          storage_path: path,
          uploaded_by_name: name,
        });
      }
    }

    setUploading(false);
    e.target.value = "";
  }

  function getPhotoUrl(path: string) {
    return supabase.storage.from("event-photos").getPublicUrl(path).data
      .publicUrl;
  }

  return (
    <div>
      {photos.length > 0 && (
        <div className="grid grid-cols-3 gap-2 mb-4">
          {photos.map((photo) => (
            <button
              key={photo.id}
              onClick={() => setLightboxPhoto(getPhotoUrl(photo.storage_path))}
              className="aspect-square rounded-lg overflow-hidden hover:opacity-90 transition"
            >
              <img
                src={getPhotoUrl(photo.storage_path)}
                alt={photo.caption || "Event photo"}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <div className="space-y-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
        />
        <label className="block">
          <span className="inline-block px-4 py-2 bg-purple-600 text-white text-sm rounded-lg cursor-pointer hover:bg-purple-700 transition">
            {uploading ? "Uploading..." : "Upload Photos"}
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            disabled={uploading || !name.trim()}
            className="hidden"
          />
        </label>
        {!name.trim() && (
          <p className="text-xs text-gray-400">Enter your name first</p>
        )}
      </div>

      {/* Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <img
            src={lightboxPhoto}
            alt="Full size"
            className="max-w-full max-h-full rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={() => setLightboxPhoto(null)}
            className="absolute top-4 right-4 text-white text-3xl hover:opacity-70"
          >
            &times;
          </button>
        </div>
      )}
    </div>
  );
}
