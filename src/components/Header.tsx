type HeaderProps = {
  playlistName?: string;
};

export default function Header({ playlistName = "My Smart Playlist" }: HeaderProps) {
  return (
    <header className="mb-6 rounded-[28px] border border-white/60 bg-gradient-to-r from-[#c8b7ff] via-[#d8d0ff] to-[#bccdff] px-8 py-6 shadow-[0_10px_30px_rgba(88,76,160,0.12)]">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6c5ce7] text-2xl text-white shadow-md">
            🎵
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Smart Playlist Builder
            </h1>
            <p className="mt-1 text-sm text-slate-700">
              Search, enrich, and discover your next track.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-white/70 px-5 py-3 text-sm font-medium text-slate-700">
          {playlistName}
        </div>
      </div>
    </header>
  );
}