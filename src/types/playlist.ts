export type Playlist = {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
};

export type PlaylistTrack = {
  id: string;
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
  added_at: string;
  position: number | null;
  genius_url: string | null;
  lyrics_excerpt: string | null;
  annotation_summary: string | null;
  enrichment_status: string | null;
  suggested_by_mode: string | null;
};