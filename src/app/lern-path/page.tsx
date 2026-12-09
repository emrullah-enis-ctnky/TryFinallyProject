const YOUTUBE_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

export default function SakinBasmaPage() {
  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4">
      <a
        href={YOUTUBE_URL}
        className="w-56 h-56 sm:w-64 sm:h-64 rounded-full bg-red-600 hover:bg-red-700 border-b-8 border-red-800 active:border-b-2 active:translate-y-1 text-white font-extrabold text-2xl sm:text-3xl tracking-wide uppercase flex items-center justify-center text-center shadow-lg shadow-red-600/25 transition-all select-none cursor-pointer"
      >
        Sakın Basma
      </a>
    </main>
  );
}
