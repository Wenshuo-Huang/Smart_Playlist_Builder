import { useEffect, useState } from "react";
import { usePlaylistMutations } from "../hooks/usePlaylistMutations";

type SearchTrack = {
  spotifyTrackId: string;
  title: string;
  artistName: string;
  albumName: string | null;
  artworkUrl: string | null;
  previewUrl: string | null;
  releaseDate: string | null;
  durationMs: number;
  popularity: number;
  spotifyUri: string;
};

type SearchPanelProps = {
  playlistId?: string;
  existingTrackIds: string[];
};

type EnrichResponse = {
  matched: boolean;
  status: "matched" | "not_found";
  geniusUrl?: string | null;
  lyricsExcerpt?: string | null;
  annotationSummary?: string | null;
};

export default function SearchPanel({ playlistId, existingTrackIds }: SearchPanelProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sourceNote, setSourceNote] = useState("");

  const { addTrack, updateEnrichment, isAdding } = usePlaylistMutations(playlistId);

  useEffect(() => {
    const trimmed = query.trim();

    if (!trimmed) {
      setResults([]);
      setError("");
      setSourceNote("");
      return;
    }

    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `http://localhost:3001/api/search?q=${encodeURIComponent(trimmed)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.message || "Failed to search tracks.");
        }

        setResults(data.tracks ?? []);
        setSourceNote(data.note ?? "");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Search failed.");
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [query]);

  async function handleAdd(track: SearchTrack) {
    if (!playlistId) return;

    try {
      const savedTrack = await addTrack({
        playlist_id: playlistId,
        spotify_track_id: track.spotifyTrackId,
        spotify_uri: track.spotifyUri,
        title: track.title,
        artist_name: track.artistName,
        album_name: track.albumName,
        artwork_url: track.artworkUrl,
        preview_url: track.previewUrl,
        release_date: track.releaseDate,
        duration_ms: track.durationMs,
        popularity: track.popularity,
      });

      try {
        const enrichResponse = await fetch("http://localhost:3001/api/enrich", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: track.title,
            artistName: track.artistName,
          }),
        });

        const enrichData = (await enrichResponse.json()) as EnrichResponse | { message?: string };

        if (!enrichResponse.ok) {
          throw new Error(
            "message" in enrichData ? enrichData.message || "Enrichment failed." : "Enrichment failed."
          );
        }

        if ("status" in enrichData) {
          await updateEnrichment({
            trackId: savedTrack.id,
            enrichment: {
              genius_url: enrichData.geniusUrl ?? null,
              lyrics_excerpt: enrichData.lyricsExcerpt ?? null,
              annotation_summary: enrichData.annotationSummary ?? null,
              enrichment_status: enrichData.status,
            },
          });
        }
      } catch {
        await updateEnrichment({
          trackId: savedTrack.id,
          enrichment: {
            genius_url: null,
            lyrics_excerpt: null,
            annotation_summary: null,
            enrichment_status: "not_found",
          },
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add track.");
    }
  }

  return (
    <section className="rounded-[24px] bg-white/80 p-5 shadow-[0_10px_30px_rgba(88,76,160,0.08)] backdrop-blur">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-slate-900">Search Tracks</h2>
        <p className="mt-1 text-sm text-slate-500">
          Find tracks from Spotify and add them to your playlist.
        </p>
      </div>

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for songs, artists, or albums..."
        className="mb-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#7c6cf2]"
      />

      {loading ? <p className="mb-3 text-sm text-slate-500">Searching...</p> : null}
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}
      {sourceNote ? <p className="mb-3 text-xs text-slate-400">{sourceNote}</p> : null}
      {!loading && !error && query.trim() && results.length === 0 ? (
        <p className="mb-3 text-sm text-slate-500">No tracks found.</p>
      ) : null}

      <div className="space-y-3">
        {results.map((track) => {
          const alreadyAdded = existingTrackIds.includes(track.spotifyTrackId);

          return (
            <div
              key={track.spotifyTrackId}
              className="flex items-center justify-between rounded-2xl border border-slate-100 bg-[#f8f7ff] p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                {track.artworkUrl ? (
                  <img
                    src={track.artworkUrl}
                    alt={track.title}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#7c6cf2] to-[#5aa9ff]" />
                )}

                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{track.title}</p>
                  <p className="truncate text-sm text-slate-500">
                    {track.artistName} · {track.albumName ?? "Unknown album"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleAdd(track)}
                disabled={!playlistId || alreadyAdded || isAdding}
                className="rounded-xl bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#5d4ddb] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {alreadyAdded ? "Added" : isAdding ? "Adding..." : "Add"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}