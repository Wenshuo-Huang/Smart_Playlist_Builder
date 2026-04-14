import { useState } from "react";
import { usePlaylistMutations } from "../hooks/usePlaylistMutations";
import type { PlaylistTrack } from "../types/playlist";

type SuggestionMode = "stay-in-vibe" | "explore-more" | "deep-cuts";

type SuggestionTrack = {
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
  explanation: string;
  mode: SuggestionMode;
};

type SuggestionResponse = {
  suggestion: SuggestionTrack | null;
};

type SuggestionPanelProps = {
  playlistId?: string;
  tracks: PlaylistTrack[];
};

const modeLabels: Record<SuggestionMode, string> = {
  "stay-in-vibe": "Stay in Vibe",
  "explore-more": "Explore More",
  "deep-cuts": "Deep Cuts",
};

export default function SuggestionPanel({ playlistId, tracks }: SuggestionPanelProps) {
  const [mode, setMode] = useState<SuggestionMode>("stay-in-vibe");
  const [suggestion, setSuggestion] = useState<SuggestionTrack | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { addTrack, updateEnrichment, isAdding } = usePlaylistMutations(playlistId);

  async function handleSuggest() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:3001/api/suggest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode,
          playlist: tracks,
        }),
      });

      const data = (await response.json()) as SuggestionResponse | { message?: string };

      if (!response.ok) {
        throw new Error("message" in data ? data.message || "Failed to get suggestion." : "Failed to get suggestion.");
      }

      if ("suggestion" in data) {
        setSuggestion(data.suggestion);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Suggestion failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddSuggestion() {
    if (!playlistId || !suggestion) return;

    try {
      const savedTrack = await addTrack({
        playlist_id: playlistId,
        spotify_track_id: suggestion.spotifyTrackId,
        spotify_uri: suggestion.spotifyUri,
        title: suggestion.title,
        artist_name: suggestion.artistName,
        album_name: suggestion.albumName,
        artwork_url: suggestion.artworkUrl,
        preview_url: suggestion.previewUrl,
        release_date: suggestion.releaseDate,
        duration_ms: suggestion.durationMs,
        popularity: suggestion.popularity,
        suggested_by_mode: suggestion.mode,
      });

      try {
        const enrichResponse = await fetch("http://localhost:3001/api/enrich", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: suggestion.title,
            artistName: suggestion.artistName,
          }),
        });

        const enrichData = await enrichResponse.json();

        if (enrichResponse.ok) {
          await updateEnrichment({
            trackId: savedTrack.id,
            enrichment: {
              genius_url: enrichData.geniusUrl ?? null,
              lyrics_excerpt: enrichData.lyricsExcerpt ?? null,
              annotation_summary: enrichData.annotationSummary ?? null,
              enrichment_status: enrichData.status ?? "not_found",
            },
          });
        } else {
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

      setSuggestion(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add suggestion.");
    }
  }

  const alreadyAdded =
    suggestion && tracks.some((track) => track.spotify_track_id === suggestion.spotifyTrackId);

  return (
    <section className="rounded-[24px] bg-white/80 p-5 shadow-[0_10px_30px_rgba(88,76,160,0.08)] backdrop-blur">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-slate-900">Suggestions & Overview</h2>
        <p className="mt-1 text-sm text-slate-500">
          Explainable recommendations with user-controlled modes.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(modeLabels) as SuggestionMode[]).map((item) => (
          <button
            key={item}
            onClick={() => setMode(item)}
            className={
              item === mode
                ? "rounded-xl bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white"
                : "rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600"
            }
          >
            {modeLabels[item]}
          </button>
        ))}
      </div>

      <button
        onClick={handleSuggest}
        disabled={loading || tracks.length === 0}
        className="mb-4 w-full rounded-2xl bg-[#1f2340] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#161a33] disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {loading ? "Finding suggestion..." : "Suggest Next Track"}
      </button>

      {tracks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-[#faf9ff] p-5 text-sm text-slate-500">
          Add a few tracks first to generate a better suggestion.
        </div>
      ) : null}

      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

      {suggestion ? (
        <div className="rounded-2xl border border-slate-100 bg-[#f8f7ff] p-4">
          <div className="mb-3 flex items-center gap-3">
            {suggestion.artworkUrl ? (
              <img
                src={suggestion.artworkUrl}
                alt={suggestion.title}
                className="h-14 w-14 rounded-xl object-cover"
              />
            ) : (
              <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-[#7c6cf2] to-[#5aa9ff]" />
            )}

            <div>
              <p className="font-semibold text-slate-900">{suggestion.title}</p>
              <p className="text-sm text-slate-500">{suggestion.artistName}</p>
            </div>
          </div>

          <p className="mb-4 text-sm leading-6 text-slate-600">{suggestion.explanation}</p>

          <div className="flex gap-2">
            <button
              onClick={handleAddSuggestion}
              disabled={!playlistId || !!alreadyAdded || isAdding}
              className="rounded-xl bg-[#6c5ce7] px-4 py-2 text-sm font-medium text-white hover:bg-[#5d4ddb] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {alreadyAdded ? "Already Added" : isAdding ? "Adding..." : "Add to Playlist"}
            </button>
          </div>
        </div>
      ) : tracks.length > 0 && !loading ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-[#faf9ff] p-5 text-sm text-slate-500">
          Pick a mode and generate a recommendation.
        </div>
      ) : null}
    </section>
  );
}