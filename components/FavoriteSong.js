import Image from "next/image";

export default function FavoriteSong() {
  return (
    <div className="relative flex h-72 w-full max-w-md flex-col justify-end overflow-hidden p-6">
      <Image
        src="/cinderella-poster.png"
        alt="Cinderella by Mac Miller and Ty Dolla $ign"
        fill
        sizes="(max-width: 768px) 100vw, 448px"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />

      <div className="relative">
        <p className="font-display text-2xl text-white">Cinderella</p>
        <p className="mb-4 text-sm text-white/70">Mac Miller, Ty Dolla $ign</p>
        <a
          href="https://open.spotify.com/search/Cinderella%20Mac%20Miller%20Ty%20Dolla%20Sign"
          target="_blank"
          rel="noopener noreferrer"
          className="w-fit inline-block bg-white px-5 py-3 font-semibold text-black hover:bg-white/85"
        >
          Listen on Spotify
        </a>
      </div>
    </div>
  );
}
