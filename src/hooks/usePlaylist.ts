import { useQuery } from "@tanstack/react-query";
import { getDefaultPlaylist, getPlaylistTracks } from "../lib/playlist-api";

export function usePlaylist() {
  const playlistQuery = useQuery({
    queryKey: ["playlist"],
    queryFn: getDefaultPlaylist,
  });

  const playlistId = playlistQuery.data?.id;

  const tracksQuery = useQuery({
    queryKey: ["playlist-tracks", playlistId],
    queryFn: () => getPlaylistTracks(playlistId as string),
    enabled: !!playlistId,
  });

  return {
    playlist: playlistQuery.data,
    tracks: tracksQuery.data ?? [],
    isLoading: playlistQuery.isLoading || tracksQuery.isLoading,
    isError: playlistQuery.isError || tracksQuery.isError,
    error: playlistQuery.error ?? tracksQuery.error,
  };
}