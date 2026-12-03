# Beatspace V30

- **Selection no longer resets.** Coming back to the app (or switching tabs) keeps your song selected, or the one that is playing. If a song from your last session is still playing, Beatspace reopens its playlist on that song. START no longer restarts a song that is already playing.
- **Heart = Beatspace likes again** (stored in Beatspace, never written to Spotify's Liked Songs). The LIKED tab lists those. The star still adds to the "Beatspace Favorites" Spotify playlist.
- **Queue autoplay:** picking the QUEUE tab (or any tab) plays the selected song.
- **Difficulty image:** four tiers (E N H X), each a slider capsule topped by a hit circle that shrinks as difficulty rises. Tiers up to the selected one light up; a red C appears in Challenge mode.
- **Pause follows Spotify.** If Spotify pauses (Space, the player bar, anything), the game pauses; if it resumes, the game resumes with a countdown, re-seeking to where you were. Space also works if Spotify doesn't handle it.
- **New rhythm engine** (see below).
- **BS wave logo:** B and S built from five wavelength lines that ripple and surge on the beat (real beats of the playing song, else its tempo, else a slow idle). On the start screen, the song-loading panel, and as the Spotify sidebar icon. SVG files in `logo/` (mark, app icon, lockup).

## Rhythm engine
Old: random beats kept by density + loud transients snapped within 180 ms.
New (`gRhythm` / `gSelectNotes`):
1. Tempo from the median of Spotify's beat intervals, corrected for half/double-time against Spotify's tempo; local beat length follows tempo drift.
2. Onset strength per segment from loudness rise, attack, timbre change and sharpness; timbre-only changes without a loudness rise are ignored as decays.
3. Each onset is classified against the local beat grid: on-beat, off-beat (the "and"), 16th, triplet, or free.
4. Estimates the lag between Spotify's beat markers and where the audio really hits (median over strong near-beat onsets) and shifts notes by it.
5. Measures the song's off-beat bias and whether it swings (triplets).
6. Notes are chosen by strength and grid slot per difficulty. Easy: bar starts / every second beat (off-beats only on strongly syncopated songs). Normal: beats + the strongest off-beats. Hard: + weaker off-beats, triplets, 16ths. Expert: nearly everything the audio supports. Where an off-beat and a beat collide (min gap), the stronger hit wins.
7. Off-beat notes carry a gold inner ring and are placed between their neighbours, so streams bounce with the rhythm.
8. The beat dot follows the real beat grid. Diagnostics shows lag, off-beat bias, swing and off-beat count.
Falls back to the old BPM-grid method when Spotify returns no usable beats.
Tested on synthetic songs (four-on-the-floor, ska-style off-beats, rock with 8ths/16ths, triplet swing, octave tempo error, noisy segments). Not yet tuned against real tracks.

Unverified in real Spotify: the Space/pause sync, remount continuity, and how the new note selection feels on real songs.

---

# Beatspace V29

- **Full screen:** button (top right) and F key on every screen; also in the game footer.
- **START plays the selected song.** Auto-play now runs the whole song until you pick another (Options > preview length: full / 15 / 30 s).
- **Space pauses the game.** Spotify's own Space shortcut was un-pausing the song right after the game paused; game keys now capture the event.
- **Card graphic** is an osu-style playfield (numbered circles, approach rings, slider, cursor) instead of the guitar-hero lane.
- **DONE tab** next to QUEUE / LIKED: songs you finished, newest first.
- **Starting playlist:** star a playlist in the playlist menu to open it on launch (it also moves to the top).
- **Ready screen:** PLAY on the card slides the cover to the centre and enlarges it, with BACK, OPTIONS, difficulty selector, difficulty breakdown, best score, and PLAY.
- **Difficulty** is now estimated from the chart settings the game really uses (tempo -> note rate, approach time, circle size, slider/spinner share, +2 in challenge). It no longer depends on a fixed "NORMAL" label.
- **Smart skip removed** (button, J key, option, code).
- **Liked Songs heart removed.** LIKED tab still lists your Spotify Liked Songs (read-only).
- **Favorites** read the real "Beatspace Favorites" playlist, so the star reflects Spotify and clicking it again un-favorites. Reuses the existing playlist instead of creating another.
- **Cover borders** use the song's theme colour instead of neon blue.
- **Challenge mode** (toggle on the ready screen, or C): 120 ms hit window, health loss doubled and regen halved, no Invincible/Checkpoints, x1.5 score. Scored and ranked separately from normal runs.

Unverified in real Spotify: full screen inside the Spotify window, the Space capture against Spotify's own shortcut, and the favorites playlist writes.

---

# Beatspace V28 — V27 pill-menu UI + v23 gameplay + Spotify library

Base: V27 UI. Ported unchanged-in-logic from v23: beatmap generation (beat grid + segment transients), hit judging,
sliders, spinners, health, Invincible, Checkpoints, scratch-on-fail, smart skip, lyrics background, live-input FFT,
cursor/circle options, Spotify likes, "Beatspace Favorites" playlist, playlists, Liked Songs, catalog search, 15 s auto-preview,
difficulty star ratings. The v23 engine was extracted programmatically and wrapped, not rewritten.

## How it fits together
- `startBeatspaceGame(ctx)` mounts into V27's game slot via `window.BeatspaceGame.start(ctx)` (the seam V27 already had).
- Song list is now real: `TRACKS` is whatever the current tab shows. ALL = selected playlist (new pill next to the tabs; defaults to a playlist
  named "Beatspace", else your first) or search results; QUEUE = local queue (+ button); LIKED = Spotify Liked Songs.
  Falls back to the sample songs if Spotify isn't reachable.
- Heart = Spotify Liked Songs. New star button = "Beatspace Favorites" playlist. + = local queue.
- Type in the search box to filter; press Enter to search all of Spotify (max 10 results).
- PLAY goes straight to loading, countdown, play (v23's READY menu is gone; difficulty is picked on the card).
- Results screen: score/accuracy/rank (SS added), combo and hit counts, difficulty rating stars, RETRY / NEXT SONG / FAVORITE.
- Options: all v23 gameplay settings added under "gameplay" (scrolling list). v23 settings in `beatspace-v10` are imported once.
- Esc in game pauses; Esc again leaves. P/Space pause, Z/X or click hit, J smart skip, F fullscreen.

## Behaviour changes vs v23 (deliberate)
1. If Spotify changes track mid-run the run stops with a retry overlay (v23 rebuilt the map under you).
2. Game waits until Spotify reports the chosen track before pausing/seeking (needed now that the READY menu is gone).
3. HUD toggle hides score/health; Points toggle adds "+300" to judgements; SFX volume scales the fail scratch.
4. Gameplay background uses the album-art palette instead of v23's fixed themes.
5. Liked state / Favorites persist in the same localStorage keys v23 used.

## Known v23 bugs, ported as-is and marked `TODO(v23 bug)` in the source
- Smart skip: `progress()` already returns seconds but is divided by 1000 again, so it jumps to roughly the skip length from 0:00.
- Lyric time in non-play states has the same /1000 slip.
- Checkpoint restore sets the game clock but does not seek Spotify, so the drift corrector drags the clock back.
- `detectedBpm()` is recomputed every frame.

## Not verified
Tested in headless Chromium against a mocked Spicetify (list loading, source switching, wheel, like/queue/search, options, game start/pause/exit, results).
NOT run in real Spotify: write scopes for likes/favorites, `getAudioData`, playback sync/seek timing, lyrics providers, album-art palette (CORS).
Music-volume setting is still stored only. Google Fonts load is unchanged from V27.
