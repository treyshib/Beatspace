// Beatspace V30 — V27 pill-menu UI + v23 gameplay engine + Spotify library; ready screen, challenge mode, completed list, osu-style card
// UI: V27. Gameplay + Spotify layer: ported from v23. The game mounts through window.BeatspaceGame.start(ctx).
"use strict";

const SAMPLE_TRACKS = [
  { title: "After Hours", artist: "The Weeknd", album: "After Hours", genre: "ALT R&B", bpm: 112, time: "4:12", rating: "S", difficulty: "HARD", stars: 4.9, palette: ["#ff477e", "#8b35ff", "#ffb14a"], motif: "horizon" },
  { title: "Midnight City", artist: "M83", album: "Hurry Up, We're Dreaming", genre: "INDIE ELECTRONIC", bpm: 105, time: "4:03", rating: "A", difficulty: "NORMAL", stars: 4.8, palette: ["#ffb347", "#ff4f9a", "#4934a8"], motif: "sun" },
  { title: "The Less I Know the Better", artist: "Tame Impala", album: "Currents", genre: "PSYCHEDELIC", bpm: 117, time: "3:36", rating: "S", difficulty: "HARD", stars: 4.9, palette: ["#9b70ff", "#ff4fb8", "#36d7d1"], motif: "wave" },
  { title: "Resonance", artist: "HOME", album: "Odyssey", genre: "CHILLWAVE", bpm: 90, time: "3:32", rating: "A", difficulty: "EASY", stars: 4.7, palette: ["#38d7e8", "#4b75d8", "#a47bff"], motif: "orbit" },
  { title: "Instant Crush", artist: "Daft Punk", album: "Random Access Memories", genre: "ELECTRO", bpm: 109, time: "5:37", rating: "S", difficulty: "NORMAL", stars: 4.9, palette: ["#ffbf67", "#ef6a9c", "#6a4db7"], motif: "chrome" },
  { title: "A Moment Apart", artist: "ODESZA", album: "A Moment Apart", genre: "ELECTRONIC", bpm: 98, time: "3:54", rating: "A", difficulty: "NORMAL", stars: 4.8, palette: ["#65e0c0", "#4778d8", "#d18bff"], motif: "mountain" },
  { title: "Sunset Lover", artist: "Petit Biscuit", album: "Presence", genre: "ELECTRONIC", bpm: 98, time: "3:57", rating: "B", difficulty: "EASY", stars: 4.6, palette: ["#ff8c72", "#f3c66b", "#8c5bd6"], motif: "sunset" }
].map((t, n) => { const [m, s] = t.time.split(":").map(Number); return Object.assign({}, t, { uri: "sample:" + n, sample: true, cover: "", durationSec: m * 60 + s, duration_ms: (m * 60 + s) * 1000 }); });
// The list the UI shows right now (set from a Spotify playlist, search, the queue or Liked Songs).
let TRACKS = [];

function coverFor(track, index) {
  const [a, b, c] = track.palette;
  const title = track.album.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const art = {
    horizon: `<circle cx="250" cy="215" r="115" fill="${a}" opacity=".8"/><path d="M0 290 Q130 190 250 290 T500 270 V500 H0Z" fill="${b}" opacity=".8"/><path d="M0 355 L500 255 V500 H0Z" fill="${c}" opacity=".75"/>`,
    sun: `<circle cx="250" cy="235" r="150" fill="${a}"/><path d="M0 300 L500 180 V500 H0Z" fill="${b}" opacity=".75"/><path d="M0 365 L500 285 V500 H0Z" fill="${c}" opacity=".8"/>`,
    wave: `<path d="M-30 300 Q100 80 250 270 T530 210 V540 H-30Z" fill="${a}"/><path d="M-30 350 Q120 160 260 340 T530 280 V540 H-30Z" fill="${b}" opacity=".85"/><path d="M-30 405 Q120 250 260 390 T530 345 V540 H-30Z" fill="${c}" opacity=".8"/>`,
    orbit: `<ellipse cx="250" cy="250" rx="205" ry="80" fill="none" stroke="${a}" stroke-width="25" transform="rotate(-35 250 250)"/><circle cx="250" cy="250" r="82" fill="${b}"/><circle cx="365" cy="135" r="28" fill="${c}"/>`,
    chrome: `<path d="M250 40 L420 145 L420 355 L250 460 L80 355 L80 145Z" fill="${a}"/><path d="M250 40 L250 460 L80 355 L80 145Z" fill="${b}" opacity=".8"/><path d="M250 40 L420 145 L250 250 L80 145Z" fill="${c}" opacity=".85"/>`,
    mountain: `<path d="M-20 400 L130 160 L230 310 L340 105 L530 410 V540 H-20Z" fill="${a}"/><path d="M130 160 L175 270 L230 310 L340 105 L390 265 L340 220 L300 300 L230 245 L175 285Z" fill="#f7f1ff" opacity=".75"/><path d="M0 420 Q180 330 500 420 V540 H0Z" fill="${b}" opacity=".7"/>`,
    sunset: `<circle cx="250" cy="235" r="155" fill="${a}"/><path d="M80 210 H420 M95 250 H405 M120 290 H380" stroke="${c}" stroke-width="13" opacity=".8"/><path d="M0 355 L500 280 V540 H0Z" fill="${b}" opacity=".8"/>`
  }[track.motif] || "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${c}"/><stop offset="1" stop-color="#090a19"/></linearGradient><filter id="blur"><feGaussianBlur stdDeviation="28"/></filter></defs><rect width="500" height="500" fill="url(#bg)"/><circle cx="390" cy="95" r="100" fill="${a}" opacity=".35" filter="url(#blur)"/>${art}<path d="M0 0H500V500H0Z" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2"/><text x="30" y="45" fill="#fff" fill-opacity=".8" font-family="Arial,sans-serif" font-size="13" letter-spacing="5">BEATSPACE / ${String(index+1).padStart(2,"0")}</text><text x="30" y="440" fill="#fff" font-family="Arial,sans-serif" font-size="26" font-weight="700">${title}</text><text x="32" y="466" fill="#fff" fill-opacity=".7" font-family="Arial,sans-serif" font-size="12" letter-spacing="3">${track.artist.toUpperCase()}</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* ------------------------------------------------------------------ *
 *  Static config
 * ------------------------------------------------------------------ */
const DESIGN_W = 1440, DESIGN_H = 810;
const BAR_COUNT = 48;

// Default (pink) theme. A = primary glow, B = dark tint, C = secondary accent, S = floor spokes.
const DEFAULT_PAL = { A: [255, 122, 217], B: [42, 10, 82], C: [143, 233, 255], S: [176, 123, 255] };

// Difficulty names come from V26.6 (EASY / NORMAL / HARD / EXPERT). The multipliers are the
// mockup's placeholders: replace them with the real game's numbers.
const DIFFICULTIES = [
  { name: "EASY", mult: 0.45 },
  { name: "NORMAL", mult: 0.7 },
  { name: "HARD", mult: 0.9 },
  { name: "EXPERT", mult: 1 }
];
// Base chart level per V26.6 track "difficulty" label (assumption; see CHANGELOG).
const BASE_LEVEL = { EASY: 10, NORMAL: 16, HARD: 22 };

const RANK_STYLE = {
  S: { fill: "#9a4dff", stroke: "#f3d6ff", grad: ["#e9b8ff", "#9a4dff", "#5a22c8"], glow: "#9a4dffcc" },
  A: { fill: "#1fb6d9", stroke: "#c9f6ff", grad: ["#b8f2ff", "#1fb6d9", "#0d6a85"], glow: "#1fb6d9aa" },
  B: { fill: "#2fb36a", stroke: "#d2ffe4", grad: ["#c3ffd8", "#2fb36a", "#17693c"], glow: "#2fb36aaa" },
  C: { fill: "#e0a22c", stroke: "#fff0c4", grad: ["#ffe9a8", "#e0a22c", "#8a5b0c"], glow: "#e0a22caa" },
  SS: { fill: "#e0a22c", stroke: "#fff6d2", grad: ["#fff3b8", "#f2b63a", "#a8650c"], glow: "#f2b63acc" },
  D: { fill: "#8a7aa8", stroke: "#e6defa", grad: ["#d9d0ee", "#8a7aa8", "#4c4066"], glow: "#8a7aa866" },
  "–": { fill: "#2a2142", stroke: "#6f6590", grad: ["#3a2f55", "#2a2142", "#1a1430"], glow: "#00000000" }
};
const rankFromAccuracy = (acc) => (acc >= 95 ? "S" : acc >= 90 ? "A" : acc >= 80 ? "B" : acc >= 70 ? "C" : "D");

const LANGS = ["english", "español", "français", "deutsch", "日本語"];
const I18N = {
  start: ["START", "INICIAR", "DÉMARRER", "START", "スタート"],
  options: ["OPTIONS", "OPCIONES", "OPTIONS", "OPTIONEN", "オプション"],
  back: ["BACK", "VOLVER", "RETOUR", "ZURÜCK", "戻る"],
  play: ["PLAY", "JUGAR", "JOUER", "SPIELEN", "プレイ"],
  all: ["ALL", "TODO", "TOUT", "ALLE", "すべて"],
  queue: ["QUEUE", "COLA", "FILE", "WARTESCHLANGE", "キュー"],
  liked: ["LIKED", "ME GUSTA", "AIMÉS", "FAVORITEN", "お気に入り"],
  tagline: ["YOUR MUSIC · YOUR STAGE", "TU MÚSICA · TU ESCENARIO", "TA MUSIQUE · TA SCÈNE", "DEINE MUSIK · DEINE BÜHNE", "あなたの音楽 · あなたのステージ"],
  hint: ["Press ▶ to start", "Pulsa ▶ para empezar", "Appuie sur ▶ pour démarrer", "Drücke ▶ zum Starten", "▶ を押してスタート"],
  difficulty: ["DIFFICULTY", "DIFICULTAD", "DIFFICULTÉ", "SCHWIERIGKEIT", "難易度"],
  duration: ["DURATION", "DURACIÓN", "DURÉE", "DAUER", "時間"],
  score: ["Score", "Puntos", "Score", "Punkte", "スコア"],
  trackOf: ["Track {n} of {c}", "Pista {n} de {c}", "Piste {n} sur {c}", "Titel {n} von {c}", "{n} / {c} 曲目"],
  language: ["language", "idioma", "langue", "sprache", "言語"],
  musicVol: ["music vol.", "vol. música", "vol. musique", "musik-lautst.", "音楽音量"],
  sfxVol: ["sound effect vol.", "vol. efectos", "vol. effets", "effekt-lautst.", "効果音量"],
  hud: ["heads up display", "pantalla HUD", "affichage tête haute", "head-up-anzeige", "HUD表示"],
  points: ["point display", "mostrar puntos", "affichage des points", "punkteanzeige", "スコア表示"],
  artColours: ["album art colours", "colores de portada", "couleurs de pochette", "albumcover-farben", "ジャケット色"],
  restore: ["restore defaults", "restaurar valores", "valeurs par défaut", "standard wiederherstellen", "初期設定に戻す"],
  on: ["on", "sí", "oui", "an", "オン"],
  off: ["off", "no", "non", "aus", "オフ"],
  search: ["Search songs", "Buscar canciones", "Rechercher", "Songs suchen", "曲を検索"],
  searchPh: ["search… ↵ = Spotify", "buscar…", "rechercher…", "suchen…", "検索…"],
  emptyAll: ["No tracks found.", "No hay pistas.", "Aucune piste.", "Keine Titel gefunden.", "曲が見つかりません。"],
  emptyLiked: ["No liked songs yet. Tap the heart on a track.", "Aún no hay favoritas. Toca el corazón.", "Aucun titre aimé. Touche le cœur.", "Noch keine Favoriten. Tippe aufs Herz.", "お気に入りはまだありません。ハートを押してください。"],
  emptyQueue: ["Your queue is empty. Add songs with the ＋ button.", "Tu cola está vacía. Añade con ＋.", "Ta file est vide. Ajoute avec ＋.", "Die Warteschlange ist leer. Mit ＋ hinzufügen.", "キューは空です。＋で追加してください。"],
  like: ["Toggle favourite", "Marcar favorita", "Basculer favori", "Favorit umschalten", "お気に入り切替"],
  addQueue: ["Add or remove from queue", "Añadir o quitar de la cola", "Ajouter ou retirer de la file", "Zur Warteschlange hinzufügen/entfernen", "キューに追加/削除"],
  easier: ["Easier difficulty", "Más fácil", "Plus facile", "Leichter", "易しく"],
  harder: ["Harder difficulty", "Más difícil", "Plus difficile", "Schwerer", "難しく"],
  gameMissing: ["Gameplay module not connected", "Módulo de juego no conectado", "Module de jeu non connecté", "Spielmodul nicht verbunden", "ゲームモジュール未接続"],
  results: ["RESULTS", "RESULTADOS", "RÉSULTATS", "ERGEBNISSE", "リザルト"],
  newBest: ["NEW BEST", "NUEVO RÉCORD", "NOUVEAU RECORD", "NEUER REKORD", "ベスト更新"],
  unplayed: ["NEW", "NUEVO", "NOUVEAU", "NEU", "未プレイ"],
  musicVolLbl: ["Music volume", "Volumen de música", "Volume musique", "Musiklautstärke", "音楽音量"],
  sfxVolLbl: ["Sound effect volume", "Volumen de efectos", "Volume effets", "Effektlautstärke", "効果音量"],
  prev: ["Previous", "Anterior", "Précédent", "Zurück", "前へ"],
  next: ["Next", "Siguiente", "Suivant", "Weiter", "次へ"],
  playPause: ["Play or pause", "Reproducir o pausar", "Lecture ou pause", "Wiedergabe oder Pause", "再生/一時停止"],
  favStar: ["Add or remove from Beatspace Favorites playlist"],
  gameplay: ["gameplay"], hitWindow: ["hit window"], circleSize: ["circle size"], circleColor: ["circle colour"], cursorStyle: ["cursor style"], cursorColor: ["cursor colour"],
  cursorSize: ["cursor size"], cursorTrail: ["cursor trail"], backgroundMode: ["game background"], backgroundDim: ["background dimming"], lyrics: ["lyrics in background"],
  invincible: ["invincible mode"], checkpoints: ["checkpoint mode"], failPause: ["scratch + pause on fail"], diagnostics: ["gameplay diagnostics"], skipSeconds: ["smart skip length"],
  autoPreview: ["auto-play selected song"], live: ["live audio input (experimental)"], previewLength: ["preview length"],
  completed: ["DONE"], emptyDone: ["Finish a song and it shows up here."], challenge: ["CHALLENGE MODE"],
  challengeHint: ["strict 120 ms timing · health drains faster · no assists · ×1.5 score"], fullscreen: ["Full screen"],
  homeOn: ["Starting playlist (click to clear)"], homeOff: ["Start with this playlist"],
  noteRate: ["NOTES / SEC"], approachT: ["APPROACH TIME"], circleR: ["CIRCLE SIZE"], hitWin: ["HIT WINDOW"], sliders: ["SLIDERS + SPINNERS"],
  howDiff: ["Level is estimated from the chart settings above."], bestScore: ["BEST"],
  retry: ["RETRY"], nextSong: ["NEXT SONG"], favorite: ["FAVORITE"], unfavorite: ["UNFAVORITE"], rateIt: ["RATE DIFFICULTY"], playlist: ["PLAYLIST"],
  loading: ["Loading tracks…"], loadFailed: ["Could not load this list."], searching: ["Searching Spotify…"], noPlaylists: ["No playlists found."]
};

const SETTINGS_KEY = "beatspace.settings.v1";
const SAVE_KEY = "beatspace.save.v1";
const DEFAULT_SETTINGS = {
  lang: 0, music: 4, sfx: 3, hud: true, pts: false, art: true,
  // gameplay (names match v23's cfg keys; migrated from "beatspace-v10" on first run)
  hitWindow: 190, circleColor: "#9875f5", circleSize: 1, cursorStyle: "crosshair", cursorColor: "#ffffff", cursorSize: 1, cursorTrail: true,
  backgroundMode: "arcade", backgroundDim: 62, lyrics: false, invincible: false, checkpoints: false, failPause: true, diagnostics: false,
  previewLength: 0, challenge: false, autoPreview: true, live: false
};
const V23_KEY = "beatspace-v10";
const V23_DIFFS = { Easy: 0, Normal: 1, Hard: 2, Expert: 3 };

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mod = (n, m) => ((n % m) + m) % m;
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const pad2 = (n) => String(n).padStart(2, "0");
const trackKey = (t) => t.uri || `${t.title}|${t.artist}`;
const baseLevel = (t) => clamp((BASE_LEVEL[t.difficulty] || 16) + Math.round(((t.bpm || 110) - 100) / 6), 4, 28);
const trackSeconds = (t) => { const [m, s] = t.time.split(":").map(Number); return m * 60 + s; };

/* storage helpers: always wrapped, the page must work with storage blocked */
function loadJSON(key, fallback) {
  try { const raw = window.localStorage.getItem(key); return raw ? Object.assign(Array.isArray(fallback) ? [] : {}, fallback, JSON.parse(raw)) : fallback; }
  catch (e) { return fallback; }
}
function saveJSON(key, value) { try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ } }

/* colour helpers */
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min;
  let h = 0, s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return [h, s, l];
}
function hslToRgb(h, s, l) {
  h = mod(h, 360);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}
const rgbHex = (c) => "#" + c.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Palette from album art: [A primary glow, B dark tint, C secondary accent].
 * Downsamples the cover to 24x24, buckets pixels by hue weighted by vividness, picks the strongest
 * bucket for A and the strongest hue at least 50° away for C, and clamps S/L so dark text stays
 * readable on A. Returns null when the image is unreadable (CORS-tainted canvas) or near-greyscale.
 */
async function extractPalette(src) {
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;
    await img.decode();
    const N = 24, canvas = document.createElement("canvas");
    canvas.width = canvas.height = N;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, N, N);
    const data = ctx.getImageData(0, 0, N, N).data, BINS = 18, bins = Array.from({ length: BINS }, () => ({ w: 0, h: 0, hx: 0, hy: 0, s: 0, l: 0 }));
    let total = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 200) continue;
      const [h, s, l] = rgbToHsl(data[i], data[i + 1], data[i + 2]);
      if (l < 0.12 || l > 0.93) continue;
      const w = s * s * (1 - Math.abs(2 * l - 1)) + 0.0001, bin = bins[Math.floor(h / (360 / BINS)) % BINS];
      bin.w += w; bin.hx += Math.cos((h * Math.PI) / 180) * w; bin.hy += Math.sin((h * Math.PI) / 180) * w; bin.s += s * w; bin.l += l * w; total += w;
    }
    if (total < 0.4) return null;
    const ranked = bins.filter((b) => b.w > 0).map((b) => ({ w: b.w, h: mod((Math.atan2(b.hy, b.hx) * 180) / Math.PI, 360), s: b.s / b.w, l: b.l / b.w })).sort((x, y) => y.w - x.w);
    const first = ranked[0];
    const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
    const second = ranked.find((b) => hueDist(b.h, first.h) >= 50 && b.w > total * 0.04);
    const A = hslToRgb(first.h, clamp(first.s, 0.72, 0.92), clamp(first.l, 0.62, 0.7));
    const B = hslToRgb(first.h, 0.62, 0.15);
    const cHue = second ? second.h : first.h + 160, cS = second ? second.s : 0.7;
    const C = hslToRgb(cHue, clamp(cS, 0.6, 0.92), clamp(second ? second.l : 0.72, 0.68, 0.8));
    return { A, B, C, S: C };
  } catch (e) { return null; }
}

/* ------------------------------------------------------------------ *
 *  Spotify layer (ported from Beatspace v23)
 *  Playback helpers, library likes, the "Beatspace Favorites" playlist,
 *  playlists, Liked Songs and catalog search. Everything here is
 *  defensive: Spicetify internals vary by client version.
 * ------------------------------------------------------------------ */
