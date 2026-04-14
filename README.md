
# Smart Playlist Builder

## Overview
The **Smart Playlist Builder** is a web application designed to allow users to search for tracks from the Spotify catalog, enrich them with metadata from Genius, and create personalized playlists with intelligent track recommendations. The app offers various ways to explore music, such as staying within a similar vibe, exploring more diverse genres, or deep diving into lesser-known tracks. The platform also aggregates metadata such as song duration, top artists, and decade breakdown, providing a comprehe...

## Features
- **Track Search & Playlist Management**: 
  - Search for songs, albums, and artists from Spotify.
  - Add or remove tracks from the playlist.
  - Display track metadata (artist, release date, artwork, etc.).

- **Metadata Enrichment**: 
  - Enrich tracks with additional metadata from the Genius API (e.g., song lyrics, annotations, and song description).
  - Handle cases where Genius data is not available gracefully.

- **Smart Suggestions**: 
  - Suggest tracks based on the current playlist with modes such as:
    - **Stay in Vibe**: Similar tracks based on artist or mood.
    - **Explore More**: Explore new tracks in the same era or genre.
    - **Deep Cuts**: Recommend less popular, deeper cuts.

- **Playlist Overview**: 
  - Display aggregate statistics about the playlist (total duration, artist distribution, era/decade breakdown, genre composition).
  - Provide sorting and filtering options to help users navigate longer playlists.

## Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-username/smart-playlist-builder.git
```

### 2. Install dependencies
```bash
cd smart-playlist-builder
npm install
```

### 3. Configure environment variables
Create a `.env` file at the root of the project and populate it with the following values:
- **SPOTIFY_CLIENT_ID**: Your Spotify API client ID.
- **SPOTIFY_CLIENT_SECRET**: Your Spotify API client secret.
- **GENIUS_ACCESS_TOKEN**: Your Genius API access token.

Example `.env` file:
```env
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
GENIUS_ACCESS_TOKEN=your_genius_access_token
```

### 4. Start the development server
```bash
npm run dev:all
```
This will run the app locally on `http://localhost:5173`.

## Application Flow
### Track Search & Playlist Management
- Users can search for tracks using the Spotify Web API by querying song titles, artist names, or albums.
- Tracks can be added or removed from the playlist, which is persisted in the cloud using **Supabase**.
- Track metadata, including album artwork, artist name, release date, and more, is displayed in the playlist view.

### Metadata Enrichment
- Once a track is added, the app enriches the track with additional metadata from Genius API (e.g., lyrics, annotations).
- If Genius data is unavailable, the app handles the situation by showing a fallback message like "No Genius metadata found."

### Smart Suggestions
- The app generates smart track recommendations based on the user’s current playlist.
- Suggestions are available in three modes:
  - **Stay in Vibe**: Suggests tracks from similar artists or genres.
  - **Explore More**: Suggests tracks that are related to the current playlist but from different artists.
  - **Deep Cuts**: Suggests tracks with lower popularity, offering users a chance to discover hidden gems.

### Playlist Overview
- Displays aggregate statistics such as total track count, total duration, and a breakdown of artists and decades.
- The user can filter the playlist by decade, and tracks can be sorted by artist, title, release date, or the date they were added to the playlist.

## Known Limitations
- **Spotify API**: The Spotify Web API may require the owner of the app to have a Premium subscription to access certain features like track search in development mode. If the user does not have a Premium account, a mock search feature will be used.
- **Genius API**: Requires a valid access token for metadata enrichment. If no metadata is available, the system will fall back gracefully.
- **External API Dependencies**: The current implementation depends on third-party APIs (Spotify and Genius), which may be subject to rate limits or require valid credentials for full functionality.

## Future Improvements
- Replace the rule-based recommendation engine with an LLM-driven suggestion system (e.g., GPT-4) to provide more intelligent and personalized track recommendations.
- Integrate additional data sources for enrichment (e.g., lyrics, music analysis, or even user sentiment analysis).
- Provide a user authentication system to save playlists for specific users and allow for playlist sharing.

## Conclusion
The **Smart Playlist Builder** showcases an end-to-end experience for discovering, managing, and enhancing music playlists with smart recommendations and data enrichment. It allows users to interact with Spotify and Genius APIs seamlessly while providing powerful features like playlist insights and intelligent suggestions.
