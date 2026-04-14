import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  addTrackToPlaylist,
  removeTrackFromPlaylist,
  updateTrackEnrichment,
  type EnrichmentUpdateInput,
  type NewPlaylistTrackInput,
} from "../lib/playlist-api";

export function usePlaylistMutations(playlistId?: string) {
  const queryClient = useQueryClient();

  const addMutation = useMutation({
    mutationFn: (input: NewPlaylistTrackInput) => addTrackToPlaylist(input),
    onSuccess: () => {
      if (playlistId) {
        queryClient.invalidateQueries({ queryKey: ["playlist-tracks", playlistId] });
      }
    },
  });

  const enrichMutation = useMutation({
    mutationFn: ({ trackId, enrichment }: { trackId: string; enrichment: EnrichmentUpdateInput }) =>
      updateTrackEnrichment(trackId, enrichment),
    onSuccess: () => {
      if (playlistId) {
        queryClient.invalidateQueries({ queryKey: ["playlist-tracks", playlistId] });
      }
    },
  });

  const removeMutation = useMutation({
    mutationFn: (trackId: string) => removeTrackFromPlaylist(trackId),
    onSuccess: () => {
      if (playlistId) {
        queryClient.invalidateQueries({ queryKey: ["playlist-tracks", playlistId] });
      }
    },
  });

  return {
    addTrack: addMutation.mutateAsync,
    updateEnrichment: enrichMutation.mutateAsync,
    removeTrack: removeMutation.mutateAsync,
    isAdding: addMutation.isPending,
    isEnriching: enrichMutation.isPending,
    isRemoving: removeMutation.isPending,
  };
}