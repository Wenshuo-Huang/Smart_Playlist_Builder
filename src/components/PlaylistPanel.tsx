import { useMemo, useState } from "react";
import type { PlaylistTrack } from "../types/playlist";
import { usePlaylistMutations } from "../hooks/usePlaylistMutations";

type PlaylistPanelProps = {
  playlistId?: string;
  tracks: PlaylistTrack[];
};

type SortOption = "newest" | "oldest" | "release_date" | "artist" | "title";

function formatDuration(durationMs: number | null) {
  if (!durationMs) return "--:--";
  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function getReleaseYear(date: string | null) {
  if (!date) return "—";
  return date.slice(0, 4);
}

function getDecade(date: string | null) {
  if (!date || date.length < 4) return "Unknown";
  const year = Number(date.slice(0, 4));
  if (Number.isNaN(year)) return "Unknown";
  return `${Math.floor(year / 10) * 10}s`;
}

function getEnrichmentLabel(track: PlaylistTrack) {
  if (track.enrichment_status === "matched") {
    return track.annotation_summary || track.lyrics_excerpt || "Genius metadata available.";
  }
  if (track.enrichment_status === "not_found") {
    return "No Genius metadata found.";
  }
  return "Enrichment pending.";
}

export default function PlaylistPanel({ playlistId, tracks }: PlaylistPanelProps) {
  const { removeTrack, isRemoving } = usePlaylistMutations(playlistId);

  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [decadeFilter, setDecadeFilter] = useState<string>("all");

  const decadeOptions = useMemo(() => {
    const values = new Set<string>();

    for (const track of tracks) {
      values.add(getDecade(track.release_date));
    }

    return ["all", ...Array.from(values).sort()];
  }, [tracks]);

  const visibleTracks = useMemo(() => {
    let next = [...tracks];

    if (decadeFilter !== "all") {
      next = next.filter((track) => getDecade(track.release_date) === decadeFilter);
    }

    next.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return new Date(a.added_at).getTime() - new Date(b.added_at).getTime();
        case "release_date":
          return (a.release_date ?? "").localeCompare(b.release_date ?? "");
        case "artist":
          return (a.artist_name ?? "").localeCompare(b.artist_name ?? "");
        case "title":
          return (a.title ?? "").localeCompare(b.title ?? "");
        case "newest":
        default:
          return new Date(b.added_at).getTime() - new Date(a.added_at).getTime();
      }
    });

    return next;
  }, [tracks, sortBy, decadeFilter]);

  return (
    <section className="rounded-[24px] bg-white/80 p-5 shadow-[0_10px_30px_rgba(88,76,160,0.08)] backdrop-blur">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-slate-900">My Playlist</h2>
        <p className="mt-1 text-sm text-slate-500">
          Saved tracks with Spotify and Genius metadata.
        </p>
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-600">Sort by</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#7c6cf2]"
          >
            <option value="newest">Newest added</option>
            <option value="oldest">Oldest added</option>
            <option value="release_date">Release date</option>
            <option value="artist">Artist</option>
            <option value="title">Title</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-600">Filter by decade</span>
          <select
            value={decadeFilter}
            onChange={(e) => setDecadeFilter(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#7c6cf2]"
          >
            {decadeOptions.map((decade) => (
              <option key={decade} value={decade}>
                {decade === "all" ? "All decades" : decade}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visibleTracks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-[#faf9ff] p-6 text-sm text-slate-500">
          {tracks.length === 0
            ? "No tracks yet. Search on the left and add a few songs."
            : "No tracks match the current filter."}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleTracks.map((track) => (
            <div
              key={track.id}
              className="rounded-2xl border border-slate-100 bg-[#f8f7ff] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  {track.artwork_url ? (
                    <img
                      src={track.artwork_url}
                      alt={track.title}
                      className="h-12 w-12 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#7c6cf2] to-[#5aa9ff]" />
                  )}

                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-900">{track.title}</p>
                    <p className="truncate text-sm text-slate-500">{track.artist_name}</p>
                  </div>
                </div>

                <div className="text-right text-sm text-slate-500">
                  <p>{getReleaseYear(track.release_date)}</p>
                  <p>{formatDuration(track.duration_ms)}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-sm text-slate-600">{getEnrichmentLabel(track)}</p>
                <button
                  onClick={() => removeTrack(track.id)}
                  disabled={isRemoving}
                  className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}