import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-white">The Gathering Guide</h1>
        <div className="flex gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-white/90 hover:text-white transition"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="px-4 py-2 bg-white text-purple-600 rounded-full font-semibold hover:bg-white/90 transition"
          >
            Sign up
          </Link>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 pt-20 pb-32 text-center">
        <h2 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
          Events made
          <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 to-pink-200">
            unforgettable
          </span>
        </h2>
        <p className="text-xl text-white/80 mb-10 max-w-2xl mx-auto">
          Create beautiful themed event pages, collect RSVPs with phone numbers,
          and send text blasts to all your guests. The easiest way to host.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/signup"
            className="px-8 py-4 bg-white text-purple-600 rounded-full text-lg font-semibold hover:bg-white/90 hover:scale-105 transition-all shadow-lg"
          >
            Create your first event
          </Link>
        </div>

        <div className="mt-20 grid md:grid-cols-3 gap-8 text-left">
          {[
            {
              title: "Themed Event Pages",
              desc: "Choose from 10+ vibrant themes with animations. Your event page looks stunning on any device.",
            },
            {
              title: "Text Blasts",
              desc: "Send SMS to all your guests, or target specific groups — going, maybe, or hasn't responded yet.",
            },
            {
              title: "Comments & Photos",
              desc: "Guests can leave comments with GIFs, react with emojis, and share photos from the event.",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-white/15 backdrop-blur-sm rounded-2xl p-6 border border-white/20"
            >
              <h3 className="text-xl font-semibold text-white mb-2">
                {f.title}
              </h3>
              <p className="text-white/70">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
