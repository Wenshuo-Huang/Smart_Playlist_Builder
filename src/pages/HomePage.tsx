import Header from "../components/Header";
import OverviewPanel from "../components/OverviewPanel";
import PlaylistPanel from "../components/PlaylistPanel";
import SearchPanel from "../components/SearchPanel";
import SuggestionPanel from "../components/SuggestionPanel";
import AppShell from "../layouts/AppShell";
import { usePlaylist } from "../hooks/usePlaylist";

export default function HomePage() {
  const { playlist, tracks, isLoading, isError } = usePlaylist();

  return (
    <AppShell>
      <Header playlistName={playlist?.name} />

      {isError ? (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Failed to load playlist data.
        </div>
      ) : null}

      {isLoading ? (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-600">
          Loading playlist...
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1.5fr_1fr]">
        <SearchPanel
          playlistId={playlist?.id}
          existingTrackIds={tracks.map((track) => track.spotify_track_id)}
        />
        <PlaylistPanel playlistId={playlist?.id} tracks={tracks} />
        <SuggestionPanel playlistId={playlist?.id} tracks={tracks} />
      </div>

      <div className="mt-6">
        <OverviewPanel tracks={tracks} />
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-white/80 p-4 text-sm text-slate-600">
        Connected playlist: <span className="font-semibold">{playlist?.name ?? "None"}</span> ·
        Track count from Supabase: <span className="font-semibold">{tracks.length}</span>
      </div>
    </AppShell>
  );
}