import type { PlaylistTrack } from "../types/playlist";

type OverviewPanelProps = {
  tracks: PlaylistTrack[];
};

function formatTotalDuration(tracks: PlaylistTrack[]) {
  const totalMs = tracks.reduce((sum, track) => sum + (track.duration_ms ?? 0), 0);
  const totalSeconds = Math.floor(totalMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return `${seconds}s`;
  }

  return `${minutes}m ${seconds}s`;
}

function getTopArtists(tracks: PlaylistTrack[]) {
  const counts = new Map<string, number>();

  for (const track of tracks) {
    const artist = track.artist_name?.trim();
    if (!artist) continue;
    counts.set(artist, (counts.get(artist) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([artist]) => artist);
}

function getDecadeBreakdown(tracks: PlaylistTrack[]) {
  const counts = new Map<string, number>();

  for (const track of tracks) {
    const raw = track.release_date;
    if (!raw || raw.length < 4) continue;

    const year = Number(raw.slice(0, 4));
    if (Number.isNaN(year)) continue;

    const decade = `${Math.floor(year / 10) * 10}s`;
    counts.set(decade, (counts.get(decade) ?? 0) + 1);
  }

  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export default function OverviewPanel({ tracks }: OverviewPanelProps) {
  const totalTracks = tracks.length;
  const totalDuration = formatTotalDuration(tracks);
  const topArtists = getTopArtists(tracks);
  const decadeBreakdown = getDecadeBreakdown(tracks);

  return (
    <section className="rounded-[24px] bg-gradient-to-r from-[#c8b7ff] via-[#d8d0ff] to-[#bccdff] p-5 shadow-[0_10px_30px_rgba(88,76,160,0.10)]">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-slate-900">Playlist Overview</h2>
        <p className="mt-1 text-sm text-slate-700">
          Quick aggregates to understand the current playlist.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-white/85 p-4">
          <p className="text-sm text-slate-500">Total Tracks</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totalTracks}</p>
        </div>

        <div className="rounded-2xl bg-white/85 p-4">
          <p className="text-sm text-slate-500">Total Duration</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{totalDuration}</p>
        </div>

        <div className="rounded-2xl bg-white/85 p-4">
          <p className="text-sm text-slate-500">Top Artists</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {topArtists.length > 0 ? topArtists.join(", ") : "—"}
          </p>
        </div>

        <div className="rounded-2xl bg-white/85 p-4">
          <p className="text-sm text-slate-500">Decades</p>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {decadeBreakdown.length > 0
              ? decadeBreakdown
                  .slice(0, 3)
                  .map(([decade]) => decade)
                  .join(" · ")
              : "—"}
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-white/70 p-4">
        <p className="mb-2 text-sm font-medium text-slate-700">Decade Breakdown</p>

        {decadeBreakdown.length === 0 ? (
          <p className="text-sm text-slate-500">No release year data yet.</p>
        ) : (
          <div className="space-y-2">
            {decadeBreakdown.map(([decade, count]) => {
              const percentage = totalTracks > 0 ? Math.round((count / totalTracks) * 100) : 0;

              return (
                <div key={decade}>
                  <div className="mb-1 flex items-center justify-between text-sm text-slate-700">
                    <span>{decade}</span>
                    <span>{count} track{count > 1 ? "s" : ""}</span>
                  </div>

                  <div className="h-2 rounded-full bg-white/80">
                    <div
                      className="h-2 rounded-full bg-[#6c5ce7]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}