import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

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

type SuggestMode = "stay-in-vibe" | "explore-more" | "deep-cuts";

const mockTracks: SearchTrack[] = [
  {
    spotifyTrackId: "mock-1",
    title: "Midnight City",
    artistName: "M83",
    albumName: "Hurry Up, We're Dreaming",
    artworkUrl: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2011-10-18",
    durationMs: 244000,
    popularity: 82,
    spotifyUri: "spotify:track:mock-1",
  },
  {
    spotifyTrackId: "mock-2",
    title: "Electric Feel",
    artistName: "MGMT",
    albumName: "Oracular Spectacular",
    artworkUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2007-10-02",
    durationMs: 229000,
    popularity: 79,
    spotifyUri: "spotify:track:mock-2",
  },
  {
    spotifyTrackId: "mock-3",
    title: "Young Blood",
    artistName: "The Naked and Famous",
    albumName: "Passive Me, Aggressive You",
    artworkUrl: "https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2010-09-06",
    durationMs: 248000,
    popularity: 70,
    spotifyUri: "spotify:track:mock-3",
  },
  {
    spotifyTrackId: "mock-4",
    title: "Miracle Mile",
    artistName: "Cold War Kids",
    albumName: "Dear Miss Lonelyhearts",
    artworkUrl: "https://images.unsplash.com/photo-1494232410401-ad00d5433cfa?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2013-04-02",
    durationMs: 216000,
    popularity: 62,
    spotifyUri: "spotify:track:mock-4",
  },
  {
    spotifyTrackId: "mock-5",
    title: "Pumped Up Kicks",
    artistName: "Foster The People",
    albumName: "Torches",
    artworkUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2011-05-23",
    durationMs: 239000,
    popularity: 84,
    spotifyUri: "spotify:track:mock-5",
  },
  {
    spotifyTrackId: "mock-6",
    title: "Time to Pretend",
    artistName: "MGMT",
    albumName: "Oracular Spectacular",
    artworkUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2007-10-02",
    durationMs: 261000,
    popularity: 73,
    spotifyUri: "spotify:track:mock-6",
  },
  {
    spotifyTrackId: "mock-7",
    title: "Tongue Tied",
    artistName: "Grouplove",
    albumName: "Never Trust a Happy Song",
    artworkUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2011-09-05",
    durationMs: 218000,
    popularity: 77,
    spotifyUri: "spotify:track:mock-7",
  },
  {
    spotifyTrackId: "mock-8",
    title: "1901",
    artistName: "Phoenix",
    albumName: "Wolfgang Amadeus Phoenix",
    artworkUrl: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2009-05-25",
    durationMs: 193000,
    popularity: 71,
    spotifyUri: "spotify:track:mock-8",
  },
  {
    spotifyTrackId: "mock-9",
    title: "Little Talks",
    artistName: "Of Monsters and Men",
    albumName: "My Head Is an Animal",
    artworkUrl: "https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=300&q=80",
    previewUrl: null,
    releaseDate: "2011-12-20",
    durationMs: 267000,
    popularity: 81,
    spotifyUri: "spotify:track:mock-9",
  },
];