let spAlive = true;
const spPlayer = () => (typeof Spicetify !== "undefined" ? Spicetify.Player : null);
const spItem = () => { const p = spPlayer(), d = (p && p.data) || {}; return d.item || d.track || null; };
const itemUri = (x) => x && (x.uri || (x.linked_from && x.linked_from.uri));
const spProgress = () => { try { return Math.max(0, spPlayer().getProgress() || 0) / 1000; } catch (e) { return 0; } }; // SECONDS
const spPlaying = () => { try { return !!spPlayer().isPlaying(); } catch (e) { return false; } };
const spAct = (m, ...a) => { try { const p = spPlayer(); return p && p[m] ? p[m](...a) : undefined; } catch (e) { console.warn("[Beatspace]", m, e); } };
const spAnalysisFor = (u) => { try { return typeof Spicetify.getAudioData === "function" ? Promise.resolve(Spicetify.getAudioData(u)) : Promise.reject(Error("getAudioData unavailable")); } catch (e) { return Promise.reject(e); } };
const isSpotifyUri = (u) => /^spotify:(track|episode):/.test(String(u || ""));
const lsGet = (k, fb) => { try { const v = window.localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
const lsSet = (k, v) => { try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
const fmtClock = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

 const favKey="beatspace-favorites-v1";
 function favorites(){try{return JSON.parse(localStorage.getItem(favKey)||"[]");}catch(e){return[];}}
 function saveFavorites(a){try{localStorage.setItem(favKey,JSON.stringify(a));}catch(e){}}
 function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
 function favorite(uri){return favorites().some(x=>x.uri===uri);}
 function playlistId(x){return x?.id||String(x?.uri||"").split(":").pop();}
 async function spotifyGet(path){const api=Spicetify.CosmosAsync;if(!api?.get)throw Error("Spotify account API unavailable");return await api.get("https://api.spotify.com/v1/"+path);}
 async function spotifyWrite(method,path,body){const api=Spicetify.CosmosAsync,aliases=method==="delete"?["delete","del"]:[method],fn=aliases.map(k=>api?.[k]).find(v=>typeof v==="function");if(typeof fn!=="function")throw Error("Spotify write access is unavailable in this Spicetify session");return await fn.call(api,"https://api.spotify.com/v1/"+path,body||{});}
 const trackId=u=>String(u||"").startsWith("spotify:track:")?String(u).split(":").pop():String(u||"").match(/[A-Za-z0-9]{22}/)?.[0]||"";
 async function saveSpotifyLike(u,liked=true){const id=trackId(u);if(!id)throw Error("This item is not a Spotify track");const uri="spotify:track:"+id;try{await spotifyWrite(liked?"put":"delete","me/library",{uris:[uri]});}catch(e){if(liked)await spotifyWrite("put","me/tracks",{ids:[id]});else await spotifyWrite("delete","me/tracks?ids="+encodeURIComponent(id),{});}}
 async function toggleSpotifyLike(u){const id=trackId(u);if(!id)throw Error("This item is not a Spotify track");let saved=false;try{const state=await spotifyGet("me/library/contains?uris="+encodeURIComponent("spotify:track:"+id));saved=Array.isArray(state)&&!!state[0];}catch(e){const cache=JSON.parse(localStorage.getItem("beatspace-liked-cache-v1")||"[]");saved=cache.includes(u);}await saveSpotifyLike(u,!saved);let cache=[];try{cache=JSON.parse(localStorage.getItem("beatspace-liked-cache-v1")||"[]");}catch(e){}cache=cache.filter(x=>x!==u);if(!saved)cache.push(u);localStorage.setItem("beatspace-liked-cache-v1",JSON.stringify(cache));return !saved;}
 const spotifyFavKey="beatspace-spotify-favorites-playlist-v1";
 async function getFavoritesPlaylist(){let id=localStorage.getItem(spotifyFavKey);if(id)return id;
  const created=await spotifyWrite("post","me/playlists",{name:"Beatspace Favorites",description:"Songs favorited in Beatspace · synced from the game",public:false});
  id=created?.id||created?.uri?.split(":").pop();if(!id)throw Error("Spotify did not return the new playlist ID");localStorage.setItem(spotifyFavKey,id);const legacy=favorites().map(x=>x.uri).filter(Boolean);for(let i=0;i<legacy.length;i+=100){const uris=legacy.slice(i,i+100);try{await spotifyWrite("post","playlists/"+id+"/items",{uris});}catch(e){await spotifyWrite("post","playlists/"+id+"/tracks",{uris});}}return id;
 }
 async function addToSpotifyFavorites(u){const id=await getFavoritesPlaylist(),uri=u.startsWith("spotify:")?u:"spotify:track:"+trackId(u);try{await spotifyWrite("post","playlists/"+id+"/items",{uris:[uri]});}catch(e){await spotifyWrite("post","playlists/"+id+"/tracks",{uris:[uri]});}}
 async function removeFromSpotifyFavorites(u){const id=await getFavoritesPlaylist(),uri=u.startsWith("spotify:")?u:"spotify:track:"+trackId(u);let snap="";try{snap=(await spotifyGet("playlists/"+id)).snapshot_id||"";}catch(e){}const body={items:[{uri}],tracks:[{uri}]};if(snap)body.snapshot_id=snap;try{await spotifyWrite("delete","playlists/"+id+"/items",body);}catch(e){await spotifyWrite("delete","playlists/"+id+"/tracks",body);}}
 function playlistUri(x){return x?.uri||(x?.id?"spotify:playlist:"+x.id:"");}
 function normalizePlaylist(x){const uri=playlistUri(x),id=x?.id||uri.split(":").pop();return{id,uri,name:x?.name||x?.title||x?.metadata?.name||"Untitled playlist",images:Array.isArray(x?.images)?x.images:(x?.imageUrl?[{url:x.imageUrl}]:Array.isArray(x?.metadata?.images)?x.metadata.images:[]),owner:x?.owner?.name||x?.owner?.display_name||""};}
 function flattenRootlist(value,out=[]){const rows=Array.isArray(value)?value:(value?.items||value?.rows||value?.contents||[]);for(const row of rows){if(!row)continue;const type=String(row.type||row.kind||"").toLowerCase(),uri=playlistUri(row);if(type.includes("playlist")||uri.startsWith("spotify:playlist:")){out.push(normalizePlaylist(row));}else if(type.includes("folder")||row.items||row.children){flattenRootlist(row.items||row.children||[],out);}}return out;}
 async function getAllPlaylists(){
  const platform=Spicetify.Platform||{};
  // Prefer Spotify's own library API: it reflects the playlists visible in the desktop client
  // and does not depend on Web API playlist-read scopes.
  if(platform.RootlistAPI?.getContents){
   try{const root=await platform.RootlistAPI.getContents();const rows=flattenRootlist(root);if(rows.length)return rows;}
   catch(e){console.warn("[Beatspace] RootlistAPI failed; trying internal rootlist",e);}
  }
  // Compatibility fallback for clients exposing the older Cosmos rootlist route.
  try{const root=await Spicetify.CosmosAsync.get("sp://core-playlist/v1/rootlist");const rows=flattenRootlist(root);if(rows.length)return rows;}
  catch(e){console.warn("[Beatspace] Cosmos rootlist failed; trying Web API",e);}
  let out=[],offset=0;while(spAlive){const data=await spotifyGet("me/playlists?limit=50&offset="+offset);const rows=data?.items||[];out.push(...rows.map(normalizePlaylist));if(!data?.next||!rows.length)break;offset+=rows.length;}return out;
 }
 function normalizePlaylistTrack(v){const x=v?.item||v?.track||v?.episode||v;if(!x)return null;const uri=x.uri||x.link;if(!uri&&!x.id)return null;const album=x.album||x.albumOfTrack||{};const artists=x.artists||x.artists?.items||x.artists?.map?.(a=>a.artist||a)||[];return{...x,uri:uri||(x.id?"spotify:track:"+x.id:""),name:x.name||x.title||x.metadata?.title||"Unavailable track",artists:Array.isArray(artists)?artists:[],album:{...album,images:Array.isArray(album.images)?album.images:(album.coverArt?.sources||x.albumOfTrack?.coverArt?.sources||[]),coverArt:album.coverArt||x.albumOfTrack?.coverArt},duration_ms:x.duration_ms||x.duration?.milliseconds||x.duration?.totalMilliseconds||0};}
 async function getLikedTracks(){
  const api=Spicetify.Platform?.LibraryAPI;
  for(const method of ["getTracks","getLikedTracks","getContents"]){try{if(typeof api?.[method]==="function"){const r=await api[method]();const rows=r?.items||r?.tracks||r?.contents||r||[];if(Array.isArray(rows))return rows.map(normalizePlaylistTrack).filter(x=>x?.uri);}}catch(e){console.warn("[Beatspace] liked songs API",method,e);}}
  try{let out=[],offset=0;while(spAlive){const d=await spotifyGet(`me/tracks?limit=50&offset=${offset}`),rows=d?.items||[];out.push(...rows.map(normalizePlaylistTrack).filter(x=>x?.uri));if(!d?.next||!rows.length)break;offset+=rows.length;}return out;}catch(e){throw Error("Spotify did not expose your Liked Songs collection in this client session.");}
 }
 async function getPlaylistTracks(id){if(id==="__liked__")return getLikedTracks();const uri=id.startsWith("spotify:")?id:"spotify:playlist:"+id,api=Spicetify.Platform?.PlaylistAPI;
  if(api?.getContents){try{let result;try{result=await api.getContents(uri);}catch(first){result=await api.getContents(id.split(":").pop());}const rows=result?.items||result?.contents||result?.rows||[];const tracks=rows.map(normalizePlaylistTrack).filter(x=>x&&x.uri);if(tracks.length||rows.length===0)return tracks;}catch(e){console.warn("[Beatspace] PlaylistAPI failed; trying Web API",e);}}
  let all=[],offset=0;while(spAlive){const data=await spotifyGet(`playlists/${encodeURIComponent(id.split(":").pop())}/items?limit=50&offset=${offset}`);const rows=data?.items||[];all.push(...rows.map(normalizePlaylistTrack).filter(x=>x&&x.uri));if(!data?.next||!rows.length)break;offset+=rows.length;}return all;
 }
const LIKE_CACHE_KEY = "beatspace-liked-cache-v1";
const RATING_KEY = "beatspace-song-difficulty-v1";
const coverUrlOf = (x) => {
  const c = [x?.album?.images?.[0]?.url, x?.album?.images?.[0]?.uri, x?.album?.coverArt?.sources?.[0]?.url, x?.album?.images?.items?.[0]?.url, x?.images?.[0]?.url, x?.cover, x?.imageUrl, x?.metadata?.image_url, x?.metadata?.image_uri, x?.album?.metadata?.image_url];
  for (const v of c) { if (typeof v === "string" && v.trim()) { if (v.startsWith("spotify:image:")) return "https://i.scdn.co/image/" + v.split(":").pop(); if (v.startsWith("https://")) return v; } }
  return "";
};
const MOTIFS = ["horizon", "sun", "wave", "orbit", "chrome", "mountain", "sunset"];
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/** Real tracks have no hand-picked palette/motif, so derive stable ones for the placeholder cover. */
function decorate(t) {
  if (t.palette) return t;
  const h = hashStr(t.uri || t.title), hue = h % 360, hx = (a, s, l) => rgbHex(hslToRgb(a, s, l));
  t.palette = [hx(hue, 0.85, 0.62), hx(hue + 150, 0.7, 0.5), hx(hue + 260, 0.75, 0.6)];
  t.motif = MOTIFS[(h >>> 9) % MOTIFS.length];
  return t;
}
/** Spotify track (as normalised by normalizePlaylistTrack) -> the shape the UI uses. */
function toTrack(x) {
  const uri = x.uri || (x.id ? "spotify:track:" + x.id : "");
  const artists = (x.artists || []).map((a) => (a && (a.name || (a.profile && a.profile.name))) || "").filter(Boolean).join(", ");
  const ms = Number(x.duration_ms) || 0;
  return decorate({ uri, title: x.name || "Unknown track", artist: artists || "—", album: (x.album && x.album.name) || "", cover: coverUrlOf(x), duration_ms: ms, durationSec: ms / 1000, time: fmtClock(ms / 1000), bpm: 0, genre: "SPOTIFY", difficulty: "NORMAL", sample: false });
}
const PH_FALLBACK = { title: "BEATSPACE", artist: "", album: "", genre: "", palette: ["#ff7ad9", "#4b75d8", "#8fe9ff"], motif: "orbit" };
function placeholderFor(t) { if (!t) return coverFor(PH_FALLBACK, 0); if (!t._ph) t._ph = coverFor(t, 0); return t._ph; }
function trackCover(t) { return (t && t.cover) || placeholderFor(t); }
function setCover(img, t) {
  if (!img) return;
  const want = trackCover(t);
  img.onerror = () => { img.onerror = null; img.src = placeholderFor(t); };
  if (img.getAttribute("src") !== want) img.src = want;
}
const ratings = () => lsGet(RATING_KEY, {});
const saveRating = (u, n) => { const a = ratings(); a[u] = Number(n); lsSet(RATING_KEY, a); };
const likeCache = () => new Set(lsGet(LIKE_CACHE_KEY, []));
const favUris = () => new Set(lsGet(favKey, []).map((x) => x.uri));
async function spotifyIsLiked(u) {
  const id = trackId(u); if (!id) return false;
  try { const s = await spotifyGet("me/library/contains?uris=" + encodeURIComponent("spotify:track:" + id)); return Array.isArray(s) ? !!s[0] : likeCache().has(u); }
  catch (e) { return likeCache().has(u); }
}
async function toggleFavoriteTrack(t, wasOn) {
  const u = t.uri, list = lsGet(favKey, []), on = wasOn === undefined ? list.some((x) => x.uri === u) : !!wasOn;
  if (on) await removeFromSpotifyFavorites(u); else await addToSpotifyFavorites(u);
  const next = list.filter((x) => x.uri !== u);
  if (!on) next.push({ uri: u, name: t.title, artist: t.artist, cover: t.cover });
  lsSet(favKey, next);
  return !on;
}
async function searchTracks(q) {
  const d = await spotifyGet("search?type=track&limit=10&q=" + encodeURIComponent(q)); // Search max limit is 10 (Feb 2026 API change)
  return (d?.tracks?.items || []).filter(Boolean).map(normalizePlaylistTrack).filter(Boolean).map(toTrack);
}


/* ------------------------------------------------------------------ *
 *  Styles
 * ------------------------------------------------------------------ */
const BS_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,500;0,700;0,800;1,700;1,800;1,900&display=swap');
.bsx{position:relative;width:100%;height:100%;min-height:560px;overflow:hidden;background:#0a0714;color:#fff;font-family:'Montserrat',system-ui,-apple-system,'Segoe UI',sans-serif;font-style:italic;font-weight:700;user-select:none;-webkit-user-select:none;isolation:isolate}
.bsx *{box-sizing:border-box}
.bsx button{font-family:inherit;font-style:inherit;font-weight:inherit;color:inherit;cursor:pointer}
.bsx button:focus-visible,.bsx [tabindex]:focus-visible,.bsx input:focus-visible{outline:3px solid #fff;outline-offset:3px;border-radius:inherit}
.bsx .fit{position:absolute;left:0;top:0;width:${DESIGN_W}px;height:${DESIGN_H}px;transform-origin:0 0;overflow:hidden;
  --A:#ff7ad9;--Ar:255,122,217;--B:#2a0a52;--Br:42,10,82;--C:#8fe9ff;--Cr:143,233,255;--S:#b07bff;--Sr:176,123,255;--ink:#1a1030;--void:#0a0714}
.bsx .stage{position:absolute;inset:0;background:radial-gradient(ellipse at 70% 10%,rgba(var(--Ar),.19) 0,transparent 55%),radial-gradient(ellipse at 0% 100%,rgba(var(--Cr),.13) 0,transparent 50%),linear-gradient(180deg,#0e0a1e,var(--void));overflow:hidden}
.bsx .stage .tint{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 60%,rgba(var(--Br),.85),transparent 70%);opacity:.8}
.bsx .stage .persp{position:absolute;inset:0;perspective:1000px;perspective-origin:50% 360px}
.bsx .stage .bloom{position:absolute;left:120px;top:150px;width:1200px;height:420px;background:radial-gradient(ellipse,rgba(var(--Ar),.33),transparent 68%);filter:blur(30px)}
.bsx .stage .eqwall{position:absolute;left:0;top:500px;width:${DESIGN_W}px;height:0;transform-style:preserve-3d}
.bsx .stage .bar{position:absolute;left:calc(50% - 26px);bottom:0;width:52px;height:140px;transform-origin:50% 100%;
  background:linear-gradient(0deg,var(--A),rgba(var(--Ar),.1));
  -webkit-mask-image:repeating-linear-gradient(0deg,#000 0 20px,transparent 20px 26px);mask-image:repeating-linear-gradient(0deg,#000 0 20px,transparent 20px 26px)}
.bsx .stage .disc{position:absolute;left:-180px;top:-121px;width:1800px;height:1800px;transform:translateZ(-500px) rotateX(72deg);
  -webkit-mask-image:radial-gradient(circle,#000 0,#000 40%,transparent 69%);mask-image:radial-gradient(circle,#000 0,#000 40%,transparent 69%);background:radial-gradient(circle,rgba(var(--Ar),.19),transparent 66%)}
.bsx .stage .rings{position:absolute;inset:0;border-radius:50%;background:repeating-radial-gradient(circle,var(--A) 0 4px,transparent 4px 90px);opacity:.9;will-change:opacity}
.bsx .stage .spokes{position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(rgba(var(--Sr),.73) 0 .45deg,transparent .45deg 7.5deg);opacity:.75;animation:bsSpin 240s linear infinite}
.bsx .stage .fog{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,7,20,.55),rgba(10,7,20,.1) 40%,rgba(10,7,20,.55));transition:opacity .6s}
.bsx[data-screen="start"] .stage .fog{background:linear-gradient(180deg,rgba(26,10,58,0) 45%,rgba(26,10,58,.75))}
.bsx .stage .bokeh{position:absolute;border-radius:50%;opacity:0;transition:opacity .8s;animation:bsFloat 9s ease-in-out infinite}
.bsx[data-screen="start"] .stage .bokeh{opacity:1}
.bsx .stage .streak{position:absolute;left:-10%;top:30%;width:120%;height:170px;transform:rotate(-8deg);background:linear-gradient(90deg,transparent,rgba(var(--Ar),.4),rgba(255,178,230,.33),transparent);filter:blur(30px);opacity:0;transition:opacity .8s}
.bsx[data-screen="start"] .stage .streak{opacity:1}
@keyframes bsSpin{to{transform:rotate(360deg)}}
@keyframes bsFloat{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-22px) scale(1.04)}}
@keyframes bsTwinkle{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.1)}}
@keyframes bsPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}

/* ---- screens + router transitions ---- */
.bsx .screen{position:absolute;inset:0;z-index:3;transition:transform .55s cubic-bezier(.65,0,.35,1),opacity .45s ease;will-change:transform,opacity}
.bsx .screen[data-pos="active"]{transform:none;opacity:1;visibility:visible}
.bsx .screen[data-pos="left"]{transform:translateX(-14%);opacity:0;visibility:hidden;pointer-events:none;transition:transform .55s cubic-bezier(.65,0,.35,1),opacity .45s ease,visibility 0s .55s}
.bsx .screen[data-pos="right"]{transform:translateX(14%);opacity:0;visibility:hidden;pointer-events:none;transition:transform .55s cubic-bezier(.65,0,.35,1),opacity .45s ease,visibility 0s .55s}

/* ---- shared pills ---- */
.bsx .pill{height:52px;padding:0 26px;border-radius:26px;border:3px solid var(--A);background:rgba(16,11,30,.92);color:var(--A);font-weight:900;font-size:19px;display:flex;align-items:center;gap:10px;box-shadow:2px 0 0 #ff3b6e66,-2px 0 0 #38d6ff66;transition:transform .15s,box-shadow .2s}
.bsx .pill:hover{transform:translateY(-2px)}
.bsx .pill svg{flex:none}

/* ---- START ---- */
.bsx .start .sparkle{position:absolute;animation:bsTwinkle 2.4s ease-in-out infinite}
.bsx .start .logo{position:absolute;left:0;right:0;top:250px;text-align:center;animation:bsPulse 2.2s ease-in-out infinite}
.bsx .start .logo h1{margin:0;font-weight:900;font-style:italic;font-size:150px;line-height:1;letter-spacing:-4px;color:#fff;text-shadow:0 0 18px #ffffffcc,0 0 56px rgba(var(--Ar),.67),0 0 110px rgba(var(--Sr),.53)}
.bsx .start .logo p{margin:18px 0 0;font-weight:700;font-size:22px;letter-spacing:12px;color:#ffe0f6;text-shadow:0 0 14px rgba(var(--Ar),.53)}
.bsx .start .btns{position:absolute;left:0;right:0;top:640px;display:flex;justify-content:center;align-items:center;gap:18px}
.bsx .btn-start{height:68px;padding:0 54px;border-radius:34px;display:flex;align-items:center;gap:14px;background:#ffd21f;color:var(--ink);font-weight:900;font-size:30px;border:4px solid #1a0a3a;box-shadow:0 0 40px #ffd21f88,inset 0 3px 0 rgba(255,255,255,.6);transition:transform .15s}
.bsx .btn-opts{height:68px;padding:0 34px;border-radius:34px;display:flex;align-items:center;gap:12px;background:rgba(26,10,58,.7);color:#ffd21f;font-weight:900;font-size:22px;border:4px solid #ffd21f;transition:transform .15s}
.bsx .btn-start:hover,.bsx .btn-opts:hover{transform:translateY(-3px) scale(1.03)}
.bsx .start .hint{position:absolute;right:56px;bottom:40px;display:flex;align-items:center;gap:14px;font-size:22px;color:#fff;text-shadow:0 0 14px #ffffff88}
.bsx .start .hint i{width:36px;height:36px;border-radius:50%;border:2.5px solid #fff;display:grid;place-items:center;font-size:18px;font-weight:800;font-style:normal}

/* ---- SELECT ---- */
.bsx .select{display:flex;flex-direction:column}
.bsx .select header{height:76px;flex:none;padding:16px 48px 0;display:flex;align-items:center;gap:18px;position:relative;z-index:3}
.bsx .lvl{position:relative;width:300px;height:48px;border-radius:24px;border:3px solid var(--A);background:rgba(16,11,30,.9);display:flex;align-items:center;box-shadow:0 0 0 2px #0a0714,2px 0 0 3px #ff3b6e55,-2px 0 0 3px #38d6ff55}
.bsx .lvl .av{width:48px;height:48px;margin-left:-3px;margin-top:-3px;border-radius:50%;border:3px solid var(--A);background:radial-gradient(circle at 35% 30%,var(--C),var(--A) 55%,var(--B));box-sizing:content-box;flex:none}
.bsx .lvl .tx{margin-left:12px;font-weight:900;font-size:19px;letter-spacing:.5px;color:var(--A)}
.bsx .lvl .tx b{color:#fff;font-weight:900}
.bsx .lvl .xp{margin:0 16px 0 12px;flex:1;height:10px;border-radius:5px;background:#2a2142;overflow:hidden}
.bsx .lvl .xp i{display:block;height:100%;background:linear-gradient(90deg,var(--A),var(--C));transition:width .5s}
.bsx .tabs{display:flex;gap:8px;margin-left:20px}
.bsx .tab{height:44px;padding:0 24px;border-radius:22px;border:3px solid var(--A);background:rgba(16,11,30,.9);color:var(--A);font-weight:900;font-size:16px;letter-spacing:.5px;transition:background .3s,color .3s}
.bsx .tab[aria-pressed="true"]{border-color:#0a0714;background:var(--A);color:var(--ink);box-shadow:0 0 22px rgba(var(--Ar),.47)}
.bsx .searchwrap{margin-left:auto;display:flex;align-items:center;gap:10px}
.bsx .searchwrap input{width:0;opacity:0;height:44px;border-radius:22px;border:3px solid var(--A);background:rgba(16,11,30,.95);color:#fff;font:inherit;font-size:16px;padding:0;transition:width .3s,opacity .3s,padding .3s}
.bsx .searchwrap.open input{width:260px;opacity:1;padding:0 18px}
.bsx .iconbtn{width:48px;height:48px;border-radius:50%;border:3px solid var(--A);background:rgba(16,11,30,.9);color:var(--A);display:grid;place-items:center;padding:0}
.bsx .select main{flex:1;min-height:0;padding:6px 48px 0;display:flex;gap:36px;position:relative;z-index:3}
.bsx .wheel{width:586px;flex:none;position:relative;height:590px}
.bsx .row{position:absolute;left:0;right:0;height:66px;padding:0 16px 0 10px;display:flex;align-items:center;gap:14px;border-radius:22px;border:3px solid rgba(255,255,255,.14);background:rgba(18,12,34,.86);color:#fff;transform-origin:left center;transition:all .4s cubic-bezier(.65,0,.35,1)}
.bsx .row.sel{border-color:#0a0714;background:linear-gradient(180deg,var(--A),rgba(var(--Ar),.9));box-shadow:0 0 30px rgba(var(--Ar),.53),inset 0 3px 0 rgba(255,255,255,.5)}
.bsx .row .rcover{width:46px;height:46px;flex:none;border-radius:50%;border:3px solid rgba(255,255,255,.3);overflow:hidden;display:block}
.bsx .row.sel .rcover{border-color:var(--ink)}
.bsx .row .rcover img{width:100%;height:100%;display:block;object-fit:cover}
.bsx .row .rtxt{flex:1;min-width:0;text-align:left;display:flex;flex-direction:column;gap:3px}
.bsx .row .rt{font-size:20px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bsx .row .ra{font-size:13px;color:#bdb3dc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bsx .row.sel .rt{color:var(--ink)}.bsx .row.sel .ra{color:#3a2a5c}
.bsx .empty{position:absolute;left:0;right:0;top:250px;text-align:center;font-size:20px;color:#bdb3dc;padding:0 30px}
.bsx .cardwrap{flex:1;min-width:0;height:590px;position:relative}
.bsx .cardwrap.dim{opacity:.35;pointer-events:none}
.bsx .shell{position:absolute;left:0;right:0;top:42px;bottom:40px;border-radius:38px;background:linear-gradient(180deg,var(--A),rgba(var(--Ar),.9));box-shadow:0 0 0 4px #0a0714,0 0 50px rgba(var(--Ar),.33),inset 0 3px 0 rgba(255,255,255,.55)}
.bsx .abs{position:absolute}
.bsx .ctitle{left:34px;top:50px;right:170px;font-weight:900;font-size:34px;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:360px}
.bsx .cartist{left:300px;top:96px;font-weight:800;font-size:20px;color:var(--ink);white-space:nowrap;max-width:420px;overflow:hidden;text-overflow:ellipsis}
.bsx .cartist span{font-weight:500;font-size:15px}
.bsx .diffring{right:14px;top:0;width:132px;height:132px}
.bsx .diffring .lbl{position:absolute;left:-118px;top:46px;font-weight:800;font-size:15px;letter-spacing:1px;color:var(--ink)}
.bsx .diffring .lv{position:absolute;inset:0;display:grid;place-items:center;font-weight:900;font-size:44px;color:#fff;padding-right:2px}
.bsx .cbody{left:14px;right:14px;top:138px;bottom:54px;border-radius:28px;background:linear-gradient(160deg,#241a36,#150f24);box-shadow:inset 0 0 0 2px #ffffff10}
.bsx .bigcover{left:30px;top:130px;width:262px;height:262px;border-radius:26px;border:5px solid var(--A);overflow:hidden;box-shadow:0 0 0 3px #0a0714,0 0 34px rgba(var(--Ar),.55);background:#0a0714}
.bsx .bigcover img{width:100%;height:100%;display:block;object-fit:cover}
.bsx .bigcover:after{content:"";position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.28),transparent 35%)}
.bsx .genre{left:34px;top:406px;width:258px;font-size:14px;color:#c9bfe6;line-height:1.5}
.bsx .genre span{color:var(--C)}
.bsx .rankblk{left:316px;top:158px;width:200px}
.bsx .rankhex{position:relative;width:150px;height:166px;margin-left:10px}
.bsx .rankblk .acc{text-align:right;font-weight:800;font-size:15px;color:#c9bfe6;margin-top:2px}
.bsx .rankblk .sc{text-align:right;font-size:15px;color:#fff}
.bsx .rankblk .sc b{font-weight:900;font-size:25px;color:var(--A)}
.bsx .ticks{display:flex;gap:3px;margin-top:10px;height:30px;align-items:flex-end}
.bsx .ticks span{flex:1;border-radius:2px;background:#3a2f55;transition:background .4s}
.bsx .ticks span.on{background:var(--A)}
.bsx .ctrls{right:30px;top:150px;width:176px;display:flex;flex-direction:column;align-items:center;gap:12px}
.bsx .favcol{align-self:flex-end;display:flex;gap:6px;margin-right:2px}
.bsx .favcol button{width:30px;height:30px;border:0;background:none;display:grid;place-items:center;padding:0;color:#6f6590;transition:color .2s,transform .15s}
.bsx .favcol button:hover{transform:scale(1.15)}
.bsx .favcol button.on{color:#ff4f7b}
.bsx .favcol button.qon{color:var(--C)}
.bsx .diffsel{width:100%;height:42px;border-radius:21px;border:3px solid var(--A);display:flex;align-items:center;justify-content:space-between;padding:0 6px;background:rgba(10,7,20,.6)}
.bsx .diffsel button{width:28px;height:28px;border:0;background:none;color:var(--A);display:grid;place-items:center;padding:0}
.bsx .diffsel span{font-weight:900;font-size:17px;color:var(--A)}
.bsx .playbtn{width:100%;height:56px;border-radius:28px;border:3px solid #0a0714;background:var(--A);color:var(--ink);font-weight:900;font-size:26px;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 0 28px rgba(var(--Ar),.53),inset 0 3px 0 rgba(255,255,255,.55);transition:transform .15s}
.bsx .playbtn:hover{transform:translateY(-2px) scale(1.03)}
.bsx .durtab{right:56px;bottom:0;height:46px;padding:0 26px;border-radius:0 0 24px 24px;background:var(--A);box-shadow:0 0 0 4px #0a0714;display:flex;align-items:center;gap:14px;font-weight:800;font-size:15px;color:var(--ink);letter-spacing:.5px}
.bsx .durtab b{font-size:22px;font-weight:900}
.bsx .select footer{height:88px;flex:none;padding:0 48px 8px;display:flex;align-items:center;gap:14px;position:relative;z-index:3}
.bsx .mini{margin-left:auto;width:640px;height:56px;border-radius:28px;border:3px solid #ffffff22;background:rgba(16,11,30,.92);display:flex;align-items:center;gap:14px;padding:0 10px 0 8px}
.bsx .mini .mc{width:40px;height:40px;border-radius:50%;flex:none;overflow:hidden}
.bsx .mini .mc img{width:100%;height:100%;object-fit:cover;display:block}
.bsx .mini .mt{width:150px;min-width:0}
.bsx .mini .mt b{display:block;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bsx .mini .mt small{display:block;font-size:11px;font-weight:700;color:#bdb3dc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bsx .mini .prog{flex:1;display:flex;align-items:center;gap:8px;font-size:11px;color:#bdb3dc}
.bsx .mini .pbar{flex:1;height:8px;border-radius:4px;background:#2a2142;overflow:hidden}
.bsx .mini .pbar i{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--A),var(--C))}
.bsx .mini button{width:36px;height:36px;border-radius:50%;border:0;background:#2a2142;color:#fff;display:grid;place-items:center;padding:0}
.bsx .mini button.main{width:40px;height:40px;background:var(--A);color:var(--ink)}

/* ---- OPTIONS ---- */
.bsx .options h2{position:absolute;left:96px;top:70px;margin:0;font-weight:900;font-size:54px;letter-spacing:-1px;color:#ff7ad9;text-shadow:2px 0 #ff3b6e66,-2px 0 #38d6ff66}
.bsx .options .uline{position:absolute;left:96px;top:140px;width:150px;height:5px;border-radius:3px;background:#ff7ad9}
.bsx .options .list{position:absolute;left:96px;top:190px;width:760px;display:flex;flex-direction:column}
.bsx .orow{display:flex;align-items:center;height:68px;border-bottom:2px solid #ff7ad966;border-radius:6px}
.bsx .orow:last-child{border-bottom:0}
.bsx .orow .ol{flex:1;font-weight:800;font-size:28px;color:#ff7ad9;text-align:left;border:0;background:none;padding:0}
.bsx .orow[data-focus="1"],.bsx .orow:focus-visible{background:linear-gradient(90deg,rgba(255,122,217,.14),transparent)}
.bsx .orow .circ{width:36px;height:36px;border-radius:50%;border:3px solid #ff7ad9;background:none;color:#ff7ad9;display:grid;place-items:center;padding:0}
.bsx .orow .lang{width:130px;text-align:center;font-weight:800;font-size:24px;color:#fff}
.bsx .orow .vol{display:flex;align-items:flex-end;gap:7px;height:40px}
.bsx .orow .vol button{width:22px;border:0;padding:0;background:#4a2a45;border-radius:2px;transform:skewX(-14deg)}
.bsx .orow .vol button.on{background:#ff7ad9}
.bsx .orow .tg{min-width:96px;height:44px;border-radius:22px;border:3px solid #ff7ad9;background:rgba(16,11,30,.9);color:#ff7ad9;font-weight:900;font-size:20px}
.bsx .orow .tg.on{border-color:#0a0714;background:#ff7ad9;color:var(--ink);box-shadow:0 0 22px #ff7ad977}
.bsx .options .back{position:absolute;left:96px;bottom:56px;border-color:#ff7ad9;color:#ff7ad9}

/* ---- GAME + RESULTS (integration seam) ---- */
.bsx .game .gwrap,.bsx .results .gwrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;text-align:center;padding:0 160px}
.bsx .game .gslot{position:absolute;inset:0}
.bsx .gcover{width:200px;height:200px;border-radius:26px;border:5px solid var(--A);overflow:hidden;box-shadow:0 0 0 3px #0a0714,0 0 34px rgba(var(--Ar),.55)}
.bsx .gcover img{width:100%;height:100%;object-fit:cover;display:block}
.bsx .gtitle{font-weight:900;font-size:44px;color:#fff;text-shadow:0 0 30px rgba(var(--Ar),.6)}
.bsx .gsub{font-size:20px;color:#bdb3dc}
.bsx .gnote{font-size:18px;font-weight:700;color:var(--A);border:3px dashed rgba(var(--Ar),.6);border-radius:20px;padding:14px 26px;background:rgba(16,11,30,.8)}
.bsx .chips{display:flex;gap:10px;justify-content:center}
.bsx .chip{font-size:14px;font-weight:800;padding:6px 14px;border-radius:16px;border:2px solid rgba(255,255,255,.25);color:#bdb3dc}
.bsx .gback{position:absolute;left:48px;bottom:40px}
.bsx .bigscore{font-weight:900;font-size:84px;color:var(--A);text-shadow:0 0 40px rgba(var(--Ar),.6)}


/* ---- V28 additions: source picker, toast, star, results controls, scrolling options ---- */
.bsx .srcbtn{height:44px;max-width:300px;padding:0 20px;margin-left:14px;border-radius:22px;border:3px solid var(--A);background:rgba(16,11,30,.9);color:var(--A);font-weight:900;font-size:15px;display:flex;align-items:center;gap:8px;white-space:nowrap;transition:background .3s,color .3s}
.bsx .srcbtn span{overflow:hidden;text-overflow:ellipsis}
.bsx .srcbtn[aria-expanded="true"]{background:var(--A);color:var(--ink);border-color:#0a0714}
.bsx .srcmenu{position:absolute;left:48px;top:84px;width:470px;max-height:560px;overflow-y:auto;padding:8px;border-radius:22px;border:3px solid var(--A);background:rgba(16,11,30,.97);z-index:20;display:none;box-shadow:0 0 40px rgba(var(--Ar),.3);scrollbar-width:thin}
.bsx .srcmenu.open{display:block}
.bsx .srcitem{width:100%;display:flex;align-items:center;gap:12px;padding:8px 10px;border:0;border-radius:14px;background:none;color:#fff;font-weight:800;font-size:17px;text-align:left}
.bsx .srcitem img{width:40px;height:40px;border-radius:8px;object-fit:cover;flex:none;background:#2a2142}
.bsx .srcitem span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bsx .srcitem:hover,.bsx .srcitem:focus-visible{background:rgba(var(--Ar),.18)}
.bsx .srcitem.active{background:rgba(var(--Ar),.3)}
.bsx .srcnote{padding:14px;color:#bdb3dc;font-size:16px}
.bsx .toast{position:absolute;left:50%;bottom:104px;transform:translateX(-50%) translateY(12px);opacity:0;pointer-events:none;z-index:40;padding:12px 28px;border-radius:26px;border:3px solid var(--A);background:rgba(16,11,30,.96);font-weight:800;font-size:18px;color:#fff;max-width:1000px;text-align:center;transition:opacity .25s,transform .25s}
.bsx .toast.show{opacity:1;transform:translateX(-50%)}
.bsx .favcol{position:relative;z-index:3}
.bsx .favcol button.fon{color:#ffd166}
.bsx .favcol button:disabled{opacity:.45}
.bsx .results .rbtns{display:flex;gap:14px;justify-content:center;margin-top:6px}
.bsx .results .rate{display:flex;gap:2px;justify-content:center;align-items:center}
.bsx .results .rate button{background:none;border:0;padding:0 4px;font-size:40px;line-height:1;color:#ffd166}
.bsx .results .rate small{font-size:14px;color:#bdb3dc;margin-left:10px;letter-spacing:2px}
.bsx .options .list{max-height:500px;overflow-y:auto;overflow-x:hidden;padding-right:12px;scrollbar-width:thin;scrollbar-color:#ff7ad9 transparent}
.bsx .options .list>*{flex:none}
.bsx .orow .lang{white-space:nowrap}
.bsx .osec{height:52px;display:flex;align-items:flex-end;padding-bottom:6px;font-weight:900;font-size:16px;letter-spacing:6px;color:#bdb3dc;border-bottom:2px solid #ff7ad966}
.bsx .orow input[type=color]{width:64px;height:40px;border:3px solid #ff7ad9;border-radius:12px;background:none;padding:2px;cursor:pointer}
.bsx .game.hasgame .gback{display:none}
.bsx[data-screen="game"] .stage{visibility:hidden;transition:visibility 0s .6s}

/* ---- V29 additions ---- */
.bsx .select header{padding-right:104px}
.bsx .fsbtn{position:absolute;top:18px;right:30px;z-index:35;width:44px;height:44px;border-radius:22px;border:3px solid var(--A);background:rgba(16,11,30,.92);color:var(--A);display:grid;place-items:center;padding:0;transition:background .3s,color .3s,transform .15s}
.bsx .fsbtn:hover{transform:scale(1.08)}
.bsx .fsbtn[aria-pressed="true"]{background:var(--A);color:var(--ink);border-color:#0a0714}
.bsx[data-screen="game"] .fsbtn{display:none}
.bsx .srcrow{display:flex;align-items:center;gap:4px}
.bsx .srcrow .srcitem{flex:1;min-width:0}
.bsx .srcstar{width:38px;height:38px;border:0;background:none;color:#6f6590;display:grid;place-items:center;flex:none;padding:0;transition:color .2s,transform .15s}
.bsx .srcstar:hover{transform:scale(1.15)}
.bsx .srcstar.on{color:#ffd166;filter:drop-shadow(0 0 6px #ffd166aa)}
.bsx .favcol button.fon{color:#ffd166;filter:drop-shadow(0 0 6px #ffd166aa)}
.bsx .screen.ready[data-pos="left"],.bsx .screen.ready[data-pos="right"]{transform:none}
.bsx .ready .rd-title{position:absolute;left:0;right:0;top:40px;padding:0 180px;text-align:center;font-weight:900;font-size:46px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 0 30px rgba(var(--Ar),.6)}
.bsx .ready .rd-artist{position:absolute;left:0;right:0;top:106px;padding:0 180px;text-align:center;font-size:22px;font-weight:700;color:#bdb3dc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bsx .ready .rd-cover{position:absolute;left:520px;top:160px;width:400px;height:400px;border-radius:30px;border:6px solid var(--A);overflow:hidden;box-shadow:0 0 0 3px #0a0714,0 0 60px rgba(var(--Ar),.55);background:#0a0714;will-change:transform}
.bsx .ready .rd-cover img{width:100%;height:100%;object-fit:cover;display:block}
.bsx .ready .rd-cover:after{content:"";position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.28),transparent 35%)}
.bsx .ready .rd-col{position:absolute;top:170px;width:380px;display:flex;flex-direction:column;align-items:center;gap:14px}
.bsx .ready .rd-left{left:70px}.bsx .ready .rd-right{right:70px}
.bsx .ready .rd-ring{position:relative;width:132px;height:132px}
.bsx .ready .rd-ring .lv{position:absolute;inset:0;display:grid;place-items:center;font-weight:900;font-size:44px;color:#fff}
.bsx .ready .rd-ring .lbl{position:absolute;left:-118px;top:46px;font-weight:800;font-size:15px;letter-spacing:1px;color:#fff}
.bsx .ready .diffsel{width:220px}
.bsx .ready .rd-stats{width:100%;display:flex;flex-direction:column;gap:6px;margin-top:6px}
.bsx .ready .rd-stats div{display:flex;justify-content:space-between;padding:8px 16px;border-radius:14px;background:rgba(16,11,30,.7);border:2px solid rgba(255,255,255,.12);font-size:15px}
.bsx .ready .rd-stats span{color:#bdb3dc;font-weight:700;letter-spacing:1px;font-size:13px;align-self:center}
.bsx .ready .rd-stats b{color:var(--A);font-weight:900}
.bsx .ready .rd-how{font-size:13px;color:#8f84b3;text-align:center}
.bsx .ready .rd-best{font-size:17px;color:#fff}.bsx .ready .rd-best span{color:#bdb3dc;font-weight:700}.bsx .ready .rd-best b{color:var(--A);font-size:26px}
.bsx .ready .rd-actions{position:absolute;left:520px;top:590px;width:400px;display:flex;flex-direction:column;gap:12px}
.bsx .ready .rd-play{height:64px;font-size:30px}
.bsx .ready .rd-challenge{height:62px;border-radius:31px;border:3px solid #ff4f7b;background:rgba(16,11,30,.92);color:#ff4f7b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0 18px;transition:background .25s,color .25s}
.bsx .ready .rd-challenge b{font-size:17px;letter-spacing:1px}.bsx .ready .rd-challenge small{font-size:11px;font-weight:700;opacity:.85}
.bsx .ready .rd-challenge[aria-pressed="true"]{background:#ff4f7b;color:#fff;border-color:#0a0714;box-shadow:0 0 26px #ff4f7b88}
.bsx .ready .rd-back{position:absolute;left:48px;bottom:40px}
.bsx .ready .rd-opts{position:absolute;left:208px;bottom:40px}

/* ---- V30 additions ---- */
.bsx .start .logo{top:84px}
.bsx .logomark{width:260px;height:154px;margin:0 auto 10px}
.bsx .logomark svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 16px rgba(var(--Ar),.6))}

@media (prefers-reduced-motion:reduce){
  .bsx *,.bsx *:before,.bsx *:after{animation:none!important}
  .bsx .screen,.bsx .row{transition-duration:.01ms!important}
}
`;

/* ------------------------------------------------------------------ *
 *  Icons
 * ------------------------------------------------------------------ */
const ICON = {
  play: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 3l16 9-16 9z"/></svg>`,
  pause: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>`,
  menu: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>`,
  back: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5v16h5M9 12h12M16 7l5 5-5 5"/></svg>`,
  left: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>`,
  right: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>`,
  search: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/></svg>`,
  heart: `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-8-5.6-8-11.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 3.8C20 15.4 12 21 12 21z"/></svg>`,
  expand: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`,
  star: `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.6 6.1 20.8l1.2-6.5L2.5 9.7l6.6-.9z"/></svg>`,
  plus: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>`,
  prev: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h2.5v14H6zM20 5v14L9 12z"/></svg>`,
  next: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.5 5H18v14h-2.5zM4 5v14l11-7z"/></svg>`,
  sparkle: (s, left, top, delay, dur) => `<svg class="sparkle" width="${s}" height="${s}" viewBox="0 0 24 24" style="left:${left}px;top:${top}px;animation-delay:${delay}s;animation-duration:${dur}s" aria-hidden="true"><path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" fill="#fff"/></svg>`
};

/* ------------------------------------------------------------------ *
 *  Mount
 * ------------------------------------------------------------------ */
function mount(root) {
  /* ---------- state ---------- */
  let settings = Object.assign({}, DEFAULT_SETTINGS, loadJSON(SETTINGS_KEY, DEFAULT_SETTINGS));
  spAlive = true;
  let save = loadJSON(SAVE_KEY, { scores: {}, queue: [] });
  if (!save.scores) save.scores = {};
  delete save.liked; // V27 kept liked songs as sample-list indices; likes now live in your Spotify library
  save.queue = Array.isArray(save.queue) ? save.queue.filter((x) => x && typeof x === "object" && x.uri).map(decorate) : []; // queue holds track objects, not indices
  save.completed = Array.isArray(save.completed) ? save.completed.filter((x) => x && typeof x === "object" && x.uri).map(decorate) : []; // finished songs, newest first
  if (typeof save.home !== "string") save.home = ""; // playlist to open on launch
  save.likes = Array.isArray(save.likes) ? save.likes.filter((x) => x && typeof x === "object" && x.uri).map(decorate) : []; // songs hearted inside Beatspace (not Spotify Liked Songs)
  if (!save.last || typeof save.last !== "object") save.last = null; // last selected song, so coming back to the app doesn't jump to track 1
  const persistSave = () => saveJSON(SAVE_KEY, JSON.parse(JSON.stringify(save, (k, v) => (k === "_ph" ? undefined : v))));
  const persistSettings = () => saveJSON(SETTINGS_KEY, settings);
  // one-time import of v23 gameplay settings
  let v23Diff = null;
  if (!lsGet("beatspace.migrated.v23", false)) {
    const old = lsGet(V23_KEY, null);
    if (old && typeof old === "object") {
      Object.keys(DEFAULT_SETTINGS).forEach((k) => { if (k !== "lang" && k !== "music" && k !== "sfx" && k !== "hud" && k !== "pts" && k !== "art" && old[k] !== undefined) settings[k] = old[k]; });
      if (old.albumBackground) settings.backgroundMode = "album";
      if (V23_DIFFS[old.difficulty] !== undefined) v23Diff = V23_DIFFS[old.difficulty];
      persistSettings();
    }
    lsSet("beatspace.migrated.v23", true);
  }

  const state = { screen: "start", prev: "start", optionsReturn: "start", tab: "all", query: "", sel: 0, diff: v23Diff === null ? 1 : v23Diff, searchOpen: false, srcOpen: false, source: { id: "", name: "" }, preview: false, game: null, lastResult: null };
  const T = (key, vars) => {
    let s = (I18N[key] && (I18N[key][settings.lang] || I18N[key][0])) || key;
    if (vars) Object.keys(vars).forEach((k) => { s = s.replace(`{${k}}`, vars[k]); });
    return s;
  };
  const paletteCache = new Map();
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- DOM ---------- */
  root.innerHTML = "";
  root.style.cssText = "height:100%;min-height:560px;width:100%;";
  const app = document.createElement("div");
  app.className = "bsx";
  app.dataset.screen = "start";
  app.innerHTML = `<style>${BS_CSS}</style><div class="fit">
    <div class="stage" aria-hidden="true">
      <div class="tint"></div>
      <div class="streak"></div>
      <div class="persp">
        <div class="bloom"></div>
        <div class="eqwall"></div>
        <div class="disc"><div class="rings"></div><div class="spokes"></div></div>
      </div>
      <div class="bokeh" style="left:96px;top:96px;width:110px;height:110px;background:radial-gradient(circle,#ffffff55,rgba(var(--Ar),.2) 60%,transparent 70%)"></div>
      <div class="bokeh" style="left:1180px;top:150px;width:150px;height:150px;background:radial-gradient(circle,#ffffff40,#ff9fe033 60%,transparent 70%);animation-direction:reverse;animation-duration:11s"></div>
      <div class="bokeh" style="left:300px;top:560px;width:180px;height:180px;background:radial-gradient(circle,#ffffff33,#ff6fc633 60%,transparent 70%);animation-duration:13s"></div>
      <div class="bokeh" style="left:1020px;top:520px;width:120px;height:120px;background:radial-gradient(circle,#ffffff44,#b07bff33 60%,transparent 70%);animation-direction:reverse;animation-duration:10s"></div>
      <div class="fog"></div>
    </div>

    <section class="screen start" data-screen-id="start" data-pos="active" aria-label="Beatspace start">
      ${ICON.sparkle(30, 236, 268, 0, 2.4)}${ICON.sparkle(22, 1180, 312, 0.6, 3)}${ICON.sparkle(18, 520, 230, 1.1, 2.8)}${ICON.sparkle(24, 900, 236, 0.2, 3.4)}
      <div class="logo"><div class="logomark" data-bind="logomark"></div><h1>BEATSPACE</h1><p data-t="tagline"></p></div>
      <div class="btns">
        <button class="btn-start" data-act="start">${ICON.play(28)}<span data-t="start"></span></button>
        <button class="btn-opts" data-act="options">${ICON.menu(24)}<span data-t="options"></span></button>
      </div>
      <div class="hint"><span data-t="hint"></span></div>
    </section>

    <section class="screen select" data-screen-id="select" data-pos="right" aria-label="Song select">
      <header>
        <div class="lvl" aria-label="Player level"><div class="av"></div><div class="tx">LVL <b data-bind="lvl">1</b></div><div class="xp"><i data-bind="xp"></i></div></div>
        <nav class="tabs" aria-label="Song list">
          <button class="tab" data-tab="all" aria-pressed="true" data-t="all"></button>
          <button class="tab" data-tab="queue" aria-pressed="false" data-t="queue"></button>
          <button class="tab" data-tab="liked" aria-pressed="false" data-t="liked"></button>
          <button class="tab" data-tab="done" aria-pressed="false" data-t="completed"></button>
        </nav>
        <button class="srcbtn" data-act="source" aria-haspopup="listbox" aria-expanded="false" aria-label="Playlist"><span data-bind="srcname"></span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>
        <div class="searchwrap"><input type="text" data-bind="search" aria-label="Search songs" autocomplete="off"><button class="iconbtn" data-act="search" aria-label="Search songs" aria-expanded="false">${ICON.search}</button></div>
      </header>
      <div class="srcmenu" data-bind="srcmenu" role="listbox" aria-label="Playlists"></div>
      <main>
        <section class="wheel" data-bind="wheel" aria-label="Songs"><div class="empty" data-bind="empty" role="status"></div></section>
        <section class="cardwrap" data-bind="card" aria-label="Selected song">
          <div class="abs shell"></div>
          <div class="abs ctitle" data-bind="title"></div>
          <div class="abs cartist"><span data-bind="artist2"></span></div>
          <div class="abs diffring">
            <div class="lbl" data-t="difficulty"></div>
            <svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="64" fill="var(--A)" stroke="#0a0714" stroke-width="4"/><circle cx="66" cy="66" r="44" fill="#0a0714"/><path data-bind="ringOff" stroke="#4a3a2a" stroke-width="7" stroke-linecap="round" fill="none"/><path data-bind="ringOn" stroke="var(--A)" stroke-width="7" stroke-linecap="round" fill="none"/></svg>
            <div class="lv" data-bind="level" aria-label="Level"></div>
          </div>
          <div class="abs cbody"></div>
          <div class="abs bigcover"><img data-bind="bigcover" alt=""></div>
          <div class="abs genre"><span data-bind="genre"></span><br><span data-bind="trackof"></span></div>
          <div class="abs rankblk">
            <div class="rankhex" data-bind="hexwrap"></div>
            <div class="acc" data-bind="acc"></div>
            <div class="sc"><span data-t="score"></span> <b data-bind="score">0</b></div>
            <div class="ticks" data-bind="ticks"></div>
          </div>
          <div class="abs ctrls">
            <div class="favcol">
              <button data-act="queue" data-bind="qbtn">${ICON.plus}</button>
              <button data-act="fav" data-bind="favbtn">${ICON.star}</button>
              <button data-act="like" data-bind="heart">${ICON.heart}</button>
            </div>
            <svg width="176" height="116" viewBox="0 0 176 116" style="margin-top:-30px" aria-hidden="true"><rect x="6" y="4" width="164" height="108" rx="12" fill="#0b0716" stroke="var(--A)" stroke-opacity=".55" stroke-width="2"/><path d="M6 38H170M6 72H170M47 4V112M88 4V112M129 4V112" stroke="#fff" stroke-opacity=".06"/><g data-bind="osu"></g></svg>
            <div class="diffsel"><button data-act="diff-" data-bind="dprev">${ICON.left(14)}</button><span data-bind="diffname" aria-live="polite"></span><button data-act="diff+" data-bind="dnext">${ICON.right(14)}</button></div>
            <button class="playbtn" data-act="play">${ICON.play(26)}<span data-t="play"></span></button>
          </div>
          <div class="abs durtab"><span data-t="duration"></span> <b data-bind="len"></b> BPM <b data-bind="bpm"></b></div>
        </section>
      </main>
      <footer>
        <button class="pill" data-act="back">${ICON.back(22)}<span data-t="back"></span></button>
        <button class="pill" data-act="options">${ICON.menu(22)}<span data-t="options"></span></button>
        <div class="mini">
          <div class="mc"><img data-bind="mcover" alt=""></div>
          <div class="mt"><b data-bind="mtitle"></b><small data-bind="martist"></small></div>
          <div class="prog"><span data-bind="mpos">0:00</span><div class="pbar"><i data-bind="mbar"></i></div><span data-bind="mlen"></span></div>
          <button data-act="mprev" data-bind="mprevb">${ICON.prev}</button>
          <button class="main" data-act="mplay" data-bind="mplayb">${ICON.play(16)}</button>
          <button data-act="mnext" data-bind="mnextb">${ICON.next}</button>
        </div>
      </footer>
    </section>

    <section class="screen ready" data-screen-id="ready" data-pos="right" aria-label="Ready to play">
      <div class="rd-title" data-bind="rdtitle"></div>
      <div class="rd-artist" data-bind="rdartist"></div>
      <div class="rd-cover" data-bind="rdcoverwrap"><img data-bind="rdcover" alt=""></div>
      <div class="rd-col rd-left">
        <div class="rd-ring"><div class="lbl" data-t="difficulty"></div><svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="64" fill="var(--A)" stroke="#0a0714" stroke-width="4"/><circle cx="66" cy="66" r="44" fill="#0a0714"/><path data-bind="rdOff" stroke="#4a3a2a" stroke-width="7" stroke-linecap="round" fill="none"/><path data-bind="rdOn" stroke="var(--A)" stroke-width="7" stroke-linecap="round" fill="none"/></svg><div class="lv" data-bind="rdlevel" aria-label="Level"></div></div>
        <div class="diffsel"><button data-act="diff-" aria-label="Easier">${ICON.left(14)}</button><span data-bind="rddiff" aria-live="polite"></span><button data-act="diff+" aria-label="Harder">${ICON.right(14)}</button></div>
        <div class="rd-stats" data-bind="rdstats"></div>
        <div class="rd-how" data-t="howDiff"></div>
      </div>
      <div class="rd-col rd-right">
        <div data-bind="rdhex"></div>
        <div class="rd-best" data-bind="rdbest"></div>
        <div class="chips" data-bind="rdchips"></div>
      </div>
      <div class="rd-actions">
        <button class="playbtn rd-play" data-act="ready-play">${ICON.play(26)}<span data-t="play"></span></button>
        <button class="rd-challenge" data-act="challenge" data-bind="challenge" aria-pressed="false"><b data-t="challenge"></b><small data-t="challengeHint"></small></button>
      </div>
      <button class="pill rd-back" data-act="ready-back">${ICON.back(22)}<span data-t="back"></span></button>
      <button class="pill rd-opts" data-act="options">${ICON.menu(22)}<span data-t="options"></span></button>
    </section>

    <section class="screen options" data-screen-id="options" data-pos="right" aria-label="Options">
      <h2 data-t="options" style="text-transform:lowercase"></h2><div class="uline"></div>
      <div class="list" data-bind="olist"></div>
      <button class="pill back" data-act="options-back">${ICON.back(22)}<span data-t="back"></span></button>
    </section>

    <section class="screen game" data-screen-id="game" data-pos="right" aria-label="Game">
      <div class="gslot" data-bind="gslot"></div>
      <div class="gwrap" data-bind="gplaceholder">
        <div class="gcover"><img data-bind="gcover" alt=""></div>
        <div class="gtitle" data-bind="gtitle"></div>
        <div class="gsub" data-bind="gsub"></div>
        <div class="chips" data-bind="gchips"></div>
        <div class="gnote" data-t="gameMissing"></div>
      </div>
      <button class="pill gback" data-act="game-exit">${ICON.back(22)}<span data-t="back"></span></button>
    </section>

    <section class="screen results" data-screen-id="results" data-pos="right" aria-label="Results">
      <div class="gwrap">
        <div class="gsub" data-t="results" style="letter-spacing:8px"></div>
        <div class="gtitle" data-bind="rtitle"></div>
        <div class="bigscore" data-bind="rscore"></div>
        <div class="chips" data-bind="rchips"></div>
        <div class="gsub" data-bind="rdetail"></div>
        <div class="gsub" data-bind="rbest"></div>
        <div class="rate" data-bind="rrate"></div>
        <div class="rbtns"><button class="pill" data-act="r-retry" data-bind="rretry"></button><button class="pill" data-act="r-next" data-bind="rnext"></button><button class="pill" data-act="r-fav" data-bind="rfav"></button></div>
      </div>
      <button class="pill gback" data-act="results-exit">${ICON.back(22)}<span data-t="back"></span></button>
    </section>
    <button class="fsbtn" data-act="fullscreen" aria-pressed="false" aria-label="Full screen" title="Full screen (F)">${ICON.expand}</button>
    <div class="toast" data-bind="toast" role="status" aria-live="polite"></div>
  </div>`;
  root.appendChild(app);

  const fit = app.querySelector(".fit");
  const $ = (s) => app.querySelector(s);
  const $$ = (s) => Array.from(app.querySelectorAll(s));
  const bind = (n) => app.querySelector(`[data-bind="${n}"]`);
  const screens = {};
  $$(".screen").forEach((el) => { screens[el.dataset.screenId] = el; el.inert = el.dataset.pos !== "active"; });

  /* ---------- fit-to-window scaling ---------- */
  function rescale() {
    const w = app.clientWidth || DESIGN_W, h = app.clientHeight || DESIGN_H, s = Math.min(w / DESIGN_W, h / DESIGN_H);
    fit.style.transform = `translate(${Math.round((w - DESIGN_W * s) / 2)}px,${Math.round((h - DESIGN_H * s) / 2)}px) scale(${s})`;
  }
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(rescale) : null;
  if (ro) ro.observe(app); else window.addEventListener("resize", rescale);
  rescale();

  /* ---------- stage: bars ---------- */
  const eqwall = $(".eqwall"), ringsEl = $(".rings");
  const bars = [], barVals = new Float32Array(BAR_COUNT), barH = new Float32Array(BAR_COUNT);
  for (let i = 0; i < BAR_COUNT; i++) {
    const b = document.createElement("div");
    b.className = "bar";
    b.style.transform = `rotateY(${((i - 23.5) * 2.2).toFixed(2)}deg) translateZ(-1500px)`;
    eqwall.appendChild(b);
    bars.push(b);
  }

  /* ---------- palette (adaptive, 600 ms glide) ---------- */
  let palCur = JSON.parse(JSON.stringify(DEFAULT_PAL)), palFrom = null, palTo = null, palT0 = 0, palRaf = 0;
  function applyPal(p) {
    [["A", p.A], ["B", p.B], ["C", p.C], ["S", p.S]].forEach(([k, c]) => {
      fit.style.setProperty(`--${k}`, rgbHex(c));
      fit.style.setProperty(`--${k}r`, c.map((v) => Math.round(v)).join(","));
    });
  }
  function setPalette(target, instant) {
    cancelAnimationFrame(palRaf);
    if (instant || reduced) { palCur = JSON.parse(JSON.stringify(target)); applyPal(palCur); return; }
    palFrom = JSON.parse(JSON.stringify(palCur)); palTo = target; palT0 = performance.now();
    const tick = (now) => {
      const t = clamp((now - palT0) / 600, 0, 1), e = ease(t);
      palCur = { A: mix(palFrom.A, palTo.A, e), B: mix(palFrom.B, palTo.B, e), C: mix(palFrom.C, palTo.C, e), S: mix(palFrom.S, palTo.S, e) };
      applyPal(palCur);
      if (t < 1) palRaf = requestAnimationFrame(tick);
    };
    palRaf = requestAnimationFrame(tick);
  }
  async function paletteFor(ti) {
    const t = TRACKS[ti]; if (!t) return DEFAULT_PAL;
    if (paletteCache.has(t.uri)) return paletteCache.get(t.uri);
    const fromArt = await extractPalette(trackCover(t));
    const pal = fromArt || { A: hexToRgb(t.palette[0]), B: hslToRgb(rgbToHsl(...hexToRgb(t.palette[0]))[0], 0.62, 0.15), C: hexToRgb(t.palette[2]), S: hexToRgb(t.palette[2]) };
    paletteCache.set(t.uri, pal);
    return pal;
  }
  function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  let palToken = 0;
  async function retarget(instant) {
    const token = ++palToken;
    const menuDefault = state.screen === "start" || state.screen === "options" || !settings.art;
    if (menuDefault) { setPalette(DEFAULT_PAL, instant); return; }
    const ti = currentTrackIndex();
    if (ti < 0) { setPalette(DEFAULT_PAL, instant); return; }
    const pal = await paletteFor(ti);
    if (token === palToken) setPalette(pal, instant);
  }

  /* ---------- audio energy: live Spicetify analysis when available, BPM-synced fallback ---------- */
  const live = { uri: null, segs: null, beats: null, loading: false };
  const SP = () => (typeof Spicetify !== "undefined" ? Spicetify : null);
  async function loadLive(uri) {
    const sp = SP();
    if (!sp || !uri || live.uri === uri || live.loading || typeof sp.getAudioData !== "function") return;
    live.loading = true; live.uri = uri; live.segs = null; live.beats = null;
    try {
      const d = await sp.getAudioData(uri);
      if (live.uri === uri && d && d.segments) { live.segs = d.segments; live.beats = d.beats || []; }
    } catch (e) { live.segs = null; }
    live.loading = false;
  }
  function spotifyNow() {
    const sp = SP();
    try {
      if (!sp || !sp.Player || !sp.Player.data || !sp.Player.data.item) return null;
      const it = sp.Player.data.item, md = it.metadata || {};
      return { uri: it.uri, title: it.name || md.title, artist: (it.artists && it.artists[0] && it.artists[0].name) || md.artist_name || "", image: md.image_url || md.image_large_url || (it.album && it.album.images && it.album.images[0] && it.album.images[0].url) || "" };
    } catch (e) { return null; }
  }
  function spotifyPlaying() { const sp = SP(); try { return !!(sp && sp.Player && sp.Player.isPlaying && sp.Player.isPlaying()); } catch (e) { return false; } }
  function liveFrame(out) {
    const sp = SP(), now = spotifyNow();
    if (!sp || !now || !spotifyPlaying()) return null;
    loadLive(now.uri);
    if (!live.segs || live.uri !== now.uri) return null;
    const pos = sp.Player.getProgress() / 1000;
    let lo = 0, hi = live.segs.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (live.segs[mid].start <= pos) lo = mid; else hi = mid - 1; }
    const seg = live.segs[lo], loud = clamp((seg.loudness_max + 45) / 45, 0, 1), p = seg.pitches || [];
    for (let i = 0; i < BAR_COUNT; i++) {
      const x = (i / (BAR_COUNT - 1)) * (p.length - 1), a = p[Math.floor(x)] || 0, b = p[Math.ceil(x)] || 0;
      out[i] = clamp(0.12 + 0.88 * (a + (b - a) * (x % 1)) * Math.pow(loud, 1.2) * 1.15, 0, 1);
    }
    let env = 0;
    if (live.beats && live.beats.length) {
      let bl = 0, bh = live.beats.length - 1;
      while (bl < bh) { const m = (bl + bh + 1) >> 1; if (live.beats[m].start <= pos) bl = m; else bh = m - 1; }
      env = Math.exp(-(pos - live.beats[bl].start) * 6);
    }
    return env;
  }
  const staticTarget = new Float32Array(BAR_COUNT);
  function proceduralFrame(t, out) {
    const ti = currentTrackIndex(), bpm = (ti >= 0 && TRACKS[ti].bpm) || 110, beat = 60 / bpm, phase = (t / beat) % 1, env = Math.exp(-phase * 3.2);
    for (let i = 0; i < BAR_COUNT; i++) {
      const base = 0.28 + 0.2 * Math.sin(i * 1.3 + t * 0.9 + (ti + 1)), kick = 0.5 * ((Math.sin(i * 0.7 + 2 + ti * 2) + 1) / 2) * env;
      out[i] = clamp(base + kick + 0.05 * Math.sin(t * 5 + i), 0.05, 1);
    }
    return env;
  }
  let loopRaf = 0, lastFrame = 0, running = true;
  function paintBars(env, dt) {
    const k = 1 - Math.exp(-dt * 14), screenGain = state.screen === "start" ? 1.05 : 1;
    for (let i = 0; i < BAR_COUNT; i++) {
      barH[i] += (barVals[i] - barH[i]) * k;
      bars[i].style.height = `${Math.round(100 + barH[i] * 520 * screenGain)}px`;
    }
    ringsEl.style.opacity = String((0.62 + 0.38 * env).toFixed(3));
  }
  function loop(now) {
    loopRaf = requestAnimationFrame(loop);
    if (!running || document.hidden || state.screen === "game" && state.game) return;
    const dt = Math.min(0.1, (now - lastFrame) / 1000 || 0.016); lastFrame = now;
    let env = liveFrame(barVals);
    if (env === null) env = proceduralFrame(now / 1000, barVals);
    paintBars(env, dt);
  }
  if (reduced) { proceduralFrame(0.4, barVals); barH.set(barVals); paintBars(0.3, 1); } else loopRaf = requestAnimationFrame(loop);

  /* ---------- sound effects (tiny WebAudio blips, volume = sfx setting) ---------- */
  let audioCtx = null;
  function blip(freq, dur, type) {
    if (!settings.sfx) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t0 = audioCtx.currentTime;
      o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0); o.frequency.exponentialRampToValueAtTime(freq * 1.5, t0 + dur);
      g.gain.setValueAtTime((settings.sfx / 5) * 0.12, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(audioCtx.destination); o.start(t0); o.stop(t0 + dur);
    } catch (e) { /* audio unavailable */ }
  }

  /* ---------- data helpers + Spotify library ---------- */
  const lib = { playlists: [], sourceTracks: [], likedTracks: null, loading: "", token: 0 };
  let likedSet = likeCache(), favSet = favUris(), toastTimer = 0, infoTimer = 0, pvDebounce = 0, pvTimer = 0, pvUri = "";
  const likeChecked = new Set(), analysisCache = new Map();
  const PL_PH = coverFor({ title: "BEATSPACE", artist: "", album: "", genre: "", palette: ["#ff7ad9", "#4b75d8", "#8fe9ff"], motif: "orbit" }, 0);
  function toast(msg, ms) { const el = bind("toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), ms || 3400); }
  function visibleList() {
    const q = state.query.trim().toLowerCase();
    return TRACKS.map((t, i) => i).filter((i) => { if (!q) return true; const t = TRACKS[i]; return `${t.title} ${t.artist} ${t.album}`.toLowerCase().includes(q); });
  }
  function currentTrackIndex() { const l = visibleList(); return l.length ? l[mod(state.sel, l.length)] : -1; }
  const currentTrack = () => { const i = currentTrackIndex(); return i >= 0 ? TRACKS[i] : null; };
  const poolForTab = () => (state.tab === "queue" ? save.queue : state.tab === "liked" ? save.likes : state.tab === "done" ? save.completed : lib.sourceTracks);
  /** Point the wheel at the list for the current tab (ALL = playlist/search results, QUEUE = local queue, LIKED = Spotify Liked Songs). */
  const lastUri = {}; let rememberTimer = 0;
  function rememberSelection(uri) { clearTimeout(rememberTimer); rememberTimer = setTimeout(() => { save.last = { sourceId: state.source.id, uri }; persistSave(); }, 500); }
  function applyPool(keepUri) {
    const prevHint = lastUri[state.tab]; // what was selected in this tab before the list changes
    TRACKS = poolForTab();
    rowEls.forEach((r) => r.remove()); rowEls.clear();
    state.sel = 0;
    const l = visibleList(), playingUri = itemUri(spItem());
    for (const u of [keepUri, prevHint, playingUri]) { if (!u) continue; const k = l.findIndex((i) => TRACKS[i].uri === u); if (k >= 0) { state.sel = k; break; } } // keep your song, else the one that is playing
    refresh();
  }
  function updateSourceUi() { bind("srcname").textContent = state.tab === "all" ? state.source.name || T("playlist") : state.source.name || T("playlist"); }
  function renderSourceMenu() {
    const m = bind("srcmenu");
    if (!lib.playlists.length) { m.innerHTML = `<div class="srcnote">${esc(T("noPlaylists"))}</div>`; return; }
    const list = lib.playlists.slice().sort((a, b) => (playlistId(b) === save.home) - (playlistId(a) === save.home)); // starting playlist first
    m.innerHTML = list.map((p) => {
      const id = playlistId(p), home = id === save.home;
      return `<div class="srcrow"><button class="srcitem${id === state.source.id ? " active" : ""}" role="option" data-src="${esc(id)}"><img alt="" src="${esc(coverUrlOf({ images: p.images, imageUrl: p.imageUrl }) || PL_PH)}"><span>${esc(p.name || "Untitled playlist")}</span></button><button class="srcstar${home ? " on" : ""}" data-homepl="${esc(id)}" aria-pressed="${home}" title="${esc(T(home ? "homeOn" : "homeOff"))}" aria-label="${esc(T(home ? "homeOn" : "homeOff"))}">${ICON.star}</button></div>`;
    }).join("");
    m.querySelectorAll("img").forEach((i) => { i.onerror = () => { i.onerror = null; i.src = PL_PH; }; });
  }
  function toggleSource(force) {
    state.srcOpen = force === undefined ? !state.srcOpen : force;
    bind("srcmenu").classList.toggle("open", state.srcOpen);
    app.querySelector('[data-act="source"]').setAttribute("aria-expanded", String(state.srcOpen));
    if (state.srcOpen) { renderSourceMenu(); const a = bind("srcmenu").querySelector(".srcitem.active") || bind("srcmenu").querySelector(".srcitem"); if (a) a.focus(); }
  }
  const playable = (t) => t.uri && !/^spotify:(episode|local):/.test(t.uri);
  async function openSource(p, keepUri) {
    const token = ++lib.token;
    state.source = { id: p.id, name: p.name || "Playlist" }; state.tab = "all"; state.query = ""; bind("search").value = "";
    lib.loading = T("loading"); lib.sourceTracks = []; applyPool(); updateSourceUi();
    try { const rows = await getPlaylistTracks(p.id); if (token !== lib.token) return; lib.sourceTracks = rows.filter(Boolean).map(toTrack).filter(playable); }
    catch (e) { if (token !== lib.token) return; console.warn("[Beatspace] playlist failed", e); lib.sourceTracks = []; toast((e && e.message) || T("loadFailed")); }
    lib.loading = ""; applyPool(keepUri); schedulePreview();
  }
  async function runCatalogSearch(q) {
    q = q.trim(); if (!q) return;
    const token = ++lib.token;
    state.source = { id: "__search__", name: "Search: " + q }; state.tab = "all"; state.query = ""; bind("search").value = "";
    lib.loading = T("searching"); lib.sourceTracks = []; applyPool(); updateSourceUi();
    try { const rows = await searchTracks(q); if (token !== lib.token) return; lib.sourceTracks = rows.filter(playable); }
    catch (e) { if (token !== lib.token) return; lib.sourceTracks = []; toast("Spotify search failed: " + ((e && e.message) || e)); }
    lib.loading = ""; applyPool(); schedulePreview();
  }
  function useSamples(msg) {
    lib.loading = ""; lib.sourceTracks = SAMPLE_TRACKS.slice(); state.source = { id: "__sample__", name: "Sample songs" }; updateSourceUi(); applyPool();
    if (msg) toast(msg, 5000);
  }
  async function initLibrary() {
    if (typeof Spicetify === "undefined" || !Spicetify.Player) { useSamples("Spotify not detected: showing sample songs"); return; }
    lib.loading = T("loading"); refresh();
    try {
      const pls = await getAllPlaylists();
      if (!spAlive) return;
      lib.playlists = pls; renderSourceMenu(); loadFavoritesSet(pls);
      const playingUri = itemUri(spItem()), last = save.last;
      let pref = null; // if a song from your last session is still playing, reopen its playlist on that song instead of the starting playlist
      if (playingUri && last && last.uri === playingUri && last.sourceId && !/^__/.test(last.sourceId)) pref = pls.find((x) => playlistId(x) === last.sourceId) || null;
      if (!pref) pref = pls.find((x) => playlistId(x) === save.home) || pls.find((x) => (x.name || "").trim().toLowerCase() === "beatspace") || pls[0];
      if (pref) await openSource({ id: playlistId(pref), name: pref.name }, playingUri); else { lib.loading = ""; updateSourceUi(); applyPool(); }
    } catch (e) { console.warn("[Beatspace] library unavailable", e); if (spAlive) useSamples("Spotify library unavailable: showing sample songs"); }
  }
  /* auto-preview: selecting a song plays its first 15 s (v23 behaviour; Options > auto-preview selection) */
  function cancelPreview() { clearTimeout(pvDebounce); clearTimeout(pvTimer); pvUri = ""; }
  function schedulePreview() {
    clearTimeout(pvDebounce);
    if (!settings.autoPreview || state.screen !== "select" || !spPlayer()) return;
    pvDebounce = setTimeout(() => { const t = currentTrack(); if (t) previewTrack(t); }, 450);
  }
  async function previewTrack(t) {
    if (!t || !isSpotifyUri(t.uri) || state.screen !== "select") return;
    if (itemUri(spItem()) === t.uri && spPlaying()) return; // already playing: do not restart it
    clearTimeout(pvTimer); pvUri = t.uri;
    try {
      const r = spPlayer().playUri(t.uri); if (r && typeof r.then === "function") await r;
      if (settings.previewLength) pvTimer = setTimeout(() => { if (pvUri === t.uri && itemUri(spItem()) === t.uri && state.screen !== "game") spAct("pause"); pvUri = ""; updateMini(); }, settings.previewLength * 1000);
    } catch (e) { pvUri = ""; console.warn("[Beatspace] preview failed", e); }
  }
  /* lazily fetch audio analysis (BPM) and the Liked state for the selected song */
  async function ensureAnalysis(t) {
    if (!isSpotifyUri(t.uri) || analysisCache.has(t.uri) || typeof Spicetify === "undefined" || typeof Spicetify.getAudioData !== "function") return;
    try {
      const a = await Promise.race([spAnalysisFor(t.uri), new Promise((_, rej) => setTimeout(() => rej(Error("timeout")), 4000))]);
      if (a && (a.segments?.length || a.beats?.length)) {
        analysisCache.set(t.uri, a); if (analysisCache.size > 24) analysisCache.delete(analysisCache.keys().next().value);
        const tempo = Number(a.track && a.track.tempo); if (tempo >= 45 && tempo <= 220) t.bpm = tempo;
      }
    } catch (e) { /* ignore: the game falls back to a BPM grid */ }
  }
  /** 0..1 pulse that follows the playing song's real beats (falls back to its tempo, then to a slow idle breath). Drives the logo. */
  const beatReq = new Set();
  function beatPulse() {
    const now = performance.now() / 1000, u = itemUri(spItem());
    if (u && spPlaying()) {
      const a = analysisCache.get(u), bs = a && a.beats;
      if (bs && bs.length > 2) {
        const t = spProgress(); if (t < bs[0].start) return 0.2;
        let lo = 0, hi = bs.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (bs[mid].start <= t) lo = mid; else hi = mid - 1; }
        return Math.exp(-(t - bs[lo].start) * 7) * (0.55 + 0.45 * (bs[lo].confidence || 0.7));
      }
      if (!beatReq.has(u)) { beatReq.add(u); ensureAnalysis({ uri: u }); }
      const tempo = (a && a.track && a.track.tempo) || 110;
      return Math.exp(-(((now * tempo) / 60) % 1) * 6) * 0.8;
    }
    return 0.18 + 0.12 * Math.sin(now * 1.6);
  }
  function scheduleSelectionInfo(t) {
    clearTimeout(infoTimer);
    if (!isSpotifyUri(t.uri) || t.bpm) return;
    infoTimer = setTimeout(async () => { await ensureAnalysis(t); if (spAlive && currentTrack() === t && t.bpm) refresh(); }, 450);
  }
  const isLiked = (t) => save.likes.some((x) => x.uri === t.uri);
  function toggleLike(t) { // the heart: your Beatspace liked list. It never touches Spotify's Liked Songs.
    if (!t) return;
    const i = save.likes.findIndex((x) => x.uri === t.uri);
    if (i < 0) { const rec = Object.assign({}, t); delete rec._ph; save.likes.unshift(rec); } else save.likes.splice(i, 1);
    persistSave(); blip(i < 0 ? 740 : 460, 0.08); toast(i < 0 ? "Added to your liked songs" : "Removed from your liked songs", 2200);
    if (state.tab === "liked") applyPool(); else refresh();
  }
  async function toggleFav(t) {
    if (!t) return;
    if (!isSpotifyUri(t.uri)) { toast("Favorites need a real Spotify track"); return; }
    const was = favSet.has(t.uri), btn = bind("favbtn"); btn.disabled = true;
    try {
      const on = await toggleFavoriteTrack(t, was);
      if (on) favSet.add(t.uri); else favSet.delete(t.uri);
      toast(on ? "Added to Beatspace Favorites" : "Removed from Beatspace Favorites"); blip(on ? 740 : 460, 0.08);
    } catch (e) { console.warn("[Beatspace] favorite sync", e); toast("Could not update Favorites: " + ((e && e.message) || e), 5000); }
    btn.disabled = false; refresh(); paintResultButtons();
  }
  async function loadFavoritesSet(pls) { // read the real playlist so the star (and un-favoriting) reflects Spotify, not a stale local cache
    try {
      let id = ""; try { id = String(window.localStorage.getItem(spotifyFavKey) || "").replace(/"/g, ""); } catch (e) { /* ignore */ }
      if (!id) { const f = (pls || []).find((x) => (x.name || "").trim().toLowerCase() === "beatspace favorites"); if (f) id = playlistId(f); }
      if (!id) return;
      try { window.localStorage.setItem(spotifyFavKey, id); } catch (e) { /* ignore */ } // reuse it instead of creating a second playlist
      const rows = await getPlaylistTracks(id);
      if (!spAlive) return;
      favSet = new Set(rows.filter(Boolean).map((r) => r.uri || (r.id ? "spotify:track:" + r.id : "")).filter(Boolean));
      lsSet(favKey, [...favSet].map((u) => ({ uri: u })));
      refresh(); paintResultButtons();
    } catch (e) { console.warn("[Beatspace] could not read the favorites playlist", e); }
  }
  function toggleQueue(t) {
    const i = save.queue.findIndex((x) => x.uri === t.uri);
    if (i < 0) save.queue.push(t); else save.queue.splice(i, 1);
    persistSave(); blip(i < 0 ? 700 : 460, 0.06);
    if (state.tab === "queue") applyPool(); else refresh();
  }
  const scoreKeyFor = (t, c) => trackKey(t) + (c ? "|C" : "");
  const bestFor = (ti, d) => (save.scores[scoreKeyFor(TRACKS[ti], settings.challenge)] || {})[d] || null;
  const DIFF_NAMES = ["Easy", "Normal", "Hard", "Expert"];
  /** Difficulty comes from the same numbers the beatmap generator uses (note rate from the song's tempo, approach time, circle size,
   *  slider/spinner share). It is an estimate: the exact map depends on the song's audio analysis. */
  function diffStats(t, d, challenge) {
    const name = DIFF_NAMES[d], p = G_DIFF[name], bps = ((t && t.bpm) || 110) / 60;
    const keep = name === "Easy" ? 0.5 : p.density, extra = bps * { Easy: 0.05, Normal: 0.15, Hard: 0.3, Expert: 0.38 }[name];
    const nps = Math.min(1 / p.gap, bps * keep + extra), hw = challenge ? 120 : settings.hitWindow, r = p.r * (settings.circleSize || 1);
    const raw = 1 + nps * 4.2 + ((1700 - p.approach) / 1700) * 8 + (40 - p.r) * 0.35 + (p.slider + p.spinner) * 20 + (challenge ? 2 : 0);
    return { level: clamp(Math.round(raw), 1, 28), nps, approach: p.approach, r, hw, slider: p.slider, spinner: p.spinner };
  }
  function levelFor(ti, d) { return diffStats(TRACKS[ti], d, settings.challenge).level; }
  function playerLevel() {
    let xp = 0; Object.values(save.scores).forEach((byD) => Object.values(byD).forEach((r) => { xp += r.score || 0; }));
    const lvl = 1 + Math.floor(Math.sqrt(xp / 2500)), lo = Math.pow(lvl - 1, 2) * 2500, hi = Math.pow(lvl, 2) * 2500;
    return { lvl, pct: clamp((xp - lo) / (hi - lo), 0, 1) };
  }
  function ringPaths(lv) {
    const N = 30, on = Math.min(N, Math.round((lv / 30) * N)); let a = "", b = "";
    for (let i = 0; i < N; i++) {
      const t = (i / N) * Math.PI * 2 - Math.PI / 2, x1 = 66 + Math.cos(t) * 51, y1 = 66 + Math.sin(t) * 51, x2 = 66 + Math.cos(t) * 58, y2 = 66 + Math.sin(t) * 58;
      const seg = `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
      if (i < on) b += seg; else a += seg;
    }
    return { on: b, off: a };
  }
  function notePath(ti) {
    let d = "";
    for (let i = 0; i < 9; i++) { const lane = (i * 5 + ti) % 4, y = 20 + i * 8, w = 8 + y * 0.12, x = 68 + (lane - 1.5) * (14 + y * 0.35) - w / 2; d += `M${x.toFixed(1)} ${y}h${w.toFixed(1)}v3h-${w.toFixed(1)}z`; }
    return d;
  }
  /** Difficulty badge: four tiers, each a slider-capsule topped by a hit circle. Circles shrink and the capsules rise with difficulty;
   *  tiers up to the selected one light up, the selected one is ringed. A red C marks Challenge mode. */
  const TIER_COL = ["#7dff4f", "#38d6ff", "#ffb347", "#ff4f7b"];
  function diffBadge(d, challenge) {
    const R = [13.5, 11.5, 9.5, 7.8], H = [28, 46, 64, 80], names = ["E", "N", "H", "X"];
    let s = "";
    for (let i = 0; i < 4; i++) {
      const cx = 30 + i * 38, top = 96 - H[i], on = i <= d, act = i === d, col = on ? TIER_COL[i] : "#2a2142";
      s += `<rect x="${cx - 7}" y="${top}" width="14" height="${H[i]}" rx="7" fill="${col}" fill-opacity="${on ? 0.88 : 1}"/>`;
      if (act) s += `<circle cx="${cx}" cy="${top}" r="${R[i] + 6}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2" stroke-dasharray="3 3"/>`;
      s += `<circle cx="${cx}" cy="${top}" r="${R[i]}" fill="${col}" stroke="${on ? "#fff" : "#4a3d6a"}" stroke-width="2.4"${act ? ` style="filter:drop-shadow(0 0 7px ${TIER_COL[i]})"` : ""}/>`;
      s += `<text x="${cx}" y="109" text-anchor="middle" font-size="9" font-weight="900" fill="${act ? "#fff" : "#6f6590"}">${names[i]}</text>`;
    }
    if (challenge) s += `<circle cx="156" cy="18" r="9" fill="#ff4f7b" stroke="#fff" stroke-width="1.6"/><text x="156" y="21.5" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">C</text>`;
    return s;
  }
  const hexSvg = (rank, big) => {
    const r = RANK_STYLE[rank] || RANK_STYLE["–"], gid = big ? "bshx" : "bshx2";
    if (big) return `<svg width="150" height="166" viewBox="0 0 46 52" aria-hidden="true" style="filter:drop-shadow(0 0 22px ${r.glow})"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${r.grad[0]}"/><stop offset=".5" stop-color="${r.grad[1]}"/><stop offset="1" stop-color="${r.grad[2]}"/></linearGradient></defs><polygon points="23,2 43,13 43,39 23,50 3,39 3,13" fill="url(#${gid})" stroke="${r.stroke}" stroke-width="1.6" stroke-linejoin="round"/><polygon points="23,8 37,16 37,36 23,44 9,36 9,16" fill="none" stroke="#ffffff66" stroke-width=".8"/><text x="23" y="34" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-style="italic" font-size="26" fill="#fff">${rank}</text></svg>`;
    return `<svg width="46" height="52" viewBox="0 0 46 52" aria-hidden="true" style="flex:none"><polygon points="23,2 43,13 43,39 23,50 3,39 3,13" fill="${r.fill}" stroke="${r.stroke}" stroke-width="3" stroke-linejoin="round"/><text x="23" y="33" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="900" font-style="italic" font-size="22" fill="#fff">${rank}</text></svg>`;
  };

  /* ---------- wheel rows (persistent elements, created lazily, so position changes animate) ---------- */
  const wheel = bind("wheel"), rowEls = new Map(), emptyEl = bind("empty");
  function makeRow(ti) {
    const t = TRACKS[ti], row = document.createElement("button");
    row.className = "row"; row.dataset.ti = ti;
    row.innerHTML = `<span class="rcover"><img alt=""></span><span class="rtxt"><span class="rt"></span><span class="ra"></span></span><span class="rk"></span>`;
    setCover(row.querySelector("img"), t);
    row.querySelector(".rt").textContent = t.title; row.querySelector(".ra").textContent = t.artist;
    row.setAttribute("aria-label", `${t.title} — ${t.artist}`);
    row.addEventListener("click", () => {
      const list = visibleList(), pos = list.indexOf(ti);
      if (pos >= 0 && pos === mod(state.sel, list.length)) { openReady(); return; }
      state.sel = pos; blip(620, 0.07); refresh(); schedulePreview();
    });
    wheel.appendChild(row); rowEls.set(ti, row);
    return row;
  }
  function renderRows(list, selPos) {
    const n = list.length, half = Math.floor(n / 2), want = new Map();
    for (let off = -3; off <= 3 && n; off++) { const pos = mod(selPos + off, n); if (mod(pos - selPos + half, n) - half !== off) continue; want.set(list[pos], off); } // small lists wrap onto themselves
    rowEls.forEach((row, ti) => { if (!want.has(ti)) { row.style.opacity = "0"; row.style.pointerEvents = "none"; row.tabIndex = -1; row.setAttribute("aria-hidden", "true"); row.style.visibility = "hidden"; } });
    if (rowEls.size > 40) { let drop = rowEls.size - 40; for (const [ti, row] of Array.from(rowEls)) { if (want.has(ti)) continue; row.remove(); rowEls.delete(ti); if (--drop <= 0) break; } }
    want.forEach((off, ti) => {
      const isNew = !rowEls.has(ti), row = rowEls.get(ti) || makeRow(ti), a = Math.abs(off), isSel = off === 0;
      if (isNew) row.style.transition = "none";
      row.style.visibility = "visible";
      row.style.top = `${295 - 33 + off * 82}px`;
      row.style.transform = `translateX(${a * a * 10}px) perspective(900px) rotateY(-9deg) scale(${1 - 0.04 * a})`;
      row.style.opacity = String(1 - 0.2 * a);
      row.style.pointerEvents = "auto";
      row.style.zIndex = String(10 - a);
      row.classList.toggle("sel", isSel);
      row.tabIndex = isSel ? 0 : -1;
      row.setAttribute("aria-hidden", "false");
      row.setAttribute("aria-current", isSel ? "true" : "false");
      const best = bestFor(ti, state.diff), rk = best ? best.rank : "–";
      if (row.dataset.rk !== rk) { row.dataset.rk = rk; row.querySelector(".rk").innerHTML = hexSvg(rk, false); }
      if (isNew) { void row.offsetWidth; row.style.transition = ""; }
    });
  }

  /* ---------- select screen refresh ---------- */
  function refresh() {
    const list = visibleList(), n = list.length;
    state.sel = n ? mod(state.sel, n) : 0;
    const selPos = state.sel, ti = n ? list[selPos] : -1;
    renderRows(list, selPos);
    emptyEl.textContent = n ? "" : lib.loading || T(state.tab === "liked" ? "emptyLiked" : state.tab === "queue" ? "emptyQueue" : state.tab === "done" ? "emptyDone" : "emptyAll");
    bind("card").classList.toggle("dim", !n);
    const pl = playerLevel(); bind("lvl").textContent = pl.lvl; bind("xp").style.width = `${Math.round(pl.pct * 100)}%`;
    $$(".tab").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === state.tab)));
    updateSourceUi();
    if (n) {
      const t = TRACKS[ti], best = bestFor(ti, state.diff), lv = levelFor(ti, state.diff), rp = ringPaths(lv), rk = best ? best.rank : "–", acc = best ? best.acc : 0, rate = Number(ratings()[t.uri]) || 0;
      bind("title").textContent = t.title;
      bind("artist2").textContent = t.album ? `${t.artist} · ${t.album}` : t.artist;
      bind("ringOn").setAttribute("d", rp.on); bind("ringOff").setAttribute("d", rp.off);
      bind("level").textContent = lv;
      setCover(bind("bigcover"), t);
      bind("genre").textContent = [t.genre, rate ? `★ ${rate.toFixed(1)}` : "", settings.challenge ? "CHALLENGE" : ""].filter(Boolean).join(" · ");
      bind("trackof").textContent = T("trackOf", { n: pad2(selPos + 1), c: pad2(n) });
      bind("hexwrap").innerHTML = hexSvg(rk, true);
      bind("acc").textContent = best ? `${acc}%` : T("unplayed");
      bind("score").textContent = fmt(best ? best.score : 0);
      const ticks = bind("ticks");
      if (!ticks.children.length) for (let i = 0; i < 26; i++) { const s = document.createElement("span"); s.style.height = `${i < 21 ? 30 : 20}px`; ticks.appendChild(s); }
      Array.from(ticks.children).forEach((s, i) => s.classList.toggle("on", i < Math.round((acc / 100) * 26)));
      bind("osu").innerHTML = diffBadge(state.diff, settings.challenge);
      bind("diffname").textContent = DIFFICULTIES[state.diff].name;
      bind("len").textContent = t.time; bind("bpm").textContent = t.bpm ? Math.round(t.bpm) : "—";
      if (lastUri[state.tab] !== t.uri) { lastUri[state.tab] = t.uri; rememberSelection(t.uri); }
      const queued = save.queue.some((x) => x.uri === t.uri), faved = favSet.has(t.uri), liked = isLiked(t);
      bind("heart").classList.toggle("on", liked); bind("heart").setAttribute("aria-pressed", String(liked));
      bind("qbtn").classList.toggle("qon", queued); bind("qbtn").setAttribute("aria-pressed", String(queued));
      bind("favbtn").classList.toggle("fon", faved); bind("favbtn").setAttribute("aria-pressed", String(faved));
      scheduleSelectionInfo(t);
    }
    if (state.screen === "ready") fillReady();
    updateMini();
    if (state.screen === "select") retarget(false);
  }

  /* ---------- mini player ---------- */
  let miniTimer = 0;
  const fmtTime = (s) => `${Math.floor(s / 60)}:${pad2(Math.floor(s % 60))}`;
  function updateMini() {
    const sp = spotifyNow(), ti = currentTrackIndex();
    if (sp) {
      bind("mtitle").textContent = sp.title; bind("martist").textContent = sp.artist;
      if (sp.image) bind("mcover").src = sp.image.startsWith("spotify:image:") ? `https://i.scdn.co/image/${sp.image.split(":").pop()}` : sp.image;
      try { const P = Spicetify.Player, d = P.getDuration() / 1000, p = P.getProgress() / 1000; bind("mpos").textContent = fmtTime(p); bind("mlen").textContent = fmtTime(d); bind("mbar").style.width = `${clamp((p / d) * 100, 0, 100)}%`; } catch (e) { /* ignore */ }
      bind("mplayb").innerHTML = spotifyPlaying() ? ICON.pause(16) : ICON.play(16);
    } else if (ti >= 0) {
      const t = TRACKS[ti]; bind("mtitle").textContent = t.title; bind("martist").textContent = t.artist; setCover(bind("mcover"), t);
      bind("mlen").textContent = t.time; bind("mpos").textContent = "0:00"; bind("mbar").style.width = "0%";
      bind("mplayb").innerHTML = state.preview ? ICON.pause(16) : ICON.play(16);
    }
    ["mprevb", "mplayb", "mnextb"].forEach((id, i) => bind(id).setAttribute("aria-label", T(["prev", "playPause", "next"][i])));
  }
  miniTimer = setInterval(() => { if (state.screen === "select") updateMini(); }, 500);

  /* ---------- options ---------- */
  const olist = bind("olist");
  const GAME_OPTS = [
    { key: "hitWindow", type: "cycle", values: [140, 165, 190, 220], label: (v) => ({ 140: "NORMAL 140ms", 165: "RELAXED 165ms", 190: "V.RELAXED 190ms", 220: "X.RELAXED 220ms" }[v] || `${v} ms`) },
    { key: "circleSize", type: "range", min: 0.8, max: 1.4, step: 0.05, label: (v) => `${Number(v).toFixed(2)}×` },
    { key: "circleColor", type: "color" },
    { key: "cursorStyle", type: "cycle", values: ["crosshair", "dot", "ring"], label: (v) => String(v).toUpperCase() },
    { key: "cursorColor", type: "color" },
    { key: "cursorSize", type: "range", min: 0.65, max: 1.8, step: 0.05, label: (v) => `${Number(v).toFixed(2)}×` },
    { key: "cursorTrail", type: "toggle" },
    { key: "backgroundMode", type: "cycle", values: ["arcade", "album"], label: (v) => (v === "album" ? "ALBUM ART" : "ARCADE") },
    { key: "backgroundDim", type: "range", min: 20, max: 90, step: 5, label: (v) => `${v}%` },
    { key: "lyrics", type: "toggle" }, { key: "invincible", type: "toggle" }, { key: "checkpoints", type: "toggle" }, { key: "failPause", type: "toggle" },
    { key: "diagnostics", type: "toggle" },
    { key: "autoPreview", type: "toggle" },
    { key: "previewLength", type: "cycle", values: [0, 15, 30], label: (v) => (v ? `${v} SEC` : "FULL SONG") },
    { key: "live", type: "toggle" }
  ];
  const optDef = (k) => GAME_OPTS.find((o) => o.key === k);
  function buildOptions() {
    const bars5 = (key, lbl) => `<span class="vol" role="group" aria-label="${T(lbl)}">${[0, 1, 2, 3, 4].map((i) => `<button tabindex="-1" data-vol="${key}:${i + 1}" aria-label="${T(lbl)} ${i + 1} / 5" class="${i < settings[key] ? "on" : ""}" style="height:${12 + i * 7}px"></button>`).join("")}</span>`;
    const tg = (key, lbl) => `<button tabindex="-1" class="tg ${settings[key] ? "on" : ""}" data-tg="${key}" aria-label="${T(lbl)}" role="switch" aria-checked="${settings[key]}">${T(settings[key] ? "on" : "off")}</button>`;
    const optRow = (o) => {
      const lbl = T(o.key), cur = settings[o.key];
      if (o.type === "toggle") return `<div class="orow" tabindex="0" data-row="${o.key}" role="group" aria-label="${lbl}: ${T(cur ? "on" : "off")}"><span class="ol">${lbl}</span>${tg(o.key, o.key)}</div>`;
      if (o.type === "color") return `<div class="orow" tabindex="0" data-row="${o.key}" role="group" aria-label="${lbl}"><span class="ol">${lbl}</span><input type="color" tabindex="-1" data-color="${o.key}" value="${esc(cur)}" aria-label="${lbl}"></div>`;
      const text = o.label(cur);
      return `<div class="orow" tabindex="0" data-row="${o.key}" role="group" aria-label="${lbl}: ${text}"><span class="ol">${lbl}</span><span style="display:flex;align-items:center;gap:14px"><button class="circ" tabindex="-1" data-cyc="${o.key}:-1" aria-label="${T("prev")}">${ICON.left(14)}</button><span class="lang" style="width:250px">${text}</span><button class="circ" tabindex="-1" data-cyc="${o.key}:1" aria-label="${T("next")}">${ICON.right(14)}</button></span></div>`;
    };
    olist.innerHTML = `
      <div class="orow" tabindex="0" data-row="lang" role="group" aria-label="${T("language")}: ${LANGS[settings.lang]}"><span class="ol">${T("language")}</span><span style="display:flex;align-items:center;gap:14px"><button class="circ" tabindex="-1" data-lang="-1" aria-label="${T("prev")}">${ICON.left(14)}</button><span class="lang">${LANGS[settings.lang]}</span><button class="circ" tabindex="-1" data-lang="1" aria-label="${T("next")}">${ICON.right(14)}</button></span></div>
      <div class="orow" tabindex="0" data-row="music" role="group" aria-label="${T("musicVol")}: ${settings.music}/5"><span class="ol">${T("musicVol")}</span>${bars5("music", "musicVolLbl")}</div>
      <div class="orow" tabindex="0" data-row="sfx" role="group" aria-label="${T("sfxVol")}: ${settings.sfx}/5"><span class="ol">${T("sfxVol")}</span>${bars5("sfx", "sfxVolLbl")}</div>
      <div class="orow" tabindex="0" data-row="hud" role="group" aria-label="${T("hud")}: ${T(settings.hud ? "on" : "off")}"><span class="ol">${T("hud")}</span>${tg("hud", "hud")}</div>
      <div class="orow" tabindex="0" data-row="pts" role="group" aria-label="${T("points")}: ${T(settings.pts ? "on" : "off")}"><span class="ol">${T("points")}</span>${tg("pts", "points")}</div>
      <div class="orow" tabindex="0" data-row="art" role="group" aria-label="${T("artColours")}: ${T(settings.art ? "on" : "off")}"><span class="ol">${T("artColours")}</span>${tg("art", "artColours")}</div>
      <div class="osec" aria-hidden="true">${T("gameplay")}</div>
      ${GAME_OPTS.map(optRow).join("")}
      <div class="orow" tabindex="0" data-row="reset" role="group"><button class="ol" tabindex="-1" data-reset="1">${T("restore")}</button></div>`;
  }
  function changeSetting(key, value) {
    settings[key] = value; persistSettings();
    const focusRow = (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.row) || key, st = olist.scrollTop;
    buildOptions(); applyI18n(); olist.scrollTop = st;
    const row = olist.querySelector(`[data-row="${focusRow}"]`); if (row && screens.options.dataset.pos === "active") row.focus({ preventScroll: true });
    if (key === "art") retarget(false);
    if (key === "autoPreview" && !value) cancelPreview();
    blip(520, 0.06);
  }
  function adjustRow(row, dir) {
    if (row === "lang") changeSetting("lang", mod(settings.lang + dir, LANGS.length));
    else if (row === "music" || row === "sfx") changeSetting(row, clamp(settings[row] + dir, 0, 5));
    else if (["hud", "pts", "art"].includes(row)) changeSetting(row, !settings[row]);
    else {
      const o = optDef(row); if (!o) return;
      const cur = settings[o.key];
      if (o.type === "toggle") changeSetting(o.key, !cur);
      else if (o.type === "cycle") { const i = o.values.indexOf(cur); changeSetting(o.key, o.values[mod((i < 0 ? 0 : i) + dir, o.values.length)]); }
      else if (o.type === "range") changeSetting(o.key, Number(clamp(Math.round((cur + dir * o.step) / o.step) * o.step, o.min, o.max).toFixed(2)));
      else if (o.type === "color") { const inp = olist.querySelector(`[data-color="${o.key}"]`); if (inp) inp.click(); }
    }
  }
  function resetSettings() { settings = Object.assign({}, DEFAULT_SETTINGS); persistSettings(); buildOptions(); applyI18n(); retarget(false); blip(420, 0.1); }
  olist.addEventListener("click", (e) => {
    const lang = e.target.closest("[data-lang]"), vol = e.target.closest("[data-vol]"), tgl = e.target.closest("[data-tg]"), cyc = e.target.closest("[data-cyc]");
    if (lang) { changeSetting("lang", mod(settings.lang + Number(lang.dataset.lang), LANGS.length)); }
    else if (vol) { const [k, v] = vol.dataset.vol.split(":"), n = Number(v); changeSetting(k, n === settings[k] ? n - 1 : n); }
    else if (tgl) { changeSetting(tgl.dataset.tg, !settings[tgl.dataset.tg]); }
    else if (cyc) { const [k, d] = cyc.dataset.cyc.split(":"); adjustRow(k, Number(d)); }
    else if (e.target.closest("[data-reset]")) resetSettings();
  });
  olist.addEventListener("input", (e) => { const c = e.target.closest("[data-color]"); if (c) { settings[c.dataset.color] = c.value; persistSettings(); } });

  /* ---------- i18n ---------- */
  function applyI18n() {
    $$("[data-t]").forEach((el) => { el.textContent = T(el.dataset.t); });
    bind("search").placeholder = T("searchPh"); bind("search").setAttribute("aria-label", T("search"));
    app.querySelector('[data-act="search"]').setAttribute("aria-label", T("search"));
    bind("heart").setAttribute("aria-label", T("like")); bind("favbtn").setAttribute("aria-label", T("favStar")); bind("qbtn").setAttribute("aria-label", T("addQueue"));
    bind("dprev").setAttribute("aria-label", T("easier")); bind("dnext").setAttribute("aria-label", T("harder"));
    app.lang = ["en", "es", "fr", "de", "ja"][settings.lang];
    if (state.screen === "select") refresh();
  }

  /* ---------- router ---------- */
  const ORDER = ["start", "select", "ready", "game", "results"];
  function setPos(el, pos, animate) {
    if (!animate) el.style.transition = "none";
    el.dataset.pos = pos; el.inert = pos !== "active";
    if (!animate) { void el.offsetWidth; el.style.transition = ""; }
  }
  function go(name, opts) {
    if (name === state.screen) return;
    const from = state.screen, forward = opts && opts.dir ? opts.dir > 0 : ORDER.indexOf(name) > ORDER.indexOf(from) || name === "options";
    const back = opts && opts.dir ? opts.dir < 0 : !forward;
    setPos(screens[name], back ? "left" : "right", false);
    requestAnimationFrame(() => {
      setPos(screens[from], back ? "right" : "left", true);
      setPos(screens[name], "active", true);
      focusFirst(name);
    });
    state.prev = from; state.screen = name; app.dataset.screen = name;
    retarget(false);
    if (name === "options") buildOptions();
    if (name === "select") { bind("bigcover").style.visibility = ""; refresh(); if (from === "start") schedulePreview(); } // START plays the selected song
    if (name === "ready") fillReady();
  }
  function focusFirst(name) {
    const el = name === "start" ? $(".btn-start") : name === "select" ? (rowEls.get(currentTrackIndex()) || $(".playbtn")) : name === "options" ? olist.firstElementChild : name === "ready" ? app.querySelector(".rd-play") : name === "game" ? (app.querySelector(".bsg canvas") || app.querySelector('[data-act="game-exit"]')) : app.querySelector('[data-act="results-exit"]');
    if (el && el.focus) el.focus({ preventScroll: true });
  }

  /* ---------- ready screen: the cover slides to the centre and grows ---------- */
  function fillReady() {
    const ti = currentTrackIndex(); if (ti < 0) return;
    const t = TRACKS[ti], st = diffStats(t, state.diff, settings.challenge), best = bestFor(ti, state.diff), rk = best ? best.rank : "–", rp = ringPaths(st.level);
    bind("rdtitle").textContent = t.title; bind("rdartist").textContent = t.album ? `${t.artist} · ${t.album}` : t.artist;
    setCover(bind("rdcover"), t);
    bind("rdOn").setAttribute("d", rp.on); bind("rdOff").setAttribute("d", rp.off); bind("rdlevel").textContent = st.level;
    bind("rddiff").textContent = DIFFICULTIES[state.diff].name;
    bind("rdstats").innerHTML = [[T("noteRate"), `≈ ${st.nps.toFixed(1)}`], [T("approachT"), `${st.approach} ms`], [T("circleR"), `${Math.round(st.r)} px`], [T("hitWin"), `${st.hw} ms`], [T("sliders"), `${Math.round((st.slider + st.spinner) * 100)}%`]].map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join("");
    bind("rdhex").innerHTML = hexSvg(rk, true).split("bshx").join("bshxr");
    bind("rdbest").innerHTML = best ? `<span>${esc(T("bestScore"))}</span> <b>${fmt(best.score)}</b> · ${best.acc}%` : `<span>${esc(T("unplayed"))}</span>`;
    bind("rdchips").innerHTML = `<span class="chip">${t.bpm ? Math.round(t.bpm) : "—"} BPM</span><span class="chip">${esc(t.time)}</span>${settings.challenge ? '<span class="chip" style="color:#ff4f7b;border-color:#ff4f7b">CHALLENGE</span>' : ""}`;
    bind("challenge").setAttribute("aria-pressed", String(!!settings.challenge));
  }
  function openReady() {
    const ti = currentTrackIndex(); if (ti < 0) return;
    blip(760, 0.12, "triangle");
    const cover = bind("bigcover"), from = cover.getBoundingClientRect();
    go("ready"); // fills the screen
    cover.style.visibility = "hidden";
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    requestAnimationFrame(() => {
      const wrap = bind("rdcoverwrap"), to = wrap.getBoundingClientRect(), k = to.width / (wrap.offsetWidth || to.width) || 1;
      wrap.style.transition = "none"; wrap.style.transformOrigin = "top left";
      wrap.style.transform = `translate(${(from.left - to.left) / k}px,${(from.top - to.top) / k}px) scale(${from.width / to.width})`;
      void wrap.offsetWidth;
      wrap.style.transition = "transform .8s cubic-bezier(.22,1,.36,1)"; wrap.style.transform = "none";
    });
  }
  function toggleChallenge() { settings.challenge = !settings.challenge; persistSettings(); blip(settings.challenge ? 700 : 460, 0.08); refresh(); toast(settings.challenge ? "Challenge mode on" : "Challenge mode off", 1800); }

  /* ---------- game seam ---------- */
  let escapeHandler = null;
  function startGame(fromResults) {
    const ti = currentTrackIndex(); if (ti < 0) return;
    const t = TRACKS[ti];
    cancelPreview();
    blip(760, 0.14, "triangle");
    setCover(bind("gcover"), t); bind("gtitle").textContent = t.title;
    bind("gsub").textContent = `${t.artist} · ${DIFFICULTIES[state.diff].name} · LV ${levelFor(ti, state.diff)}${t.bpm ? ` · ${Math.round(t.bpm)} BPM` : ""}`;
    bind("gchips").innerHTML = `<span class="chip">HUD ${T(settings.hud ? "on" : "off").toUpperCase()}</span><span class="chip">${T("points").toUpperCase()} ${T(settings.pts ? "on" : "off").toUpperCase()}</span><span class="chip">MUSIC ${settings.music}/5</span><span class="chip">SFX ${settings.sfx}/5</span>`;
    const slot = bind("gslot"), placeholder = bind("gplaceholder");
    slot.innerHTML = "";
    const ctx = {
      container: slot, track: t, trackIndex: ti, difficulty: { index: state.diff, name: DIFFICULTIES[state.diff].name, multiplier: DIFFICULTIES[state.diff].mult, level: levelFor(ti, state.diff) },
      settings: Object.assign({}, settings), getSettings: () => Object.assign({}, settings),
      palette: { A: rgbHex(palCur.A), B: rgbHex(palCur.B), C: rgbHex(palCur.C) }, getPalette: () => palCur,
      getAnalysis: (u) => analysisCache.get(u) || null,
      setAnalysis: (u, a) => { analysisCache.set(u, a); const tempo = Number(a && a.track && a.track.tempo); if (tempo >= 45 && tempo <= 220) t.bpm = tempo; },
      setEscape: (fn) => { escapeHandler = fn; },
      challenge: !!settings.challenge, createLogo: (el) => createBsLogo(el, { getBeat: beatPulse }), beatPulse,
      finish: (result) => finishGame(t, result), exit: () => exitGame()
    };
    const game = typeof window !== "undefined" && window.BeatspaceGame;
    if (game && typeof game.start === "function") {
      placeholder.style.display = "none"; screens.game.classList.add("hasgame");
      try { state.game = { stop: game.start(ctx) || (() => {}) }; } catch (err) { console.error("[Beatspace] game failed to start", err); placeholder.style.display = ""; screens.game.classList.remove("hasgame"); state.game = null; }
    } else { placeholder.style.display = ""; state.game = null; }
    go("game", fromResults ? { dir: 1 } : undefined);
  }
  function stopGame() { try { if (state.game && typeof state.game.stop === "function") state.game.stop(); } catch (e) { console.error(e); } state.game = null; escapeHandler = null; screens.game.classList.remove("hasgame"); bind("gslot").innerHTML = ""; }
  function exitGame() { stopGame(); go("select"); }
  function finishGame(t, result) {
    stopGame();
    const accRaw = Number(result.accuracy) || 0, acc = clamp(Math.round(accRaw), 0, 100), score = Math.max(0, Math.round(result.score)), rank = result.rank || rankFromAccuracy(acc);
    const key = scoreKeyFor(t, !!result.challenge), byD = (save.scores[key] = save.scores[key] || {}), prevBest = byD[state.diff], isBest = !prevBest || score > prevBest.score;
    if (isBest) byD[state.diff] = { score, acc, rank, plays: (prevBest ? prevBest.plays : 0) + 1 }; else prevBest.plays = (prevBest.plays || 0) + 1;
    const rec = Object.assign({}, t); delete rec._ph; rec.at = Date.now();
    save.completed = [rec].concat(save.completed.filter((x) => x.uri !== t.uri)).slice(0, 500);
    persistSave();
    if (state.tab === "done") applyPool();
    state.lastResult = { t, result };
    const c = result.counts || {};
    bind("rtitle").textContent = `${t.title} · ${DIFFICULTIES[state.diff].name}`;
    bind("rscore").textContent = fmt(score);
    bind("rchips").innerHTML = `<span class="chip">${accRaw.toFixed(2)}%</span><span class="chip">RANK ${rank}</span><span class="chip">${result.maxCombo || 0}x MAX COMBO</span>${result.challenge ? '<span class="chip" style="color:#ff4f7b;border-color:#ff4f7b">CHALLENGE ×1.5</span>' : ""}`;
    bind("rdetail").textContent = `PERFECT ${c.perfect || 0} · GOOD ${c.good || 0} · OK ${c.ok || 0} · MISS ${c.miss || 0}`;
    bind("rbest").textContent = isBest ? T("newBest") : `BEST ${fmt(byD[state.diff].score)}`;
    bind("rretry").innerHTML = `${ICON.play(18)}<span>${T("retry")}</span>`; bind("rnext").innerHTML = `<span>${T("nextSong")}</span>`;
    paintRate(); paintResultButtons();
    go("results");
  }
  function paintResultButtons() { const lr = state.lastResult; if (!lr) return; bind("rfav").innerHTML = `${ICON.star}<span>${T(favSet.has(lr.t.uri) ? "unfavorite" : "favorite")}</span>`; }
  function paintRate() {
    const lr = state.lastResult; if (!lr) return;
    const v = Number(ratings()[lr.t.uri]) || 0;
    bind("rrate").innerHTML = Array.from({ length: 5 }, (_, i) => `<button type="button" data-act="rate" data-star="${i + 1}" aria-label="${i + 1}">${v >= i + 1 ? "★" : v >= i + 0.5 ? "◐" : "☆"}</button>`).join("") + `<small>${T("rateIt")}${v ? ` · ${v.toFixed(1)}` : ""}</small>`;
  }
  function rateTrack(n) { // click a star; click the selected star again for a half star (v23 behaviour)
    const lr = state.lastResult; if (!lr) return;
    const old = Number(ratings()[lr.t.uri]) || 0, next = old === n ? n - 0.5 : n;
    saveRating(lr.t.uri, next);
    const rows = lsGet("beatspace-rated-maps-v1", []).filter((x) => x.uri !== lr.t.uri);
    rows.push({ uri: lr.t.uri, name: lr.t.title, artist: lr.t.artist, rating: next, difficulty: DIFFICULTIES[state.diff].name, savedAt: Date.now() });
    lsSet("beatspace-rated-maps-v1", rows); paintRate();
  }

  /* ---------- actions ---------- */
  function step(d) { const n = visibleList().length; if (!n) return; state.sel = mod(state.sel + d, n); blip(560, 0.06); refresh(); schedulePreview(); const r = rowEls.get(currentTrackIndex()); if (r && app.contains(document.activeElement) && document.activeElement.classList.contains("row")) r.focus({ preventScroll: true }); }
  function toggleFullscreen() {
    const fail = () => toast("Full screen isn't available in this window", 4000);
    try {
      if (document.fullscreenElement) { document.exitFullscreen(); return; }
      const f = app.requestFullscreen || app.webkitRequestFullscreen; if (!f) { fail(); return; }
      const r = f.call(app); if (r && typeof r.catch === "function") r.catch(fail);
    } catch (e) { fail(); }
  }
  const onFs = () => { const b = app.querySelector(".fsbtn"); if (b) b.setAttribute("aria-pressed", String(!!document.fullscreenElement)); };
  document.addEventListener("fullscreenchange", onFs);
  function setDiff(d) { state.diff = clamp(d, 0, DIFFICULTIES.length - 1); blip(680, 0.06); refresh(); }
  function toggleSearch(force) {
    state.searchOpen = force === undefined ? !state.searchOpen : force;
    $(".searchwrap").classList.toggle("open", state.searchOpen);
    app.querySelector('[data-act="search"]').setAttribute("aria-expanded", String(state.searchOpen));
    if (state.searchOpen) bind("search").focus({ preventScroll: true });
    else { bind("search").value = ""; if (state.query) { state.query = ""; state.sel = 0; refresh(); } }
  }
  function mini(act) {
    const sp = SP();
    try {
      if (spotifyNow() && sp.Player) { if (act === "mprev") sp.Player.back(); else if (act === "mnext") sp.Player.next(); else sp.Player.togglePlay(); setTimeout(updateMini, 200); return; }
    } catch (e) { /* fall through to preview mode */ }
    if (act === "mprev") step(-1); else if (act === "mnext") step(1); else { state.preview = !state.preview; updateMini(); }
  }

  app.addEventListener("click", (e) => {
    if (state.srcOpen && !e.target.closest(".srcmenu,.srcbtn")) toggleSource(false);
    const tab = e.target.closest("[data-tab]");
    if (tab) { state.tab = tab.dataset.tab; blip(600, 0.06); applyPool(); schedulePreview(); return; }
    const homeBtn = e.target.closest("[data-homepl]");
    if (homeBtn) { const id = homeBtn.dataset.homepl; save.home = save.home === id ? "" : id; persistSave(); renderSourceMenu(); toast(save.home ? "This playlist will open when Beatspace starts" : "Starting playlist cleared"); blip(save.home ? 740 : 460, 0.08); const again = bind("srcmenu").querySelector(`[data-homepl="${id}"]`); if (again) again.focus(); return; }
    const srcItem = e.target.closest("[data-src]");
    if (srcItem) { const p = lib.playlists.find((x) => playlistId(x) === srcItem.dataset.src); toggleSource(false); blip(600, 0.06); if (p) openSource({ id: playlistId(p), name: p.name }); return; }
    const b = e.target.closest("[data-act]"); if (!b) return;
    switch (b.dataset.act) {
      case "start": blip(700, 0.12, "triangle"); go("select"); break;
      case "options": state.optionsReturn = state.screen; blip(520, 0.08); go("options"); break;
      case "options-back": blip(420, 0.08); go(state.optionsReturn || "start", { dir: -1 }); break;
      case "back": blip(420, 0.08); go("start", { dir: -1 }); break;
      case "search": toggleSearch(); break;
      case "like": toggleLike(currentTrack()); break;
      case "fav": toggleFav(currentTrack()); break;
      case "queue": { const t = currentTrack(); if (t) toggleQueue(t); break; }
      case "source": toggleSource(); break;
      case "rate": rateTrack(Number(b.dataset.star)); break;
      case "r-retry": startGame(true); break;
      case "r-next": step(1); go("select", { dir: -1 }); break;
      case "r-fav": if (state.lastResult) toggleFav(state.lastResult.t); break;
      case "diff-": setDiff(state.diff - 1); break;
      case "diff+": setDiff(state.diff + 1); break;
      case "play": openReady(); break;
      case "ready-play": startGame(); break;
      case "ready-back": blip(420, 0.08); go("select", { dir: -1 }); break;
      case "challenge": toggleChallenge(); break;
      case "fullscreen": toggleFullscreen(); break;
      case "mprev": case "mplay": case "mnext": mini(b.dataset.act); break;
      case "game-exit": exitGame(); break;
      case "results-exit": go("select", { dir: -1 }); break;
    }
  });
  bind("search").addEventListener("input", (e) => { state.query = e.target.value; state.sel = 0; refresh(); });

  // mouse wheel scrolls the song wheel
  let wheelAcc = 0, wheelLock = 0;
  wheel.addEventListener("wheel", (e) => {
    e.preventDefault(); wheelAcc += e.deltaY;
    const now = performance.now();
    if (Math.abs(wheelAcc) >= 40 && now - wheelLock > 110) { step(wheelAcc > 0 ? 1 : -1); wheelAcc = 0; wheelLock = now; }
  }, { passive: false });

  /* ---------- keyboard ---------- */
  function onKey(e) {
    if (!app.isConnected) return;
    const ae = document.activeElement, inInput = ae && ae.tagName === "INPUT";
    const insideApp = ae === document.body || app.contains(ae);
    if (!insideApp) return;
    const k = e.key, s = state.screen;
    if (k === "Escape") {
      e.preventDefault();
      if (state.srcOpen) toggleSource(false);
      else if (s === "select" && state.searchOpen) toggleSearch(false);
      else if (s === "select") { blip(420, 0.08); go("start", { dir: -1 }); }
      else if (s === "options") { blip(420, 0.08); go(state.optionsReturn || "start", { dir: -1 }); }
      else if (s === "game") { if (escapeHandler && escapeHandler()) return; exitGame(); }
      else if (s === "results") go("select", { dir: -1 });
      else if (s === "ready") { blip(420, 0.08); go("select", { dir: -1 }); }
      return;
    }
    if ((k === "f" || k === "F") && !inInput && s !== "game" && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); toggleFullscreen(); return; }
    if (state.srcOpen && (k === "ArrowDown" || k === "ArrowUp")) { e.preventDefault(); const items = $$(".srcitem"), i = items.indexOf(ae); if (items.length) items[mod((i < 0 ? 0 : i) + (k === "ArrowDown" ? 1 : -1), items.length)].focus(); return; }
    if (inInput) {
      if (k === "Enter" && s === "select" && state.query.trim()) { e.preventDefault(); runCatalogSearch(state.query); return; } // Enter = search all of Spotify
      if (k === "Enter" || k === "ArrowDown") { e.preventDefault(); const r = rowEls.get(currentTrackIndex()); if (r) r.focus(); }
      return;
    }
    if (s === "start") {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(k)) { e.preventDefault(); const bs = $$(".start .btns button"), i = bs.indexOf(ae); bs[mod((i < 0 ? 0 : i) + (k === "ArrowLeft" || k === "ArrowUp" ? -1 : 1), bs.length)].focus(); }
      else if (k === "Enter" && (ae === document.body || ae === app)) { e.preventDefault(); go("select"); }
    } else if (s === "select") {
      if (k === "ArrowDown") { e.preventDefault(); step(1); }
      else if (k === "ArrowUp") { e.preventDefault(); step(-1); }
      else if (k === "ArrowRight") { e.preventDefault(); setDiff(state.diff + 1); }
      else if (k === "ArrowLeft") { e.preventDefault(); setDiff(state.diff - 1); }
      else if (k === "Enter" && (ae === document.body || (ae.classList && ae.classList.contains("row")))) { e.preventDefault(); openReady(); }
      else if (k === "/" ) { e.preventDefault(); toggleSearch(true); }
    } else if (s === "ready") {
      if (k === "ArrowRight") { e.preventDefault(); setDiff(state.diff + 1); }
      else if (k === "ArrowLeft") { e.preventDefault(); setDiff(state.diff - 1); }
      else if (k === "c" || k === "C") { e.preventDefault(); toggleChallenge(); }
      else if (k === "Enter" && (ae === document.body || ae === app)) { e.preventDefault(); startGame(); }
    } else if (s === "options") {
      const rows = $$(".orow"), cur = ae && ae.closest ? ae.closest(".orow") : null, i = rows.indexOf(cur);
      if (k === "ArrowDown") { e.preventDefault(); rows[mod(i + 1, rows.length)].focus(); }
      else if (k === "ArrowUp") { e.preventDefault(); rows[mod(i < 0 ? 0 : i - 1, rows.length)].focus(); }
      else if (cur && k === "ArrowLeft") { e.preventDefault(); adjustRow(cur.dataset.row, -1); }
      else if (cur && k === "ArrowRight") { e.preventDefault(); adjustRow(cur.dataset.row, 1); }
      else if (cur && (k === "Enter" || k === " ") && ae === cur) { e.preventDefault(); if (cur.dataset.row === "reset") resetSettings(); else if (["hud", "pts", "art"].includes(cur.dataset.row)) adjustRow(cur.dataset.row, 1); else adjustRow(cur.dataset.row, 1); }
    }
  }
  document.addEventListener("keydown", onKey);

  /* ---------- Spotify events ---------- */
  const onSong = () => { live.uri = null; live.segs = null; updateMini(); };
  try { const sp = SP(); if (sp && sp.Player && sp.Player.addEventListener) sp.Player.addEventListener("songchange", onSong); } catch (e) { /* ignore */ }

  /* ---------- init ---------- */
  const stopLogo = createBsLogo(bind("logomark"), { getBeat: beatPulse, active: () => state.screen === "start" });
  buildOptions(); applyI18n(); refresh(); retarget(true); initLibrary();
  setTimeout(() => focusFirst("start"), 100);

  // public hooks for the gameplay layer
  window.BeatspaceUI = { recordResult: (ti, diffIndex, r) => { state.diff = diffIndex; finishGame(TRACKS[ti], r); }, getSettings: () => Object.assign({}, settings), getState: () => ({ screen: state.screen }) };

  return function unmount() {
    spAlive = false; cancelPreview(); clearTimeout(infoTimer); clearTimeout(toastTimer); clearTimeout(rememberTimer); stopLogo();
    running = false; cancelAnimationFrame(loopRaf); cancelAnimationFrame(palRaf); clearInterval(miniTimer);
    document.removeEventListener("keydown", onKey); document.removeEventListener("fullscreenchange", onFs); if (ro) ro.disconnect(); else window.removeEventListener("resize", rescale);
    try { const sp = SP(); if (sp && sp.Player && sp.Player.removeEventListener) sp.Player.removeEventListener("songchange", onSong); } catch (e) { /* ignore */ }
    stopGame();
  };
}

/* ------------------------------------------------------------------ *
 *  Gameplay engine (ported from Beatspace v23)
 *  Beatmap generation from Spotify audio analysis, hit judging, sliders,
 *  spinners, health, Invincible/Checkpoint modes, scratch-on-fail, smart
 *  skip, lyrics background and live-input FFT. Mounted into the game
 *  screen through window.BeatspaceGame.start(ctx).
 * ------------------------------------------------------------------ */
const gFind=(a,t)=>{let l=0,h=a.length-1,r=0;while(l<=h){let m=(l+h)>>1;if(a[m].start<=t){r=m;l=m+1;}else h=m-1;}return r;};
const gSeed=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const gRandom=s=>()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};
 const G_DIFF={Easy:{density:.38,gap:.72,approach:1550,r:38,slider:.035,spinner:.004,jump:.18},Normal:{density:.58,gap:.48,approach:1250,r:32,slider:.085,spinner:.012,jump:.25},Hard:{density:.82,gap:.30,approach:950,r:27,slider:.16,spinner:.03,jump:.34},Expert:{density:1,gap:.20,approach:780,r:23,slider:.24,spinner:.05,jump:.42}};
const G_CSS = `
.bsg{position:absolute;inset:0;display:flex;flex-direction:column;color:#fff}
.bsg *{box-sizing:border-box}
.bsg .g-stage{position:relative;flex:1;min-height:0;overflow:hidden}
.bsg canvas{width:100%;height:100%;display:block;touch-action:none;outline:none}
.bsg .g-hud{position:absolute;top:18px;left:30px;right:30px;display:flex;justify-content:space-between;pointer-events:none;text-shadow:0 2px 8px #000}
.bsg .g-hud small{font-size:13px;letter-spacing:2px;color:#bdb3dc;font-weight:800}
.bsg .g-num{font-size:34px;font-weight:900}
.bsg .g-health{position:absolute;top:86px;left:30px;right:30px;height:7px;background:#ffffff25;border-radius:8px;pointer-events:none}
.bsg .g-health i{display:block;height:100%;width:100%;border-radius:8px;background:var(--A);box-shadow:0 0 14px rgba(var(--Ar),.7)}
.bsg .g-beat{position:absolute;top:14px;left:50%;width:14px;height:14px;border-radius:50%;background:var(--C);box-shadow:0 0 16px 5px rgba(var(--Cr),.5);transform:translateX(-50%);pointer-events:none;opacity:.2}
.bsg .g-lyrics{position:absolute;inset:18% 12% 18%;z-index:1;display:none;align-items:center;justify-content:center;text-align:center;pointer-events:none;font-size:clamp(24px,3vw,46px);font-weight:900;line-height:1.3;color:#fff;text-shadow:0 3px 20px #000,0 0 30px #000;white-space:pre-wrap;opacity:.42;padding:20px}
.bsg .g-lyrics.show{display:flex}
.bsg .g-count{position:absolute;top:18%;left:50%;transform:translateX(-50%);font-size:96px;font-weight:900;text-shadow:0 4px 22px #000,0 0 40px rgba(var(--Ar),.6);pointer-events:none;z-index:2}
.bsg .g-judge{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:30px;font-weight:900;pointer-events:none;text-shadow:0 2px 12px #000;opacity:0}
.bsg .g-judge.pop{animation:bsgPop .42s ease-out both}
@keyframes bsgPop{0%{opacity:0;transform:translate(-50%,-35%) scale(.65)}22%{opacity:1;transform:translate(-50%,-50%) scale(1.16)}100%{opacity:0;transform:translate(-50%,-70%) scale(1)}}
.bsg .g-judge.fail{color:#ff668a}.bsg .g-judge.ok{color:var(--A)}
.bsg .g-diag{position:absolute;right:16px;bottom:16px;z-index:3;max-width:520px;padding:10px 12px;background:#090910e8;border:1px solid rgba(var(--Ar),.4);border-radius:9px;color:#e9e1ff;font:12px/1.5 monospace;font-style:normal;pointer-events:none;white-space:pre-wrap;display:none}
.bsg .g-diag.show{display:block}
.bsg .g-overlay{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;background:rgba(10,7,20,.86);padding:20px}
.bsg .g-panel{width:min(760px,96%);padding:34px 40px;background:rgba(16,11,30,.96);border:3px solid var(--A);border-radius:28px;box-shadow:0 0 50px rgba(var(--Ar),.35);text-align:center}
.bsg .g-logo{width:210px;height:124px;margin:0 auto 4px}.bsg .g-logo svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 12px rgba(var(--Ar),.5))}
.bsg .g-panel h2{margin:0 0 10px;font-size:44px;font-weight:900;color:var(--A);text-shadow:2px 0 #ff3b6e66,-2px 0 #38d6ff66}
.bsg .g-panel p{margin:0;color:#bdb3dc;font-size:19px;line-height:1.5;font-style:normal;font-weight:600}
.bsg .g-stats{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:20px}
.bsg .g-stats div{min-width:130px;padding:12px 16px;border-radius:16px;border:2px solid rgba(255,255,255,.2)}
.bsg .g-stats b{display:block;font-size:26px}.bsg .g-stats small{font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#bdb3dc}
.bsg .g-actions{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:26px}
.bsg .g-btn{height:46px;padding:0 24px;border-radius:23px;border:3px solid var(--A);background:rgba(16,11,30,.92);color:var(--A);font-weight:900;font-size:16px;letter-spacing:.5px;transition:transform .15s,background .2s}
.bsg .g-btn:hover{transform:translateY(-2px)}
.bsg .g-btn.primary{border-color:#0a0714;background:var(--A);color:var(--ink);box-shadow:0 0 22px rgba(var(--Ar),.47)}
.bsg .g-foot{height:56px;flex:none;display:flex;align-items:center;gap:16px;padding:0 30px;background:rgba(10,7,20,.88);border-top:2px solid rgba(var(--Ar),.4)}
.bsg .g-foot small{font-size:14px;font-weight:800;color:#bdb3dc;font-style:normal}
.bsg .g-bar{flex:1;height:6px;background:#ffffff25;border-radius:6px;overflow:hidden}
.bsg .g-bar i{display:block;height:100%;width:0;background:var(--A)}
.bsg .g-status{max-width:380px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bsg .g-foot .g-btn{height:36px;padding:0 16px;font-size:13px;border-width:2px}
`;

/* ------------------------------------------------------------------ *
 *  Rhythm analysis (new in V30)
 *  Replaces "random beats + loud transients" with:
 *   1. a tempo/beat grid from Spotify's beats (octave-corrected, local beat length),
 *   2. an onset-strength curve (loudness rise, attack, timbre novelty) from segments,
 *   3. onsets classified against the local grid (on-beat, off-beat "and", 16ths, triplets, free),
 *   4. a systematic onset-vs-beat lag estimate, so notes land on the audio rather than the marker,
 *   5. difficulty rules that pick notes by strength and grid slot, incl. off-beat notes.
 * ------------------------------------------------------------------ */
const gMed = (a) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const gQuant = (sorted, p) => (sorted.length ? sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))))] : 1);
const G_SLOTS = [[0, "beat"], [0.25, "sub"], [1 / 3, "trip"], [0.5, "off"], [2 / 3, "trip"], [0.75, "sub"], [1, "beat"]];

/** Onset strength 0..1 for every segment start. */
function gOnsetStrengths(an) {
  const ss = (an && an.segments) || [], out = [];
  for (let i = 1; i < ss.length; i++) {
    const s = ss[i], p = ss[i - 1], t = Number(s.start); if (!Number.isFinite(t)) continue;
    const ls = Number(s.loudness_start), lp = Number(p.loudness_start), lm = Number(s.loudness_max), lmt = Number(s.loudness_max_time);
    const rise = Number.isFinite(ls) && Number.isFinite(lp) ? Math.max(0, ls - lp) : 0;
    const attack = Number.isFinite(lm) && Number.isFinite(ls) ? Math.max(0, lm - ls) : 0;
    const sharp = Number.isFinite(lmt) ? clamp(1 - lmt / 0.12, 0, 1) : 0.5;
    let tn = 0;
    if (s.timbre && p.timbre && s.timbre.length > 4) { let d = 0; for (let k = 1; k < 5; k++) d += Math.pow((s.timbre[k] || 0) - (p.timbre[k] || 0), 2); tn = clamp(Math.sqrt(d) / 70, 0, 1); }
    const lvl = clamp(((Number.isFinite(lm) ? lm : -25) + 48) / 38, 0.05, 1), conf = clamp(Number(s.confidence) || 0.6, 0.2, 1);
    // a timbre-only change with no loudness rise or attack is a decay/transition, not a hit
    const gate = rise < 1.5 && attack < 3 ? 0.25 : 1;
    const strength = clamp((0.4 * clamp(rise / 18, 0, 1) + 0.25 * clamp(attack / 20, 0, 1) + 0.2 * tn + 0.15 * sharp) * (0.55 + 0.45 * lvl) * (0.6 + 0.4 * conf) * 1.9 * gate, 0, 1);
    out.push({ t, strength, lvl });
  }
  return out;
}

/** Tempo, beat grid, classified onsets and the song's rhythmic profile. Pure: no DOM, no closure state. */
function gRhythm(an, opts) {
  opts = opts || {};
  const B = ((an && an.beats) || []).map((b) => Number(b.start)).filter((t) => Number.isFinite(t) && t >= 0).sort((a, b) => a - b);
  const conf = ((an && an.beats) || []).map((b) => Number(b.confidence) || 0.6);
  const explicit = Number(an && an.track && an.track.tempo), fb = Number(opts.fallbackBpm);
  const ibis = []; for (let i = 1; i < B.length; i++) { const dt = B[i] - B[i - 1]; if (dt >= 0.2 && dt <= 2) ibis.push(dt); }
  const medI = gMed(ibis), inferred = medI ? 60 / medI : 0;
  let bpm;
  if (inferred) bpm = explicit >= 45 && explicit <= 220 ? [explicit, explicit / 2, explicit * 2].filter((v) => v >= 45 && v <= 220).sort((a, b) => Math.abs(a - inferred) - Math.abs(b - inferred))[0] : clamp(inferred, 45, 220);
  else if (explicit >= 45 && explicit <= 220) bpm = explicit; else if (fb >= 45 && fb <= 220) bpm = fb; else bpm = 120;
  const stability = ibis.length ? ibis.filter((x) => Math.abs(x - medI) / medI < 0.08).length / ibis.length : 0;
  const beatLen = medI || 60 / bpm;
  const empty = { bpm, stability, beats: [], lag: 0, bias: 0, swing: false, onsets: [], barSet: new Set(), phaseAt: (t) => (((t / beatLen) % 1) + 1) % 1, gridAt: null, beatLen, counts: { beat: 0, off: 0, sub: 0, trip: 0, free: 0 } };
  if (B.length < 4) return empty;

  // local beat length: median of the surrounding intervals, so tempo drift and rubato don't break the grid
  const L = B.map((_, i) => { const w = []; for (let k = Math.max(1, i - 2); k <= Math.min(B.length - 1, i + 3); k++) { const dt = B[k] - B[k - 1]; if (dt >= 0.2 && dt <= 2) w.push(dt); } return w.length ? gMed(w) : beatLen; });
  const gridAt = (t) => {
    if (t < B[0]) { const len = L[0], k = Math.ceil((B[0] - t) / len); return { i: -k, start: B[0] - k * len, len }; }
    let lo = 0, hi = B.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (B[mid] <= t) lo = mid; else hi = mid - 1; }
    if (lo === B.length - 1) { const len = L[lo], k = Math.floor((t - B[lo]) / len); return { i: lo + k, start: B[lo] + k * len, len }; }
    return { i: lo, start: B[lo], len: B[lo + 1] - B[lo] || L[lo] };
  };
  const phaseAt = (t) => { const g = gridAt(t); return clamp((t - g.start) / g.len, 0, 0.9999); };
  const barSet = new Set(); const bars = ((an && an.bars) || []).map((b) => Number(b.start)).filter(Number.isFinite);
  for (const bs of bars) { const g = gridAt(bs); const k = Math.abs(bs - g.start) <= Math.abs(bs - (g.start + g.len)) ? g.i : g.i + 1; barSet.add(k); }

  const onsets = gOnsetStrengths(an);
  // systematic lag between the beat markers and where the audio really hits (median over the strong, near-beat onsets)
  const med = gMed(onsets.map((o) => o.strength)), deltas = [];
  for (const o of onsets) { if (o.strength < med) continue; const g = gridAt(o.t), d0 = o.t - g.start, d1 = o.t - (g.start + g.len), d = Math.abs(d0) <= Math.abs(d1) ? d0 : d1; if (Math.abs(d) <= 0.09) deltas.push(d); }
  const lag = deltas.length >= 8 ? clamp(gMed(deltas), -0.05, 0.06) : 0;

  const classified = new Map(), counts = { beat: 0, off: 0, sub: 0, trip: 0, free: 0 }, sums = { beat: 0, off: 0, sub: 0, trip: 0, free: 0 };
  for (const o of onsets) {
    if (o.strength < 0.1) continue; // noise floor: tiny segment changes are not hits
    const ta = o.t - lag, g = gridAt(ta), phase = (ta - g.start) / g.len;
    let best = null, bd = Infinity; for (const [slot, kind] of G_SLOTS) { const d = Math.abs(phase - slot) * g.len; if (d < bd) { bd = d; best = { slot, kind }; } }
    const tol = Math.min(0.075, 0.16 * g.len);
    let c;
    if (bd <= tol) { const bi = best.slot === 1 ? g.i + 1 : g.i, slot = best.slot === 1 ? 0 : best.slot; c = { t: g.start + best.slot * g.len + lag, kind: best.kind === "beat" ? "beat" : best.kind, slot, beatIndex: bi, strength: o.strength, lvl: o.lvl, key: bi + ":" + slot.toFixed(3) }; }
    else c = { t: o.t, kind: "free", slot: -1, beatIndex: g.i, strength: o.strength, lvl: o.lvl, key: "f:" + o.t.toFixed(3) };
    const prev = classified.get(c.key); if (!prev || prev.strength < c.strength) classified.set(c.key, c);
  }
  const list = [...classified.values()].sort((a, b) => a.t - b.t);
  for (const c of list) { counts[c.kind]++; sums[c.kind] += c.strength; }
  const bias = sums.beat > 0 ? sums.off / sums.beat : sums.off > 0 ? 2 : 0;
  return { bpm, stability, beats: B, beatConf: conf, lag, bias, swing: sums.trip > sums.off * 1.2 && counts.trip >= 8, onsets: list, barSet, phaseAt, gridAt, beatLen, counts };
}

/** Choose the notes for one difficulty. Returns [{t, kind, strength, energy, off}] sorted by time. */
function gSelectNotes(r, diffName, d, dur) {
  const B = r.beats, strengthAt = new Map();
  for (const o of r.onsets) if (o.kind === "beat") strengthAt.set(o.beatIndex, Math.max(strengthAt.get(o.beatIndex) || 0, o.strength));
  const beatCands = B.map((t, i) => { const s = strengthAt.has(i) ? strengthAt.get(i) : 0.12 + 0.2 * (r.beatConf[i] || 0.6); return { t: t + r.lag, kind: "beat", strength: s, bar: r.barSet.has(i), i }; });
  const subs = r.onsets.filter((o) => o.kind !== "beat");
  const subSorted = subs.map((o) => o.strength).sort((a, b) => a - b), beatSorted = beatCands.map((b) => b.strength).sort((a, b) => a - b);
  const sync = r.bias > 0.85; // songs that accent the off-beats: let them carry Easy/Normal too
  const R = {
    Easy: { beat: (b) => b.bar || b.i % 2 === 0, drop: 0, off: sync ? 0.88 : 2, sub: 2, trip: 2, free: 2 },
    Normal: { beat: () => true, drop: 0.25, off: sync ? 0.6 : 0.74, sub: 2, trip: sync ? 0.85 : 2, free: 2 },
    Hard: { beat: () => true, drop: 0.1, off: 0.5, sub: 0.84, trip: 0.7, free: 2 },
    Expert: { beat: () => true, drop: 0, off: 0.3, sub: 0.62, trip: 0.5, free: 0.86 }
  }[diffName] || { beat: () => true, drop: 0.2, off: 0.7, sub: 2, trip: 2, free: 2 };
  const thr = (p) => (p > 1 ? Infinity : gQuant(subSorted, p)), beatMin = gQuant(beatSorted, R.drop);
  const cands = [];
  for (const b of beatCands) { if (!R.beat(b)) continue; if (!b.bar && b.strength < beatMin) continue; cands.push({ t: b.t, kind: "beat", strength: b.strength, score: b.strength + (b.bar ? 0.25 : 0) + 0.05 }); }
  for (const o of subs) { if (o.strength < thr(R[o.kind])) continue; cands.push({ t: o.t, kind: o.kind, strength: o.strength, score: o.strength + (sync && o.kind === "off" ? 0.1 : 0) }); }
  cands.sort((a, b) => a.t - b.t);
  const out = [], hi = dur - 0.4;
  for (const c of cands) {
    if (!(c.t > 0.15 && c.t < hi)) continue;
    const last = out[out.length - 1];
    if (!last || c.t - last.t > d.gap) { out.push(c); continue; }
    if (c.score > last.score + 0.12) { const prev = out[out.length - 2]; if (!prev || c.t - prev.t > d.gap) out[out.length - 1] = c; } // a clearly stronger hit wins the slot
  }
  return out.map((c) => ({ t: c.t, kind: c.kind, strength: c.strength, energy: clamp(0.35 + c.strength * 0.65, 0.05, 1), off: c.kind === "off" || c.kind === "sub" || c.kind === "trip" }));
}

/* ------------------------------------------------------------------ *
 *  BS wave logo
 *  The letters B and S are drawn as five parallel "wavelength" lines. A travelling sine wave
 *  displaces every line along its normal, and a pulse input (0..1, the beat) drives the wave
 *  height and the spread between the lines, so the mark vibrates to the music.
 * ------------------------------------------------------------------ */
const BS_OFFS = [-10, -5, 0, 5, 10];
const BS_GEOM = (() => {
  const bez = (p0, p1, p2, p3, n) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; };
  const line = (a, b) => { const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)), o = []; for (let i = 0; i <= n; i++) o.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); return o; };
  const join = (...parts) => { const o = []; for (const p of parts) for (let i = o.length ? 1 : 0; i < p.length; i++) o.push(p[i]); return o; };
  const B1 = join(line([30, 114], [30, 16]), line([30, 16], [66, 16]), bez([66, 16], [94, 16], [94, 62], [66, 62], 16), line([66, 62], [30, 62]));
  const B2 = join(bez([66, 62], [104, 62], [104, 114], [66, 114], 18), line([66, 114], [30, 114]));
  const S = join(bez([192, 36], [190, 18], [174, 14], [158, 14], 12), bez([158, 14], [138, 14], [126, 24], [126, 42], 12), bez([126, 42], [126, 58], [142, 62], [160, 67], 12), bez([160, 67], [180, 72], [194, 78], [194, 92], 12), bez([194, 92], [194, 108], [178, 116], [160, 116], 12), bez([160, 116], [140, 116], [128, 108], [126, 92], 12));
  // unit normals from neighbouring samples
  return [B1, B2, S].map((pts) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return { x: p[0], y: p[1], nx: -dy / l, ny: dx / l }; }));
})();
/** SVG path data for each of the five lines. t = seconds, pulse = beat 0..1 */
function bsLogoPaths(t, pulse) {
  const amp = 1.1 + pulse * 3.0, spread = 1 + pulse * 0.16, w = 3.2 + pulse * 1.6;
  return BS_OFFS.map((off, k) => {
    let d = "";
    for (const poly of BS_GEOM) {
      for (let i = 0; i < poly.length; i++) {
        const p = poly[i], disp = amp * Math.sin(6.2832 * (p.x * 0.031 + p.y * 0.017) - w * t + k * 0.55), o = off * spread + disp;
        d += (i ? "L" : "M") + (p.x + p.nx * o).toFixed(1) + " " + (p.y + p.ny * o).toFixed(1);
      }
    }
    return d;
  });
}
/* DOM */
function createBsLogo(container, opts) {
  opts = opts || {};
  const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 220 130"); svg.setAttribute("class", "bslogo"); svg.setAttribute("aria-hidden", "true");
  const cols = ["var(--C)", "var(--A)", "#fff", "var(--A)", "var(--C)"], ws = [1.6, 2.2, 3.2, 2.2, 1.6], ops = [0.6, 0.85, 1, 0.85, 0.6];
  const paths = BS_OFFS.map((o, k) => { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); p.setAttribute("stroke", cols[k]); p.setAttribute("stroke-width", ws[k]); p.setAttribute("stroke-opacity", ops[k]); svg.appendChild(p); return p; });
  container.appendChild(svg);
  const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0, stopped = false, smooth = 0.2;
  function frame() {
    if (stopped || !svg.isConnected) { stopped = true; return; }
    raf = requestAnimationFrame(frame);
    if (opts.active && !opts.active()) return;
    const raw = opts.getBeat ? opts.getBeat() : 0.3;
    smooth += (raw - smooth) * (raw > smooth ? 0.6 : 0.16); // fast attack, slower release
    const d = bsLogoPaths(performance.now() / 1000, reduce ? 0.25 : smooth);
    for (let k = 0; k < paths.length; k++) paths[k].setAttribute("d", d[k]);
    svg.style.transform = `scale(${(1 + smooth * 0.045).toFixed(3)})`;
  }
  frame();
  return function stop() { stopped = true; cancelAnimationFrame(raf); svg.remove(); };
}

function startBeatspaceGame(ctx) {
  const S = ctx.getSettings();
  const diffName = { EASY: "Easy", NORMAL: "Normal", HARD: "Hard", EXPERT: "Expert" }[ctx.difficulty.name] || "Normal";
  // v23 read everything from one cfg object; keep that shape so the ported code stays recognisable.
  const challenge = !!ctx.challenge, mult = challenge ? 1.5 : 1; // challenge: strict 120 ms window, double health loss, half regen, no assists, x1.5 score
  const cfg = Object.create(S, { difficulty: { value: diffName }, albumBackground: { get: () => S.backgroundMode === "album" }, hitWindow: { value: challenge ? 120 : S.hitWindow }, invincible: { value: challenge ? false : S.invincible }, checkpoints: { value: challenge ? false : S.checkpoints } });
  const diff = G_DIFF, TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t;
  const player = spPlayer, item = spItem, uri = itemUri, progress = spProgress, playing = spPlaying, act = spAct, analysisFor = spAnalysisFor;
  const duration = (x) => Number(x?.duration?.milliseconds || x?.duration_ms || x?.duration || 0) / 1000;
  const tk = ctx.track, container = ctx.container;
  const fsTarget = () => container.closest(".bsx") || document.documentElement;

  const root = document.createElement("div");
  root.className = "bsg";
  root.innerHTML = `<style>${G_CSS}</style>
    <div class="g-stage"><canvas tabindex="0"></canvas>
      <div class="g-hud"><div><small>SCORE</small><div class="g-num g-score">0</div></div><div style="text-align:right"><small>ACCURACY · COMBO</small><div class="g-num g-acc">—% · 0x</div></div></div>
      <div class="g-health"><i></i></div><div class="g-beat"></div><div class="g-lyrics"></div><div class="g-count"></div><div class="g-judge"></div><div class="g-diag"></div>
      <div class="g-overlay"><div class="g-panel"></div></div>
    </div>
    <div class="g-foot"><small class="g-elapsed">0:00</small><div class="g-bar"><i></i></div><small class="g-dur">0:00</small><small class="g-status"></small><button class="g-btn" data-g="full" title="Full screen (F)">FULL SCREEN · F</button><button class="g-btn" data-g="pause">PAUSE · P</button></div>`;
  container.appendChild(root);
  const $ = (s) => root.querySelector(s), canvas = $("canvas"), g2 = canvas.getContext("2d"), stage = $(".g-stage"), overlay = $(".g-overlay");
  let dead = false, raf = 0, timer = 0, liveTimer = 0, live = null, listener = false, finished = false, logoStop = null;
   let runToken=0,ignorePauseUntil=0,lastCheckpoint=0,cursorTrail=[],lyricsLines=[],lyricsEntries=[],W=800,H=500,dpr=1,rect={x:0,y:0,w:800,h:500},track=null,trackUri="",analysis=null,map=[],mode="loading",health=1,score=0,combo=0,maxCombo=0,total=0,earned=0,counts={perfect:0,good:0,ok:0,miss:0},cursor={x:0,y:0},effects=[],trackDuration=0,gameTime=0,lastFrameTs=0,loopActive=false,spotifyProgress=NaN,albumImg=null,beatOrigin=0,clockSource="RAF";let notPlayingSince=0,pausedAt=0,spaceTimer=0;
   const time=()=>gameTime,fmt=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0");};
  const status = (s) => { const el = $(".g-status"); if (el) el.textContent = s; };
  if (!S.hud) { $(".g-hud").style.display = "none"; $(".g-health").style.display = "none"; }

  function resize() {
    W = Math.max(320, stage.clientWidth); H = Math.max(250, stage.clientHeight);
    const r = canvas.getBoundingClientRect(), ratio = r.width && canvas.clientWidth ? r.width / canvas.clientWidth : 1; // the game screen sits inside a scaled 1440x810 stage
    dpr = clamp((window.devicePixelRatio || 1) * ratio, 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    let w = W, h = H; if (w / h > 4 / 3) w = h * 4 / 3; else h = w * 4 / 3;
    rect = { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(stage);
  window.addEventListener("resize", resize);
  resize();

  function show(title, desc, buttons, stats) {
    overlay.style.display = "flex";
    const p = $(".g-panel"); p.innerHTML = `<h2>${title}</h2><p>${desc}</p>`;
    if (stats) { const g = document.createElement("div"); g.className = "g-stats"; Object.entries(stats).forEach(([k, v]) => { const d = document.createElement("div"); d.innerHTML = `<b>${v}</b><small>${k}</small>`; g.append(d); }); p.append(g); }
    const a = document.createElement("div"); a.className = "g-actions";
    buttons.forEach((b) => { const el = document.createElement("button"); el.className = "g-btn" + (b.primary ? " primary" : ""); el.textContent = b.label; el.onclick = b.fn; a.append(el); });
    p.append(a);
    const first = a.querySelector(".primary") || a.firstChild; if (first && first.focus) first.focus({ preventScroll: true });
  }

  /* ---- ported from v23: beatmap generation ---- */
   function sigAt(t){if(!analysis)return{energy:.5,onset:0};const ss=analysis.segments||[],s=ss[gFind(ss,t)]||{},prev=ss[Math.max(0,gFind(ss,t)-1)]||s;const start=Number(s.loudness_start),prior=Number(prev.loudness_start),peak=Number(s.loudness_max);const rise=Number.isFinite(start)&&Number.isFinite(prior)?Math.max(0,start-prior):0,peakRise=Number.isFinite(peak)&&Number.isFinite(start)?Math.max(0,peak-start):0;return{energy:clamp(((Number(s.loudness_max)||-25)+48)/38,.05,1),onset:clamp(rise/12+peakRise/18,0,1),pitches:s.pitches||[],timbre:s.timbre||[]};}
 function beatStarts(){return (analysis?.beats||[]).map(b=>Number(b.start)).filter(t=>Number.isFinite(t)&&t>=0).sort((a,b)=>a-b);}
 function median(a){if(!a.length)return 0;const x=a.slice().sort((p,q)=>p-q);return x[Math.floor(x.length/2)];}
 function detectedBpm(){const explicit=Number(analysis?.track?.tempo),starts=beatStarts(),intervals=[];for(let i=1;i<starts.length;i++){const dt=starts[i]-starts[i-1];if(dt>=.25&&dt<=1.5)intervals.push(dt);}const inferred=intervals.length?60/median(intervals):0;if(inferred){if(Number.isFinite(explicit)&&explicit>=45&&explicit<=220){const choices=[explicit,explicit/2,explicit*2].filter(v=>v>=45&&v<=220);return choices.sort((a,b)=>Math.abs(a-inferred)-Math.abs(b-inferred))[0];}return clamp(inferred,45,220);}if(Number.isFinite(explicit)&&explicit>=45&&explicit<=220)return explicit;return Number(tk.bpm)>=45&&Number(tk.bpm)<=220?Number(tk.bpm):120;}
 function onsetEvents(){const ss=analysis?.segments||[],out=[];for(let i=1;i<ss.length;i++){const t=Number(ss[i].start),a=sigAt(t);if(Number.isFinite(t)&&a.onset>=.48&&a.energy>=.2)out.push({t,kind:"onset",confidence:clamp(a.onset,.2,1),energy:a.energy,index:i});}return out;}
 function beatEvents(){const starts=beatStarts();if(starts.length)return starts.map((t,i)=>({t,kind:"beat",confidence:Number(analysis.beats[i]?.confidence)||.7,index:i}));return[];}
 function onsetPhase(onsets,beat){if(!onsets.length||!beat)return 0;const bins=48,scores=new Array(bins).fill(0);for(const e of onsets){const phase=((e.t%beat)+beat)%beat,idx=Math.round(phase/beat*bins)%bins;scores[idx]+=Math.max(.1,e.confidence||.1);}let best=0;for(let i=1;i<bins;i++)if(scores[i]>scores[best])best=i;return best/bins*beat;}
   let rhythm=null;
   function makeMap(){
  const d=diff[diffName],rand=gRandom(gSeed(trackUri+diffName)),dur=trackDuration||Number(analysis?.track?.duration)||180,onsets=onsetEvents();
  rhythm=gRhythm(analysis,{fallbackBpm:Number(tk.bpm)});
  const bpm=rhythm.bpm,beat=60/bpm,useGrid=rhythm.beats.length>=4;
  let selected=[];
  if(useGrid){beatOrigin=rhythm.beats[0];selected=gSelectNotes(rhythm,diffName,d,dur);}
  else{ // no usable beats from Spotify: BPM grid + snapped transients (v23 behaviour)
    beatOrigin=onsetPhase(onsets,beat);const c=[],step=beat*(diffName==="Hard"||diffName==="Expert"?.5:1);
    for(let t=beatOrigin+.6;t<dur-.5;t+=step){const sig=sigAt(t);c.push({t,energy:sig.energy,kind:"estimated-grid"});}
    for(const e of onsets){let t=e.t;if(beat>0){const q=Math.round((t-beatOrigin)/beat),snap=beatOrigin+q*beat,half=beatOrigin+(Math.round((t-beatOrigin)/(beat/2))*(beat/2));const candidate=Math.abs(t-snap)<=Math.abs(t-half)?snap:half;if(Math.abs(t-candidate)<=.18)t=candidate;}const threshold=diffName==="Easy"?.78:diffName==="Normal"?.66:.54;if(e.confidence>=threshold&&rand()<(diffName==="Easy"?.07:diffName==="Normal"?.20:.38))c.push({...e,t,kind:"audio-onset",energy:Math.max(e.energy,e.confidence)});}
    c.sort((a,b)=>Number(a.t)-Number(b.t));for(const e of c){const stamp=Number(e.t);if(Number.isFinite(stamp)&&stamp>.15&&stamp<dur-.4&&(!selected.length||stamp-selected[selected.length-1].t>d.gap))selected.push({...e,t:stamp});}
  }
  if(live?.events?.length){const extra=live.events.filter(e=>e.t>.45&&e.t<dur-.4).map(e=>({t:e.t,kind:"live-onset",energy:e.energy||.55})),all=selected.concat(extra).sort((a,b)=>a.t-b.t);selected=[];for(const e of all)if(!selected.length||e.t-selected[selected.length-1].t>d.gap)selected.push(e);}
  let prev={x:.5,y:.5};map=selected.map((e,i)=>{let x=.16+rand()*.68,y=.16+rand()*.68,dx=x-prev.x,dy=y-prev.y,dist=Math.hypot(dx,dy);if(dist>d.jump){x=prev.x+dx/dist*d.jump;y=prev.y+dy/dist*d.jump;}x=clamp(x,.13,.87);y=clamp(y,.13,.87);let type="circle",next=selected[i+1],gap=next?next.t-e.t:0;if(i>3&&gap>1.5&&rand()<d.spinner*(.5+e.energy))type="spinner";else if(i>1&&gap>.85&&rand()<d.slider*(.4+e.energy))type="slider";const o={id:i,t:e.t,x,y,type,n:i+1,energy:e.energy||.5,off:!!e.off,hit:false,miss:false};if(type==="slider"){const bend=(rand()-.5)*.4;o.points=[{x,y},{x:clamp((x+prev.x)/2+bend,.1,.9),y:clamp((y+prev.y)/2-bend,.1,.9)},{x:clamp((x+prev.x)/2-bend,.1,.9),y:clamp((y+prev.y)/2+bend,.1,.9)},{x:clamp(x+(rand()-.5)*.4,.1,.9),y:clamp(y+(rand()-.5)*.4,.1,.9)}];o.end=e.t+clamp(gap*.55,.55,.95);}if(type==="spinner"){o.end=e.t+clamp(gap*.36,.35,.65);o.rot=0;o.need=1.6;}prev={x,y};return o;});
  // off-beat notes sit between the on-beat notes around them (a left-right bounce), so the pattern follows the rhythm instead of jumping at random
  for(let i=1;i<map.length-1;i++){const o=map[i],a=map[i-1],b=map[i+1];if(!o.off||o.type!=="circle"||a.off||b.off)continue;const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,side=(rand()-.5)*.16;o.x=clamp((a.x+b.x)/2-dy/l*side,.13,.87);o.y=clamp((a.y+b.y)/2+dx/l*side,.13,.87);}
  if(!map.length)for(let t=beatOrigin+1;t<dur-1;t+=beat)map.push({id:map.length,t,x:.5+(rand()-.5)*.4,y:.5+(rand()-.5)*.4,type:"circle",n:map.length+1,hit:false,miss:false});
  resetStats();const source=useGrid?`Spotify beats + ${rhythm.onsets.length} classified onsets`:analysis?`audio transient / ${bpm.toFixed(1)} BPM estimate`:`${bpm.toFixed(1)} BPM fallback`,offN=map.filter(o=>o.off).length;const msg=`${map.length} objects · ${bpm.toFixed(1)} BPM · ${source} · ${offN} off-beat · ${diffName}`;status(useGrid?"Beat grid + off-beat analysis ready":"Audio-analysis tempo map ready");mapReady(msg);
 }
   function resetStats(){lastCheckpoint=0;health=1;score=combo=maxCombo=total=earned=0;counts={perfect:0,good:0,ok:0,miss:0};effects=[];map.forEach(o=>{o.hit=false;o.miss=false;o.rot=0;o.follow=false;o.followOk=true;o.followTime=0;o.followTotal=0;o.tailJudged=false;o.lastFollowTime=0;o.leftPath=false;});}
  function mapReady(msg) { if (dead) return; status(msg); start(); } // v23 showed a READY menu here; difficulty is now picked on the song-select card, so go straight to the countdown

  /* ---- ported from v23: lyrics ---- */
   async function loadLyrics(){lyricsLines=[];lyricsEntries=[];const el=$(".g-lyrics");el.classList.remove("show");el.textContent="";if(!cfg.lyrics)return;try{const p=player();let result=null;try{if(typeof p?.getLyrics==="function")result=await p.getLyrics();}catch(e){}if(!result)try{if(typeof Spicetify?.Player?.getLyrics==="function")result=await Spicetify.Player.getLyrics();}catch(e){}if(!result)try{if(typeof Spicetify?.Platform?.LyricsAPI?.getLyrics==="function")result=await Spicetify.Platform.LyricsAPI.getLyrics(trackUri);}catch(e){}
  const raw=result?.lines||result?.lyrics?.lines||result?.lyrics?.syncLyrics||result?.syncLyrics||result?.lyrics||[];const arr=Array.isArray(raw)?raw:[];lyricsEntries=arr.map((x,i)=>{if(typeof x==="string")return{start:i*4,text:x};const ms=Number(x.startTimeMs??x.start_time_ms??x.timeMs);const sec=Number(x.start??x.time??x.timestamp);const stamp=Number.isFinite(ms)?ms/1000:Number.isFinite(sec)?sec:0;const words=Array.isArray(x.words)?x.words.map(w=>w?.string||w?.text||"").join(""):x.words;return{start:stamp,text:String(words||x.text||x.line||"")};}).filter(x=>x.text.trim()).sort((a,b)=>a.start-b.start);lyricsLines=lyricsEntries.map(x=>x.text);if(lyricsEntries.length){el.classList.add("show");updateLyrics(progress());}else status("No synchronized lyrics available for this track");
 }catch(e){console.warn("[Beatspace] lyrics unavailable",e);}}
 let lyricLastPaint=0;function updateLyrics(t){if(!cfg.lyrics||!lyricsEntries.length)return;const now=performance.now();if(now-lyricLastPaint<180)return;lyricLastPaint=now;let i=gFind(lyricsEntries,t);const lines=[];if(i>=0)lines.push(lyricsEntries[i].text);if(i+1<lyricsEntries.length)lines.push(lyricsEntries[i+1].text);const el=$(".g-lyrics");el.textContent=lines.join("\n");el.classList.toggle("show",lines.length>0);}

  /* ---- loading: playback request + analysis + map (v23 selectTrack/loadTrack) ---- */
  async function prepare(token) {
    albumImg = null;
    if (tk.cover) { albumImg = new Image(); albumImg.onload = () => { if (!dead) draw(time()); }; albumImg.onerror = () => { albumImg = null; }; albumImg.src = tk.cover; }
    await Promise.race([loadLyrics(), new Promise((resolve) => setTimeout(resolve, 1200))]);
    const cached = ctx.getAnalysis(trackUri);
    if (cached) analysis = cached;
    else {
      try {
        const a = await Promise.race([analysisFor(trackUri), new Promise((_, reject) => setTimeout(() => reject(Error("Spotify audio analysis timed out")), 2500))]);
        if (dead || token !== runToken) return;
        analysis = a && (a.segments?.length || a.beats?.length) ? a : null;
        if (analysis) ctx.setAnalysis(trackUri, analysis);
      } catch (e) { console.warn("[Beatspace] audio analysis unavailable; building BPM fallback map", e); analysis = null; }
    }
    if (dead || token !== runToken) return;
    makeMap();
  }
  async function load() {
    const token = ++runToken;
    mode = "loading"; gameTime = 0; map = []; analysis = null; track = tk; trackUri = tk.uri; trackDuration = tk.durationSec || duration(tk) || 180;
    $(".g-dur").textContent = fmt(trackDuration);
    show("LOADING SONG", `Building a playable beatmap for ${esc(tk.title)}…`, [{ label: "BACK", fn: backToMenu }]);
    if (logoStop) { logoStop(); logoStop = null; }
    if (ctx.createLogo) { const h = document.createElement("div"); h.className = "g-logo"; $(".g-panel").prepend(h); logoStop = ctx.createLogo(h); }
    status("Preparing beatmap");
    // Playback is deliberately fire-and-forget: beatmap generation never waits on playUri() to settle.
    if (isSpotifyUri(trackUri)) { try { const r = player()?.playUri?.(trackUri); if (r && typeof r.catch === "function") r.catch((e) => console.warn("[Beatspace] playback request failed", e)); } catch (e) { console.warn("[Beatspace] playback request failed", e); } }
    try {
      await Promise.race([prepare(token), new Promise((_, reject) => setTimeout(() => reject(Error("Beatmap handoff watchdog expired")), 6000))]);
    } catch (e) {
      console.warn("[Beatspace] forced fallback after loading watchdog", e);
      if (dead || token !== runToken) return;
      analysis = null;
      try { makeMap(); } catch (mapError) { console.error("[Beatspace] fallback map failed", mapError); show("BEATMAP FAILED", "Beatmap generation failed. Please try another track.", [{ label: "SONG MENU", primary: true, fn: backToMenu }]); }
    }
  }

  /* ---- ported from v23: judging, scoring, run control ---- */
   function accuracy(){return total?earned/total*100:null;}
   function judgement(text,cls){const j=$(".g-judge");j.textContent=text;j.className="g-judge "+cls+" pop";}
   function burst(x,y,label,cls){effects.push({x,y,label,cls,born:performance.now(),life:520});}
   function pos(o){return{x:rect.x+o.x*rect.w,y:rect.y+o.y*rect.h};}
   function scoreHit(o,delta){o.hit=true;const a=Math.abs(delta),w=a<=45?1:a<=95?.72:.35;const pts=w===1?300:w>.6?100:50;const gain=Math.round(pts*(1+combo/100)*mult);score+=gain;combo++;maxCombo=Math.max(combo,maxCombo);total++;earned+=w;health=clamp(health+(w===1?.035:.015)*(challenge?.5:1),0,1);counts[w===1?"perfect":w>.6?"good":"ok"]++;const label0=w===1?"EXCELLENT":w>.6?"GREAT":"GOOD",label=S.pts?label0+" +"+gain:label0;judgement(label,"ok");const p=pos(o);burst(p.x,p.y,label,"hit");if(o.type==="slider"){o.follow=true;o.followOk=true;o.followTime=0;o.followTotal=0;o.lastFollowTime=0;o.leftPath=false;}}
   function miss(o){if(o.hit||o.miss)return;o.miss=true;combo=0;total++;counts.miss++;health=cfg.invincible?1:clamp(health-(challenge?.2:.1),0,1);judgement("MISS","fail");const p=pos(o);burst(p.x,p.y,"MISS","miss");if(health<=0&&!cfg.invincible){if(cfg.checkpoints){health=.35;for(const n of map)if(n.t<lastCheckpoint){n.hit=true;n.miss=false;}gameTime=lastCheckpoint;lastFrameTs=0;status("Checkpoint restored at "+fmt(lastCheckpoint));}else fail();}}
   async function countdown(token){const el=$(".g-count"),wait=ms=>new Promise(r=>setTimeout(r,ms));for(const n of ["3","2","1","GO!"]){if(dead||token!==runToken)return false;el.textContent=n;await wait(600);}el.textContent="";return true;}
  async function waitForTrack(u, token) { // new: v23 had a manual READY menu, which hid the playUri() race
    if (!isSpotifyUri(u)) return;
    const t0 = performance.now();
    while (!dead && token === runToken && performance.now() - t0 < 5000) { if (uri(item()) === u) return; await new Promise((r) => setTimeout(r, 120)); }
  }
  async function start() {
    if (!map.length) return;
    const token = ++runToken; resetStats(); lastFrameTs = 0; mode = "countdown"; overlay.style.display = "none"; if (logoStop) { logoStop(); logoStop = null; }
    act("pause"); status("Getting ready");
    await waitForTrack(trackUri, token);
    if (dead || token !== runToken) return;
    act("pause");
    const lead = Math.max(0, map[0].t - diff[diffName].approach / 1000 - .45);
    act("seek", lead * 1000);
    if (!await countdown(token)) return;
    if (dead || token !== runToken) return;
    gameTime = lead; lastFrameTs = 0; act("play"); ignorePauseUntil = performance.now() + 900; mode = "playing"; clockSource = "RAF (startup)"; status(challenge ? "CHALLENGE · strict timing, no assists" : "Playing · synchronized gameplay clock");
    canvas.focus({ preventScroll: true });
  }
  function backToMenu() { runToken++; act("pause"); mode = "exited"; ctx.exit(); }
   function pause(){if(mode!=="playing")return;mode="paused";pausedAt=performance.now();act("pause");show("PAUSED","Press P or choose RESUME to continue.",[{label:"RESUME",primary:true,fn:resume},{label:"RESTART",fn:()=>start()},{label:"SONG MENU",fn:backToMenu}]);}
   async function resume(){if(mode!=="paused")return;const token=++runToken;overlay.style.display="none";mode="countdown";lastFrameTs=0;status("Resume countdown");if(playing())act("pause");act("seek",Math.max(0,gameTime)*1000);if(!await countdown(token))return;if(dead||token!==runToken)return;lastFrameTs=0;mode="playing";act("play");ignorePauseUntil=performance.now()+500;clockSource="RAF (resume)";status("Playing · resumed");}
   function scratchEffect(){if(!S.sfx)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=new AC(),osc=ac.createOscillator(),gain=ac.createGain();osc.type="sawtooth";osc.frequency.setValueAtTime(900,ac.currentTime);osc.frequency.exponentialRampToValueAtTime(95,ac.currentTime+.72);gain.gain.setValueAtTime(.0001,ac.currentTime);gain.gain.exponentialRampToValueAtTime(.045*(S.sfx/3),ac.currentTime+.025);gain.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.78);osc.connect(gain);gain.connect(ac.destination);osc.start();osc.stop(ac.currentTime+.8);setTimeout(()=>ac.close().catch(()=>{}),1100);}catch(e){}}
   function fail(){mode="failed";if(cfg.failPause){scratchEffect();setTimeout(()=>{if(mode==="failed")act("pause");},850);}show("RUN FAILED","Your health ran out. A scratch effect plays before Spotify pauses so the failure feels less abrupt.",[{label:"RETRY FROM START",primary:true,fn:start},{label:"MENU",fn:backToMenu}],{score:score.toLocaleString(),accuracy:(accuracy()===null?"—":accuracy().toFixed(2))+"%",max_combo:maxCombo+"x"});}
  function finish() {
    mode = "results"; finished = true; act("pause");
    const a = accuracy(), pct = a === null ? 0 : a, grade = pct >= 99.5 && counts.miss === 0 ? "SS" : pct >= 95 ? "S" : pct >= 90 ? "A" : pct >= 80 ? "B" : pct >= 70 ? "C" : "D";
    ctx.finish({ score, accuracy: pct, rank: grade, maxCombo, counts: Object.assign({}, counts), uri: trackUri, challenge });
  }
   function hit(x,y){if(mode!=="playing")return;const t=time(),win=cfg.hitWindow/1000;let best=null,delta=Infinity;for(const o of map){if(o.hit||o.miss||o.type==="spinner"||Math.abs(t-o.t)>win)continue;const p=pos(o),dist=Math.hypot(x-p.x,y-p.y);if(dist<diff[cfg.difficulty].r&&Math.abs(t-o.t)<delta){best=o;delta=Math.abs(t-o.t);}}if(best)scoreHit(best,(t-best.t)*1000);}
   function bez(o,u){const p=o.points||[],v=1-u,a=p[0]||{x:o.x,y:o.y},b=p[1]||a,c=p[2]||b,d=p[3]||c;return{x:v*v*v*a.x+3*v*v*u*b.x+3*v*u*u*c.x+u*u*u*d.x,y:v*v*v*a.y+3*v*v*u*b.y+3*v*u*u*c.y+u*u*u*d.y};}
   function pointerMove(e){const r=canvas.getBoundingClientRect(),k=W/(r.width||W),x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k,dx=x-cursor.x,dy=y-cursor.y;cursor={x,y};if(cfg.cursorTrail){cursorTrail.push({x,y,t:performance.now()});if(cursorTrail.length>32)cursorTrail.shift();}if(mode==="playing"){const t=time(),cx=rect.x+rect.w/2,cy=rect.y+rect.h/2;for(const o of map)if(o.type==="spinner"&&!o.hit&&!o.miss&&t>=o.t&&t<=o.end){const a=Math.atan2(y-cy,x-cx),b=Math.atan2(y-dy-cy,x-dx-cx);let da=a-b;while(da>Math.PI)da-=TAU;while(da< -Math.PI)da+=TAU;if(Math.hypot(x-cx,y-cy)<Math.min(rect.w,rect.h)*.4)o.rot+=Math.abs(da)/TAU*1.3;}}}
   function key(e){if(e.repeat)return;if(e.code==="Space"&&!/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName||"")){e.preventDefault();const m0=mode;clearTimeout(spaceTimer);spaceTimer=setTimeout(()=>{if(dead||mode!==m0)return;if(mode==="playing")pause();else if(mode==="paused")resume();},220);return;} /* Spotify toggles playback on Space itself; the game follows that state change, and only acts here if nothing changed */if(e.key.toLowerCase()==="p"){if(mode==="playing")pause();else if(mode==="paused")resume();return;}if(e.key.toLowerCase()==="f"){fullscreen();return;}if(["z","x"].includes(e.key.toLowerCase())){if(mode==="playing"){hit(cursor.x,cursor.y);const t=time();for(const o of map)if(o.type==="spinner"&&!o.hit&&!o.miss&&t>=o.t&&t<=o.end)o.rot+=.055;}}}
   function fullscreen(){try{if(!document.fullscreenElement)fsTarget().requestFullscreen();else document.exitFullscreen();}catch(e){}}
   function update(t){if(mode!=="playing")return;if(cfg.checkpoints&&t-lastCheckpoint>=20)lastCheckpoint=Math.floor(t/20)*20;if(isSpotifyUri(trackUri)&&player()&&t<trackDuration-1.5&&!playing()&&performance.now()>ignorePauseUntil){const nowMs=performance.now();if(!notPlayingSince)notPlayingSince=nowMs;else if(nowMs-notPlayingSince>350){notPlayingSince=0;pause();return;}}else notPlayingSince=0;for(const o of map){if(o.miss)continue;if(o.type==="slider"&&o.hit&&o.follow){const dt=o.lastFollowTime?Math.max(0,Math.min(.05,t-o.lastFollowTime)):0;o.lastFollowTime=t;const u=clamp((t-o.t)/(o.end-o.t),0,1),p=bez(o,u),x=rect.x+p.x*rect.w,y=rect.y+p.y*rect.h,inside=Math.hypot(cursor.x-x,cursor.y-y)<=diff[cfg.difficulty].r*1.55;if(t<o.end){o.followTotal+=dt;if(inside)o.followTime+=dt;else if(!o.leftPath){o.leftPath=true;health=clamp(health-.018,0,1);}}if(t>=o.end&&!o.tailJudged){o.tailJudged=true;o.follow=false;o.tail=true;const ratio=o.followTotal?o.followTime/o.followTotal:0;total++;if(ratio>=.7){earned++;score+=Math.round(100*mult);health=clamp(health+.025,0,1);judgement("SLIDER CLEAR","ok");burst(x,y,"+100","hit");}else{health=clamp(health-.04,0,1);judgement("SLIDER BREAK","fail");burst(x,y,"BREAK","miss");}}continue;}if(o.hit)continue;if(o.type==="spinner"){if(t>o.end){if(o.rot>=o.need){o.hit=true;combo++;maxCombo=Math.max(combo,maxCombo);total++;earned++;counts.perfect++;score+=Math.round(300*mult);health=clamp(health+.05,0,1);judgement("SPINNER CLEAR","ok");}else miss(o);}continue;}if(t>o.t+cfg.hitWindow/1000)miss(o);}if(health<=0&&!cfg.invincible){if(cfg.checkpoints){health=.35;for(const n of map)if(n.t<lastCheckpoint){n.hit=true;n.miss=false;}gameTime=lastCheckpoint;lastFrameTs=0;status("Checkpoint restored at "+fmt(lastCheckpoint));}else{fail();return;}}if(map.length&&map.every(o=>o.hit||o.miss)&&t>map[map.length-1].t+2)finish();}
   function draw(t){g2.clearRect(0,0,W,H);const g=g2.createRadialGradient(W/2,H/2,10,W/2,H/2,Math.max(W,H)*.7);const pp=ctx.getPalette(),palette=[rgbHex(mix(pp.B,pp.A,.16)),rgbHex(mix(pp.B,[6,4,14],.62))];g.addColorStop(0,palette[0]);g.addColorStop(1,palette[1]);g2.fillStyle=g;g2.fillRect(0,0,W,H);if(cfg.albumBackground&&albumImg?.complete&&albumImg.naturalWidth){g2.save();const sc=Math.max(W/albumImg.naturalWidth,H/albumImg.naturalHeight),iw=albumImg.naturalWidth*sc,ih=albumImg.naturalHeight*sc;g2.globalAlpha=.38;g2.filter="blur(2px)";g2.drawImage(albumImg,(W-iw)/2,(H-ih)/2,iw,ih);g2.filter="none";g2.fillStyle=`rgba(8,8,15,${clamp(Number(cfg.backgroundDim??62)/100,.2,.9)})`;g2.fillRect(0,0,W,H);g2.restore();}g2.strokeStyle="#ffffff0a";for(let i=1;i<8;i++){let x=rect.x+rect.w*i/8;g2.beginPath();g2.moveTo(x,rect.y);g2.lineTo(x,rect.y+rect.h);g2.stroke();}if(cfg.backgroundMode!=="album"){g2.save();g2.strokeStyle="#ffffff09";const shift=(t*22)%42;for(let y=rect.y-42+shift;y<rect.y+rect.h;y+=42){g2.beginPath();g2.moveTo(rect.x,y);g2.lineTo(rect.x+rect.w,y);g2.stroke();}g2.restore();}if(mode==="playing"||mode==="paused"){const d=diff[cfg.difficulty],lead=d.approach/1000;for(const o of map){if(o.miss||(o.hit&&!(o.type==="slider"&&o.follow)))continue;if(o.type==="spinner"){if(t<o.t-lead||t>o.end)continue;const x=rect.x+rect.w/2,y=rect.y+rect.h/2,r=Math.min(rect.w,rect.h)*.34;g2.strokeStyle="#c6a5ff";g2.lineWidth=5;g2.beginPath();g2.arc(x,y,r,0,TAU);g2.stroke();g2.fillStyle="#fff";g2.textAlign="center";g2.font="bold 18px Arial";g2.fillText("SPINNER",x,y-8);g2.font="13px Arial";g2.fillText(Math.min(o.rot,o.need).toFixed(1)+" / "+o.need,x,y+16);continue;}if(t<o.t-lead||(!o.hit&&t>o.t+cfg.hitWindow/1000))continue;const p=pos(o),r=d.r*(Number(cfg.circleSize)||1)*(1+2*clamp((o.t-t)/lead,0,1));if(o.type==="slider"){g2.lineCap="round";g2.lineJoin="round";g2.strokeStyle="#ffffff66";g2.lineWidth=d.r*2.1;g2.beginPath();for(let k=0;k<=32;k++){const q=bez(o,k/32),x=rect.x+q.x*rect.w,y=rect.y+q.y*rect.h;k?g2.lineTo(x,y):g2.moveTo(x,y);}g2.stroke();g2.strokeStyle="#a78bfa";g2.lineWidth=d.r*1.5;g2.stroke();}g2.strokeStyle="#fff";g2.lineWidth=2;g2.beginPath();g2.arc(p.x,p.y,r,0,TAU);g2.stroke();g2.shadowBlur=16;g2.shadowColor="#a78bfa";g2.fillStyle=cfg.circleColor||"#9875f5";g2.beginPath();g2.arc(p.x,p.y,d.r,0,TAU);g2.fill();g2.shadowBlur=0;g2.strokeStyle="#fff";g2.lineWidth=3;g2.stroke();g2.fillStyle="#fff";g2.font="bold 14px Arial";g2.textAlign="center";g2.textBaseline="middle";g2.fillText(o.n,p.x,p.y);if(o.off){g2.save();g2.strokeStyle="#ffd166";g2.lineWidth=2.5;g2.beginPath();g2.arc(p.x,p.y,d.r*.66,0,TAU);g2.stroke();g2.restore();}if(o.type==="slider"&&o.hit&&o.follow){const q=bez(o,clamp((t-o.t)/(o.end-o.t),0,1)),fx=rect.x+q.x*rect.w,fy=rect.y+q.y*rect.h;g2.save();g2.globalAlpha=.92;g2.strokeStyle="#fff";g2.lineWidth=3;g2.beginPath();g2.arc(fx,fy,d.r*.92,0,TAU);g2.stroke();g2.strokeStyle="#c6a5ff";g2.lineWidth=4;g2.beginPath();g2.arc(fx,fy,d.r*1.38,0,TAU);g2.stroke();const ball=g2.createRadialGradient(fx-d.r*.22,fy-d.r*.28,1,fx,fy,d.r*.62);ball.addColorStop(0,"#ffffff");ball.addColorStop(.28,"#e7d9ff");ball.addColorStop(.72,"#9a72e9");ball.addColorStop(1,"#493078");g2.shadowColor="#c6a5ff";g2.shadowBlur=18;g2.fillStyle=ball;g2.beginPath();g2.ellipse(fx,fy,d.r*.58,d.r*.48,-.25,0,TAU);g2.fill();g2.shadowBlur=0;g2.fillStyle="#ffffffaa";g2.beginPath();g2.ellipse(fx-d.r*.17,fy-d.r*.18,d.r*.13,d.r*.09,-.4,0,TAU);g2.fill();g2.restore();}}}const now=performance.now();effects=effects.filter(e=>now-e.born<e.life);for(const e of effects){const k=(now-e.born)/e.life;g2.save();g2.globalAlpha=1-k;g2.textAlign="center";g2.font="900 19px Arial";g2.fillStyle=e.cls==="miss"?"#ff7898":"#e5d4ff";g2.shadowColor="#000";g2.shadowBlur=8;g2.fillText(e.label,e.x,e.y-24-k*35);g2.restore();}if(cfg.cursorTrail){const nowTrail=performance.now();cursorTrail=cursorTrail.filter(q=>nowTrail-q.t<420);for(const q of cursorTrail){const age=(nowTrail-q.t)/420;g2.save();g2.globalAlpha=(1-age)*.55;g2.fillStyle=cfg.cursorColor||"#fff";g2.beginPath();g2.arc(q.x,q.y,Math.max(1,5*(1-age)*(Number(cfg.cursorSize)||1)),0,TAU);g2.fill();g2.restore();}}g2.strokeStyle=cfg.cursorColor||"#fff";g2.fillStyle=cfg.cursorColor||"#fff";const cr=8*(Number(cfg.cursorSize)||1);if(cfg.cursorStyle==="dot"){g2.beginPath();g2.arc(cursor.x,cursor.y,cr*.55,0,TAU);g2.fill();}else if(cfg.cursorStyle==="ring"){g2.lineWidth=2.5;g2.beginPath();g2.arc(cursor.x,cursor.y,cr,0,TAU);g2.stroke();}else{g2.lineWidth=2;g2.beginPath();g2.arc(cursor.x,cursor.y,cr,0,TAU);g2.moveTo(cursor.x-cr*1.75,cursor.y);g2.lineTo(cursor.x+cr*1.75,cursor.y);g2.moveTo(cursor.x,cursor.y-cr*1.75);g2.lineTo(cursor.x,cursor.y+cr*1.75);g2.stroke();}}
   function frame(stamp){if(dead)return;if(mode==="paused"&&isSpotifyUri(trackUri)&&playing()&&performance.now()-pausedAt>700)resume();const ts=Number.isFinite(stamp)?stamp:performance.now();if(mode==="playing"){if(lastFrameTs>0)gameTime+=Math.max(0,(ts-lastFrameTs)/1000);lastFrameTs=ts;}else{lastFrameTs=0;}loopActive=true;spotifyProgress=progress();if(mode==="playing"&&playing()&&ts>ignorePauseUntil&&Number.isFinite(spotifyProgress)&&spotifyProgress>.05){const drift=spotifyProgress-gameTime;if(Math.abs(drift)>.08){gameTime+=clamp(drift*.035,-.012,.012);clockSource="RAF + Spotify drift correction";}else clockSource="RAF + Spotify locked";}const t=time();if(cfg.lyrics)/* TODO(v23 bug): progress() is seconds; /1000 breaks lyric timing outside play */ updateLyrics(mode==="playing"?t:progress()/1000);update(t);const bpm=rhythm?rhythm.bpm:detectedBpm(),beat=60/bpm,phase=rhythm&&rhythm.beats.length?rhythm.phaseAt(t):(((t-beatOrigin)%beat)+beat)%beat/beat,pulse=Math.pow(1-phase,7);$(".g-beat").style.opacity=String(.18+pulse*.82);$(".g-beat").style.transform=`translateX(-50%) scale(${1+pulse*.9})`;draw(t);$(".g-score").textContent=score.toLocaleString();const acc=accuracy();$(".g-acc").textContent=(acc===null?"—":acc.toFixed(2)+"%")+" · "+combo+"x";$(".g-health i").style.width=(health*100)+"%";$(".g-elapsed").textContent=fmt(t);$(".g-bar i").style.width=(trackDuration?clamp(t/trackDuration,0,1)*100:0)+"%";if(cfg.diagnostics){const lead=diff[diffName].approach/1000,pending=map.filter(o=>!o.hit&&!o.miss&&o.t>t).length,visible=map.filter(o=>!o.hit&&!o.miss&&o.t-lead<=t&&o.t+cfg.hitWindow/1000>=t).length,hitCount=map.filter(o=>o.hit).length,missCount=map.filter(o=>o.miss).length,next=map.find(o=>!o.hit&&!o.miss);const d=$(".g-diag");d.classList.add("show");d.textContent=`GAME ${gameTime.toFixed(2)}s · ${mode}\nSpotify ${spotifyProgress.toFixed(2)}s · RAF ${loopActive?"active":"stopped"}\nObjects ${map.length} · pending ${pending} · visible ${visible}\nHit ${hitCount} · missed ${missCount} · next ${next?next.t.toFixed(2)+"s":"—"}\n${bpm.toFixed(1)} BPM · ${analysis?.beats?.length?"Spotify beats":analysis?"estimated BPM":"120 BPM fallback"}${rhythm&&rhythm.beats.length?` · lag ${Math.round(rhythm.lag*1000)}ms · off-beat bias ${rhythm.bias.toFixed(2)}${rhythm.swing?" · swing":""} · ${map.filter(o=>o.off).length} off-beat notes`:""} · ${clockSource} · canvas ${W}×${H}`;}else $(".g-diag").classList.remove("show");raf=requestAnimationFrame(frame);}
   async function startLive(){try{if(!navigator.mediaDevices?.getUserMedia)throw Error("Input capture unavailable");const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});const AC=window.AudioContext||window.webkitAudioContext,ac=new AC();await ac.resume();const an=ac.createAnalyser();an.fftSize=2048;ac.createMediaStreamSource(stream).connect(an);live={stream,ac,an,events:[],previous:0,avgFlux:0,lastOnset:0};status("Live FFT enabled · loopback input");liveTimer=setInterval(()=>{if(!live)return;const a=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(a);let bass=0;for(let i=1;i<Math.min(18,a.length);i++)bass+=a[i];bass/=Math.max(1,Math.min(17,a.length-1)*255);const flux=Math.max(0,bass-live.previous);live.previous=bass;live.avgFlux=lerp(live.avgFlux,flux,.2);const now=time();if(flux>live.avgFlux*1.8+.035&&bass>.14&&now-live.lastOnset>.12){live.lastOnset=now;live.events.push({t:now,energy:bass});if(live.events.length>3000)live.events.shift();}},50);}catch(e){cfg.live=false;status("Live input unavailable; using track analysis");console.warn("[Beatspace] input",e);}}
  function onSong() { // changed from v23: the track is chosen on the select screen now, so an outside change stops the run instead of rebuilding the map mid-play
    if (dead || (mode !== "playing" && mode !== "paused")) return;
    const u = uri(item()); if (!u || u === trackUri) return;
    if (map.length && map.every((o) => o.hit || o.miss)) { finish(); return; }
    runToken++; mode = "failed"; act("pause");
    show("TRACK CHANGED", "Spotify switched to a different track, so this run was stopped.", [{ label: "RETRY", primary: true, fn: () => load() }, { label: "SONG MENU", fn: backToMenu }]);
  }

  const down = (e) => { if (e.button === 0) { pointerMove(e); hit(cursor.x, cursor.y); } };
  canvas.addEventListener("pointermove", pointerMove); canvas.addEventListener("pointerdown", down);
  // Capture phase + stopImmediatePropagation: Spotify has its own Space = play/pause shortcut that otherwise un-pauses the song right after the game pauses.
  const keyCapture = (e) => { if (/^(KeyP|KeyZ|KeyX|KeyF)$/.test(e.code) && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "")) e.stopImmediatePropagation(); key(e); };
  const keyUp = (e) => { if (e.code === "Space") e.preventDefault(); };
  window.addEventListener("keydown", keyCapture, true); window.addEventListener("keyup", keyUp, true);
  root.querySelector('[data-g="full"]').onclick = fullscreen;
  root.querySelector('[data-g="pause"]').onclick = () => (mode === "playing" ? pause() : mode === "paused" ? resume() : null);
  ctx.setEscape(() => { if (mode === "playing") { pause(); return true; } return false; });
  const attach = () => { const p = player(); if (!p || typeof p.addEventListener !== "function") return false; try { p.addEventListener("songchange", onSong); listener = true; return true; } catch (e) { return false; } };
  let tries = 0; attach(); timer = setInterval(() => { if (attach() || ++tries > 30) clearInterval(timer); }, 500);

  if (cfg.live) startLive();
  raf = requestAnimationFrame(frame);
  load();
  canvas.focus({ preventScroll: true });

  return function cleanup() {
    dead = true; runToken++;
    cancelAnimationFrame(raf); clearInterval(timer); clearInterval(liveTimer);
    if (ro) ro.disconnect(); window.removeEventListener("resize", resize); window.removeEventListener("keydown", keyCapture, true); window.removeEventListener("keyup", keyUp, true);
    canvas.removeEventListener("pointermove", pointerMove); canvas.removeEventListener("pointerdown", down);
    const p = player(); if (listener && p && p.removeEventListener) { try { p.removeEventListener("songchange", onSong); } catch (e) { /* ignore */ } }
    if (live) { try { live.stream.getTracks().forEach((t) => t.stop()); live.ac.close(); } catch (e) { /* ignore */ } }
    if (logoStop) { logoStop(); logoStop = null; }
    if (!finished) act("pause");
    ctx.setEscape(null);
    root.remove();
  };
}

window.BeatspaceGame = window.BeatspaceGame || { start: startBeatspaceGame };

function App() {
  const R = Spicetify.React;
  const ref = R.useRef(null);
  R.useEffect(() => { let un; if (ref.current) un = mount(ref.current); return () => { if (typeof un === "function") un(); }; }, []);
  return R.createElement("div", { ref, style: { height: "100%", minHeight: 560, width: "100%" } });
}
function render() { return Spicetify.React.createElement(App); }
