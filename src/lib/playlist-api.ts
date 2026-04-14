import { supabase } from "./supabase";
import type { Playlist, PlaylistTrack } from "../types/playlist";

export type NewPlaylistTrackInput = {
  playlist_id: string;
  spotify_track_id: string;
  spotify_uri: string | null;
  title: string;
  artist_name: string;
  album_name: string | null;
  artwork_url: string | null;
  preview_url: string | null;
  release_date: string | null;
  duration_ms: number | null;
  popularity: number | null;
  position?: number | null;
  suggested_by_mode?: string | null;
};

export type EnrichmentUpdateInput = {
  genius_url: string | null;
  lyrics_excerpt: string | null;
  annotation_summary: string | null;
  enrichment_status: string;
};

export async function getDefaultPlaylist(): Promise<Playlist | null> {
  const { data, error } = await supabase
    .from("playlists")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getPlaylistTracks(playlistId: string): Promise<PlaylistTrack[]> {
  const { data, error } = await supabase
    .from("playlist_tracks")
    .select("*")
    .eq("playlist_id", playlistId)
    .order("added_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function addTrackToPlaylist(input: NewPlaylistTrackInput): Promise<PlaylistTrack> {
  const { data, error } = await supabase
    .from("playlist_tracks")
    .insert({
      playlist_id: input.playlist_id,
      spotify_track_id: input.spotify_track_id,
      spotify_uri: input.spotify_uri,
      title: input.title,
      artist_name: input.artist_name,
      album_name: input.album_name,
      artwork_url: input.artwork_url,
      preview_url: input.preview_url,
      release_date: input.release_date,
      duration_ms: input.duration_ms,
      popularity: input.popularity,
      position: input.position ?? null,
      suggested_by_mode: input.suggested_by_mode ?? null,
      enrichment_status: "pending",
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateTrackEnrichment(
  trackId: string,
  enrichment: EnrichmentUpdateInput
): Promise<PlaylistTrack> {
  const { data, error } = await supabase
    .from("playlist_tracks")
    .update({
      genius_url: enrichment.genius_url,
      lyrics_excerpt: enrichment.lyrics_excerpt,
      annotation_summary: enrichment.annotation_summary,
      enrichment_status: enrichment.enrichment_status,
    })
    .eq("id", trackId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function removeTrackFromPlaylist(trackId: string): Promise<void> {
  const { error } = await supabase
    .from("playlist_tracks")
    .delete()
    .eq("id", trackId);

  if (error) throw error;
}