function normalizeTrackName(value: string) {
  return value
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .replace(/\[.*?\]/g, "")
    .replace(/feat\..*/g, "")
    .replace(/ft\..*/g, "")
    .replace(/remaster.*/g, "")
    .replace(/live.*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getDecade(date: string | null) {
  if (!date || date.length < 4) return "unknown";
  const year = Number(date.slice(0, 4));
  if (Number.isNaN(year)) return "unknown";
  return `${Math.floor(year / 10) * 10}s`;
}

app.get("/api/test", (_req, res) => {
  res.json({ message: "Server is working" });
});

app.get("/api/search", (req, res) => {
  const q = String(req.query.q ?? "").trim().toLowerCase();

  if (!q) {
    return res.json({ tracks: [] });
  }

  const filtered = mockTracks.filter((track) => {
    return (
      track.title.toLowerCase().includes(q) ||
      track.artistName.toLowerCase().includes(q) ||
      (track.albumName ?? "").toLowerCase().includes(q)
    );
  });

  return res.json({
    tracks: filtered,
    source: "mock",
    note: "Spotify fallback mode is active.",
  });
});

app.post("/api/enrich", async (req, res) => {
  try {
    const geniusToken = process.env.GENIUS_ACCESS_TOKEN;

    if (!geniusToken) {
      throw new Error("Missing GENIUS_ACCESS_TOKEN in .env");
    }

    const title = String(req.body?.title ?? "").trim();
    const artistName = String(req.body?.artistName ?? "").trim();

    if (!title || !artistName) {
      return res.status(400).json({
        message: "title and artistName are required",
      });
    }

    const query = `${title} ${artistName}`;

    const searchResponse = await fetch(
      `https://api.genius.com/search?q=${encodeURIComponent(query)}`,
      {
        headers: {
          Authorization: `Bearer ${geniusToken}`,
        },
      }
    );

    if (!searchResponse.ok) {
      const text = await searchResponse.text();
      throw new Error(`Genius search failed: ${searchResponse.status} ${text}`);
    }

    const searchData = await searchResponse.json();
    const hits = searchData?.response?.hits ?? [];

    const normalizedTitle = normalizeTrackName(title);
    const normalizedArtist = artistName.toLowerCase();

    const bestHit = hits.find((hit: any) => {
      if (!hit || !hit.result) return false;

      const resultTitle = normalizeTrackName(hit.result.title ?? "");
      const primaryArtist = String(hit.result.primary_artist?.name ?? "").toLowerCase();

      return (
        resultTitle.includes(normalizedTitle) ||
        normalizedTitle.includes(resultTitle) ||
        primaryArtist.includes(normalizedArtist) ||
        normalizedArtist.includes(primaryArtist)
      );
    });

    if (!bestHit) {
      return res.json({
        matched: false,
        status: "not_found",
      });
    }

    const result = bestHit.result;

    return res.json({
      matched: true,
      status: "matched",
      geniusUrl: result?.url ?? null,
      annotationSummary:
        result?.full_title
          ? `Matched on Genius: ${result.full_title}`
          : "Matched on Genius.",
      lyricsExcerpt: null,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: error instanceof Error ? error.message : "Unknown enrichment error",
    });
  }
});

app.post("/api/suggest", (req, res) => {
  try {
    const mode = String(req.body?.mode ?? "stay-in-vibe") as SuggestMode;
    const playlist = Array.isArray(req.body?.playlist) ? req.body.playlist : [];

    const existingIds = new Set<string>(
      playlist.map((track: any) => String(track.spotify_track_id ?? track.spotifyTrackId ?? ""))
    );

    const topArtists = new Map<string, number>();
    const topDecades = new Map<string, number>();

    for (const track of playlist) {
      const artist = String(track.artist_name ?? track.artistName ?? "").trim();
      const releaseDate = String(track.release_date ?? track.releaseDate ?? "").trim();

      if (artist) {
        topArtists.set(artist, (topArtists.get(artist) ?? 0) + 1);
      }

      const decade = getDecade(releaseDate || null);
      if (decade !== "unknown") {
        topDecades.set(decade, (topDecades.get(decade) ?? 0) + 1);
      }
    }

    const favoriteArtist =
      [...topArtists.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    const favoriteDecade =
      [...topDecades.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    let candidates = mockTracks.filter((track) => !existingIds.has(track.spotifyTrackId));

    if (mode === "stay-in-vibe") {
      candidates = candidates.filter((track) => {
        const sameArtist = favoriteArtist ? track.artistName === favoriteArtist : false;
        const sameDecade = favoriteDecade ? getDecade(track.releaseDate) === favoriteDecade : false;
        return sameArtist || sameDecade;
      });
    }

    if (mode === "explore-more") {
      candidates = candidates.filter((track) => {
        const sameArtist = favoriteArtist ? track.artistName === favoriteArtist : false;
        const sameDecade = favoriteDecade ? getDecade(track.releaseDate) === favoriteDecade : false;
        return !sameArtist && sameDecade;
      });
    }

    if (mode === "deep-cuts") {
      candidates = candidates
        .filter((track) => track.popularity < 75)
        .sort((a, b) => a.popularity - b.popularity);
    }

    if (candidates.length === 0) {
      candidates = mockTracks.filter((track) => !existingIds.has(track.spotifyTrackId));
    }

    const suggestion = candidates[0];

    if (!suggestion) {
      return res.json({
        suggestion: null,
      });
    }

    let reason = "Suggested based on your playlist's overall mood and era.";

    if (mode === "stay-in-vibe") {
      reason = favoriteArtist
        ? `Your playlist leans toward ${favoriteArtist}, so this pick stays close to that same artist and overall vibe.`
        : `Your playlist has a consistent era and mood, so this track stays close to the same sound.`;
    } else if (mode === "explore-more") {
      reason = favoriteDecade
        ? `Your playlist is concentrated around the ${favoriteDecade}, so this recommendation keeps the era feel while branching into a different artist.`
        : `This recommendation keeps the overall mood familiar while adding a slightly different flavor.`;
    } else if (mode === "deep-cuts") {
      reason = `You asked for a less obvious pick, so this suggestion favors a lower-popularity track that still fits the playlist's direction.`;
    }

    return res.json({
      suggestion: {
        ...suggestion,
        explanation: reason,
        mode,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: error instanceof Error ? error.message : "Unknown suggestion error",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});