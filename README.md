# Beatspace

A rhythm game for your Spotify library, built as a [Spicetify](https://spicetify.app) custom app. Pick a song from your playlists, queue, liked songs or search, and play a beatmap generated from the track's own beat and onset data (circles, sliders, spinners, four difficulty tiers, challenge mode).

See [CHANGELOG.md](CHANGELOG.md) for what each version added and what hasn't been verified in real Spotify yet.

## Install
1. Find your Spicetify folder: `spicetify config-dir`
2. Copy this folder into `CustomApps/` there, named `beatspace`.
3. Run:
   ```
   spicetify config custom_apps beatspace
   spicetify apply
   ```

## Files
- `index.js`: the whole app (plain script, no build step)
- `manifest.json`: Spicetify app manifest and sidebar icon
- `logo/`: SVG mark, app icon and lockup
