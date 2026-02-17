"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import GifPicker from "./GifPicker";

type Comment = {
  id: string;
  author_name: string;
  content: string;
  content_type: string;
  created_at: string;
};

export default function CommentThread({
  eventId,
  initialComments,
}: {
  eventId: string;
  initialComments: Comment[];
}) {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel("comments")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "comments",
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          setComments((prev) => [...prev, payload.new as Comment]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [eventId, supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !content.trim()) return;
    setLoading(true);

    await supabase.from("comments").insert({
      event_id: eventId,
      author_name: name,
      content,
      content_type: "text",
    });

    setContent("");
    setLoading(false);
  }

  async function handleGifSelect(gifUrl: string) {
    if (!name.trim()) return;
    setShowGifPicker(false);

    await supabase.from("comments").insert({
      event_id: eventId,
      author_name: name,
      content: gifUrl,
      content_type: "gif",
    });
  }

  function timeAgo(date: string) {
    const seconds = Math.floor(
      (Date.now() - new Date(date).getTime()) / 1000
    );
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }

  return (
    <div>
      <div className="space-y-4 mb-4 max-h-96 overflow-y-auto">
        {comments.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">
            No comments yet. Be the first!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 text-sm font-semibold shrink-0">
                {comment.author_name[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-sm text-gray-900">
                    {comment.author_name}
                  </span>
                  <span className="text-xs text-gray-400">
                    {timeAgo(comment.created_at)}
                  </span>
                </div>
                {comment.content_type === "gif" ? (
                  <img
                    src={comment.content}
                    alt="GIF"
                    className="mt-1 rounded-lg max-w-[200px]"
                  />
                ) : (
                  <p className="text-sm text-gray-700 mt-0.5">
                    {comment.content}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
          required
        />
        <div className="flex gap-2">
          <input
            type="text"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900"
          />
          <button
            type="button"
            onClick={() => setShowGifPicker(!showGifPicker)}
            className="px-3 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200 transition"
            title="Add GIF"
          >
            GIF
          </button>
          <button
            type="submit"
            disabled={loading || !content.trim()}
            className="px-4 py-2 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
          >
            Post
          </button>
        </div>
      </form>

      {showGifPicker && (
        <div className="mt-3">
          <GifPicker onSelect={handleGifSelect} />
        </div>
      )}
    </div>
  );
}
