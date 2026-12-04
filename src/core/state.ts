// App state + the ragassets render URL. ragassets
// (https://github.com/adsonpleal/ragassets) is a caching HTTP gateway over
// zrenderer: a single <img> at /image?... returns a PNG (with &frame) or an
// APNG animation (without), which the browser plays natively.
//
// zrenderer encodes body direction AND animation type into one number:
//     action = animationType * 8 + bodyDirection   (0=S, 1=SW … 7=SE)

import { viewKindOf, type ClassInfo, type Costume, type Db, type Slot, type Stone } from "./db";
import { mountsFor } from "./mounts";
import { flyingJobFor } from "./flight";
import { t } from "../i18n";
import { APP_VERSION } from "../changelog";

/** Where the renders come from.
 *
 *  Overridable so the app can be pointed at a gateway running on this machine
 *  — `VITE_RAGASSETS_BASE=http://127.0.0.1:8099 npm run dev` — which is how a
 *  renderer change is seen in the app before it is deployed. Production builds
 *  set nothing and get the real origin. */
export const RAGASSETS_BASE =
  import.meta.env?.VITE_RAGASSETS_BASE ?? "https://assets.latam-tools.com.br";

/** Cache-buster appended to every RENDERED image URL (`&v=`). ragassets serves
 *  renders with `Cache-Control: immutable` (≈1 year), keyed by the full query —
 *  so when ragassets ships a render fix, the identical URL would keep serving the
 *  stale image. Tying the param to the app version means each release mints fresh
 *  URLs, forcing browsers/CDNs to re-fetch. (Static `/icons/*` are genuine GRF
 *  extracts that don't change between renders, so they're left uncached-busted.) */
export const CACHE_BUST = APP_VERSION;

/** A render canvas: pixel size plus where the origin (the character's ground /
 *  feet point) sits inside it. Fixing this is what lets anything be positioned
 *  against the character — the effect overlay anchors its world origin on that
 *  pixel (see sim/render/stageLayout.ts). */
export type CanvasMetrics = { w: number; h: number; anchorX: number; anchorY: number };

export const canvasSpec = (m: CanvasMetrics): string => `${m.w}x${m.h}+${m.anchorX}+${m.anchorY}`;

/** Fixed render canvas, identical for every state and direction so the sprite's
 *  feet stay put when rotating or switching poses: 184px above the origin fits
 *  standing bodies plus the tall headgear/effect costumes (planets, balloons,
 *  walls — measured up to ~160px above the feet), 48px below fits the poses that
 *  extend under the ground line (sit, dead), and 124px each side fits the wide
 *  lying "dead" pose and broad wings. The CSS stage scales this 1.5× (see
 *  styles.css), so the character keeps its on-screen size — the larger canvas
 *  only adds head/side room. */
export const CANVAS_METRICS: CanvasMetrics = { w: 248, h: 232, anchorX: 124, anchorY: 184 };
export const CANVAS = canvasSpec(CANVAS_METRICS);

/** The full-sprite viewer's canvas. It used to render with no canvas at all,
 *  letting ragassets crop to the sprite's true bounds — but a cropped image has
 *  no knowable origin, and the effect overlay needs one. So it renders anchored,
 *  like the stage, on a canvas generous enough for the costumes that overflow
 *  the stage's (which is why the viewer rendered uncropped in the first place):
 *  160px each side, 256 up, 64 down. The viewer then trims the empty margin back
 *  off itself by measuring the drawn pixels, so the framing stays tight — and if
 *  a costume ever reaches an edge it re-renders at MODAL_GROWTH× rather than
 *  clipping. Downloads still render uncropped: a saved file wants no padding. */
export const MODAL_CANVAS_METRICS: CanvasMetrics = { w: 320, h: 320, anchorX: 160, anchorY: 256 };

/** Factor the viewer grows its canvas by when a costume reaches the edge. */
export const MODAL_GROWTH = 2;

export function grownCanvas(m: CanvasMetrics, factor: number): CanvasMetrics {
  return {
    w: m.w * factor,
    h: m.h * factor,
    anchorX: m.anchorX * factor,
    anchorY: m.anchorY * factor,
  };
}

/** Animation types offered by the simulator. With no weapon equipped the
 *  attack always resolves to ATTACK1 (type 5). Head rotation only applies to
 *  idle and sit; every other pose forces the head straight. */
export const ACTIONS: { type: number; key: keyof typeof t.actions }[] = [
  { type: 0, key: "idle" },
  { type: 1, key: "walk" },
  { type: 2, key: "sit" },
  { type: 3, key: "pickup" },
  { type: 4, key: "standby" },
  { type: 5, key: "attack1" },
  { type: 10, key: "attack2" },
  { type: 11, key: "attack3" },
  { type: 12, key: "casting" },
  { type: 6, key: "hurt" },
  { type: 7, key: "frozen" },
  { type: 8, key: "dead" },
  { type: 9, key: "frozen2" },
];

export const HEAD_ROTATE_ACTIONS = new Set([0, 2]);

/** The four fan-made skin tones, as the colour each one turns most of the skin
 *  into — ragassets' ramp step `MidIndex` (3), the dominant lit midtone and the
 *  same step a custom `skinColor` is anchored to. Tone 1 is the sprite's own
 *  untouched skin.
 *
 *  These are BAKED from ragassets, not chosen here: the presets live there as
 *  Oklab parameters (gateway/internal/render/skin/tone.go, `presets`), not as
 *  hex, so the only way a swatch can be honest about what will render is to
 *  evaluate their ramps. Re-derive with a throwaway main package inside that
 *  module (internal packages aren't importable from outside it) printing
 *  `skin.Preset(n).Ramp()[skin.MidIndex]` for n = 1..skin.PresetCount. */
export const SKIN_TONES = ["f6ae9f", "d7937d", "b07960", "885f47"] as const;

/** A custom colour, as stored in `State.skin` / `State.eye` and in the share
 *  URL: lowercase `rrggbb`, no `#`. Both constraints matter — the `?b=` codec
 *  promises the alphabet `[0-9a-z.-]` (a `#` would percent-encode), and the
 *  gateway 400s on anything it can't parse. */
export const HEX_COLOR_RE = /^[0-9a-f]{6}$/;

/** Normalise whatever a colour input hands us ("#A0B1C2") into the stored form,
 *  or null when it isn't a colour at all. */
export function normalizeHexColor(raw: string): string | null {
  const hex = raw.trim().replace(/^#/, "").toLowerCase();
  return HEX_COLOR_RE.test(hex) ? hex : null;
}

/** The eye colour the game itself paints: the single palette entry every human
 *  head sprite reserves for the irises (index 139, `80a387`, a desaturated
 *  green). Shown as the row's "original" swatch, which is stored as null — like
 *  skin tone 1 it renders identically and sends no parameter. */
export const EYE_ORIGINAL = "80a387";

/** The fan-made eye-colour presets, as the colour each one paints the irises.
 *  Unlike SKIN_TONES these are not baked from ragassets: the gateway takes a
 *  colour and writes it straight into that one palette entry, so a preset is
 *  nothing but a hex value picked here. They are stored exactly as a custom
 *  colour is, which is why the share URL needs no preset code. */
export const EYE_COLORS = ["3f7fd8", "7a4a2b", "e0a52e", "c43a35", "9a5fd0"] as const;

/** Hair styles whose eye colour cannot show, per gender — about a fifth of them,
 *  so the panel says so rather than letting the picker look broken.
 *
 *  Two different reasons, measured over the 84 human head sprites in the client
 *  (42 styles x 2 genders): 17 never paint the eye entry at all (their eyes are
 *  drawn in pure black, so there is no colour pixel to replace), and male 42
 *  paints a *hair shade* with that entry — which is why ragassets refuses to
 *  recolour that one, rather than speckling its hair with the chosen colour.
 *
 *  Mirrored here the way SKIN_TONES is, because only ragassets can see the
 *  sprites. Re-derive by asking it: render each style twice, plain and with
 *  `eyeColor`, and list the ones that come back byte-identical — which catches
 *  both reasons at once and needs no knowledge of the palette. Worth moving into
 *  the published hair catalogue (`public/db/hair.json`, one flag per style) the
 *  next time that pipeline is touched; until then a client patch that redraws a
 *  head makes this list, and only this note, wrong. */
export const HAIR_STYLES_WITHOUT_EYE_COLOR: Record<Gender, readonly number[]> = {
  m: [5, 6, 7, 20, 24, 33, 34, 35, 40, 41, 42],
  f: [21, 26, 34, 37, 39, 40, 41],
};

/** Fallback frame count per animation type — the bare *body* animation, uniform
 *  across every job and gender (verified against ragassets' acTL). This is only a
 *  fallback: an equipped animated costume makes a pose longer than the body (a
 *  24-frame wing garment turns 3-frame idle into 24 frames), so the real count is
 *  read at runtime from the rendered APNG's acTL (see useFrameCount —
 *  ragassets sends Access-Control-Allow-Origin:* so the bytes are readable). Used
 *  until that probe resolves and on fetch failure. Attack is the unarmed motion
 *  (this app never equips weapons). Types with 1 frame are static, so they get no
 *  play/pause. */
export const ACTION_FRAMES: Record<number, number> = {
  0: 3, // idle
  1: 8, // walk
  2: 3, // sit
  3: 3, // pickup
  4: 6, // standby
  5: 5, // attack1
  10: 9, // attack2
  11: 8, // attack3
  12: 6, // casting
  6: 3, // hurt
  7: 1, // frozen
  8: 1, // dead
  9: 1, // frozen2
};

export const GROUP_ORDER = [
  "novice",
  "first",
  "second",
  "trans",
  "third",
  "fourth",
  "expanded",
  "doram",
];

export type Gender = "m" | "f";

export type State = {
  classId: number;
  gender: Gender;
  bodyDir: number; // 0..7
  headDir: 0 | 1 | 2; // straight / right / left
  action: number; // animation type (see ACTIONS)
  hairStyle: number;
  hairColor: number | null; // palette index; null = sprite's own palette
  clothesColor: number | null;
  equipped: Partial<Record<Slot, Costume>>;
  /** Graphic-stone enchants ("Pedras Gráficas"), one per visual position. These
   *  sit INSIDE the costume equipped in that position rather than replacing it,
   *  which is why they are their own map: a build can have a Topo costume and a
   *  Topo stone at once. Each stone is locked to the one position it goes in, so
   *  the key is always the stone's own `slot`.
   *
   *  Nothing here reaches the 2D preview — a graphic stone is a ".str" world
   *  effect (or a built-in client effect), which zrenderer cannot draw on a
   *  body. The map simulator draws the ones ragassets ships a bundle for, the
   *  same way it draws the effect-only costumes. */
  enchants: Partial<Record<Slot, Stone>>;
  /** Alternative-outfit number for the class (ClassInfo.outfits[].n), or null for
   *  the normal body. Rendered as ragassets' `outfit=` param; the outfit has its
   *  own clothes palettes, so clothesColor is read against it (see palettesOf). */
  outfit: number | null;
  /** Index into the class's mount list (see core/mounts.ts), or null when not
   *  mounted. Mounting renders an alternate (mounted) job id — see effectiveJob. */
  mount: number | null;
  /** União Solar, Lunar e Estelar's flying body; mutually exclusive with riding. */
  flying: boolean;
  /** Selected pet companion's monster id (see sim/pets.ts), or null. Only the map
   *  sim renders it (a follower monster sprite); it's part of the build so it
   *  saves to slots and travels in the share URL like the mount. */
  pet: number | null;
  /** Fan-made skin tone — the game has no such setting; ragassets generates the
   *  ramps from the sprites' own palettes (see the panel's "?").
   *
   *  null = the sprite's untouched skin, 2..4 = a ragassets preset, a "rrggbb"
   *  string = a custom colour. ONE field rather than a tone plus a colour,
   *  because the gateway rejects `skinTone` and `skinColor` together (400) —
   *  held as a single value, the invalid combination can't be represented.
   *  Tone 1 IS the untouched original, so it is stored as null and sends no
   *  parameter: `skinTone=1` renders identically but is its own cache key. */
  skin: number | string | null;
  /** Fan-made eye colour — the game has no such setting either; ragassets
   *  repaints the one palette entry every human head sprite reserves for the
   *  irises (see the panel's "?").
   *
   *  null = the sprite's own eyes (EYE_ORIGINAL), a "rrggbb" string = that
   *  colour. No presets to encode: the gateway takes a colour, so EYE_COLORS
   *  are stored the same way a custom pick is. */
  eye: string | null;
};

export function initialState(db: Db): State {
  return {
    classId: db.classes[0]?.id ?? 0,
    gender: "m",
    bodyDir: 0,
    headDir: 0,
    action: 0,
    hairStyle: db.hair.human.m.styles[0]?.n ?? 1,
    hairColor: null,
    clothesColor: null,
    equipped: {},
    enchants: {},
    outfit: null,
    mount: null,
    flying: false,
    pet: null,
    skin: null,
    eye: null,
  };
}

/** The "who/what is wearing" portion of a build — everything a save slot stores.
 *  The remaining State fields (bodyDir, headDir, action) are the *view*: how the
 *  character is posed and rotated. Switching save slots swaps the Build but keeps
 *  the view, so you can compare costumes in the same pose. */
export type Build = Pick<
  State,
  | "classId"
  | "gender"
  | "hairStyle"
  | "hairColor"
  | "clothesColor"
  | "equipped"
  | "enchants"
  | "outfit"
  | "mount"
  | "flying"
  | "pet"
  | "skin"
  | "eye"
>;

export function buildOf(state: State): Build {
  return {
    classId: state.classId,
    gender: state.gender,
    hairStyle: state.hairStyle,
    hairColor: state.hairColor,
    clothesColor: state.clothesColor,
    equipped: state.equipped,
    enchants: state.enchants,
    outfit: state.outfit,
    mount: state.mount,
    flying: state.flying,
    pet: state.pet,
    skin: state.skin,
    eye: state.eye,
  };
}

/** Replace the build fields of `state` with `build`, leaving the view (pose and
 *  rotation) untouched. The equipped map is copied so the slot's stored build is
 *  never mutated by later edits. */
export function applyBuild(state: State, build: Build): State {
  return {
    ...state,
    classId: build.classId,
    gender: build.gender,
    hairStyle: build.hairStyle,
    hairColor: build.hairColor,
    clothesColor: build.clothesColor,
    equipped: { ...build.equipped },
    enchants: { ...build.enchants },
    outfit: build.outfit,
    mount: build.mount,
    flying: build.flying,
    pet: build.pet,
    skin: build.skin,
    eye: build.eye,
  };
}

/** The mounted or flying body when selected and supported, otherwise the class. */
export function effectiveJob(state: State): number {
  return mountOf(state)?.jobId ?? (state.flying ? flyingJobFor(state.classId) : undefined) ?? state.classId;
}

/** The selected mount, when one is set and valid for the class. */
function mountOf(state: State) {
  return state.mount != null ? mountsFor(state.classId)[state.mount] : undefined;
}

/** Identity of the rendered body sprite: the job id, plus the Mado Suit flag,
 *  which draws a different sprite (with its own frame timings) from the same
 *  madogear job. Compare this, not effectiveJob, to notice a sprite swap. */
export function renderBodyKey(state: State): string {
  const madogear = mountOf(state)?.madogear;
  return madogear ? `${effectiveJob(state)}:${madogear}` : String(effectiveJob(state));
}

/** Sets the job — plus the Mado Suit flag when that mount is on — on a render. */
function setBody(p: URLSearchParams, state: State): void {
  p.set("job", String(effectiveJob(state)));
  const madogear = mountOf(state)?.madogear;
  if (madogear) p.set("madogearType", madogear);
}

export function classOf(db: Db, state: State): ClassInfo | undefined {
  return db.classes.find((c) => c.id === state.classId);
}

/** Classes the GAME locks to one gender even though the client ships body
 *  palettes for both, so the extracted data can't say so on its own: the
 *  Bardo/Odalisca line and its transcendent Menestrel/Cigana. (Their 3rd- and
 *  4th-job continuations — Trovador/Musa, Maestro/Diva — do ship a single
 *  gender, as do Kagerou/Oboro and Shinkiro/Shiranui, and are detected below
 *  without needing an entry here.) */
const GENDER_LOCK: Record<number, Gender> = {
  19: "m", // Bardo
  20: "f", // Odalisca
  4020: "m", // Menestrel
  4021: "f", // Cigana
};

/** The only gender a class can be, or null when both are playable. Read by
 *  clampState (which forces it) and by the panel (which then hides the gender
 *  control entirely — there is nothing to pick). */
export function genderLockOf(cls: ClassInfo | undefined): Gender | null {
  if (!cls) return null;
  const locked = GENDER_LOCK[cls.id];
  if (locked) return locked;
  const available = Object.keys(cls.palettes) as Gender[];
  return available.length === 1 ? available[0] : null;
}

export function hairSetOf(db: Db, state: State) {
  const race = classOf(db, state)?.race ?? "human";
  return db.hair[race][state.gender];
}

/** The alternative outfits available to the current class AND gender. A class
 *  can ship an outfit for one gender only, so the gender filter matters. */
export function outfitsOf(db: Db, state: State) {
  return (classOf(db, state)?.outfits ?? []).filter((o) => o.palettes[state.gender]);
}

/** The clothes-color palettes in force: the selected alternative outfit's own
 *  set when one is on, otherwise the normal body's. An outfit with no palette
 *  files of its own (Cardeal, Inquisidor, Magus) reports count 0 — it renders
 *  only in its built-in colors. */
export function clothesPalettesOf(db: Db, state: State) {
  const cls = classOf(db, state);
  if (state.outfit != null) {
    const outfit = cls?.outfits?.find((o) => o.n === state.outfit);
    if (outfit) return outfit.palettes[state.gender];
  }
  return cls?.palettes[state.gender];
}

/** Headgear view ids (top → low order, deduped, max 3 — multi-slot costumes
 *  appear once) and the garment view for the current equips.
 *
 *  Which list a costume lands in follows its sprite (`viewKindOf`), not its
 *  slot: a handful of items equip in Capa but carry an accessory sprite, or the
 *  reverse. The head slots are read first so a Capa item that renders as
 *  headgear is the one dropped when the renderer's 3-id limit bites, and the
 *  garment slot is read first for the garment view so a real Capa costume wins
 *  over a head-slot item that happens to carry a robe sprite. */
export function gearViews(state: State): {
  headgear: number[];
  garment: number | null;
  /** Which other servers' asset trees this render needs, in the order the
   *  renderer should layer them. Empty for an ordinary LATAM character. */
  origins: string[];
  /** `viewID:spriteName` for each equipped costume that comes from one of
   *  those trees — see renderParams for why the name travels, not just the id. */
  headgearSprites: string[];
  garmentSprites: string[];
} {
  const seen = new Set<number>();
  const headgear: number[] = [];
  const headgearSprites: string[] = [];
  const garmentSprites: string[] = [];
  const origins: string[] = [];
  let garment: number | null = null;
  const order: Slot[] = ["top", "mid", "low", "garment"];
  // A foreign costume carries the tree it came from and the name it has there.
  // Both are recorded as the views are collected, so the lists stay in step
  // with what is actually being rendered.
  const note = (item: Costume, into: string[]) => {
    if (!item.origin || !item.sprite || item.view == null) return;
    if (!origins.includes(item.origin)) origins.push(item.origin);
    into.push(`${item.view}:${item.sprite}`);
  };
  for (const slot of ["garment", "top", "mid", "low"] as Slot[]) {
    const item = state.equipped[slot];
    if (!item?.view || viewKindOf(item) !== "garment") continue;
    garment = item.view;
    note(item, garmentSprites);
    break;
  }
  for (const slot of order) {
    const item = state.equipped[slot];
    if (!item?.view || viewKindOf(item) !== "headgear" || seen.has(item.view)) continue;
    seen.add(item.view);
    // The renderer draws at most three headgears, so a fourth must not be noted
    // either: its tree would be layered for a sprite nothing asks for, and four
    // origins is the most a request may name.
    if (headgear.length >= 3) break;
    headgear.push(item.view);
    note(item, headgearSprites);
  }
  return { headgear, garment, origins, headgearSprites, garmentSprites };
}

/** Render URL for the current character. Overrides pin individual render
 *  inputs — the action-picker icons use them to show a still frame (`frame`)
 *  of each animation always facing south (`bodyDir`/`headDir` 0) no matter
 *  how the preview is rotated. */
export type RenderOverrides = {
  action?: number;
  frame?: number;
  bodyDir?: number;
  headDir?: number;
  /** The render canvas, or null to omit the param entirely — ragassets then
   *  auto-crops to the sprite's true bounds, which is what a download wants.
   *  Taken as metrics rather than the formatted string so a caller that also
   *  needs the anchor (the effect overlay does) holds one value, not a pair it
   *  has to keep in agreement. */
  canvas?: CanvasMetrics | string | null;
  /** null to omit `eyeColor` from this render. For the URLs where a one-pixel
   *  iris cannot show but a new colour would still fork the cache: the action
   *  icons (44px tall, and 10 of the 13 poses never draw the pixel at all) and
   *  the full-sprite viewer's measuring pass, which reads only the rendered
   *  size and alpha — an eye colour provably moves neither. */
  eye?: null;
};

function renderParams(state: State, overrides: RenderOverrides): URLSearchParams {
  const p = new URLSearchParams();
  setBody(p, state);
  p.set("gender", state.gender === "f" ? "female" : "male");
  p.set("head", String(state.hairStyle));
  if (state.hairColor != null) p.set("headPalette", String(state.hairColor));
  if (state.clothesColor != null) p.set("bodyPalette", String(state.clothesColor));
  // Exactly one of the two, never both — ragassets 400s on the pair. `skin`
  // being a single value is what guarantees that here.
  if (typeof state.skin === "string") p.set("skinColor", state.skin);
  else if (state.skin != null) p.set("skinTone", String(state.skin));
  // The eye colour is its own palette entry, so it stacks with either of the
  // two above rather than excluding them.
  if (state.eye != null && overrides.eye !== null) p.set("eyeColor", state.eye);
  if (state.outfit != null) p.set("outfit", String(state.outfit));
  const { headgear, garment, origins, headgearSprites, garmentSprites } = gearViews(state);
  if (headgear.length) p.set("headgear", headgear.join(","));
  if (garment != null) p.set("garment", String(garment));
  // A costume from another official server is addressed by name, not by number.
  // Its view id is that client's index into that client's name table: here it
  // usually means nothing (ragassets would draw the character with no hat and
  // still return a perfectly good PNG) and occasionally means a different hat
  // (it would draw that one, which looks right and is wrong). `origin` says
  // which asset tree to read; the sprite pairs say what to read from it.
  if (origins.length) {
    p.set("origin", origins.join(","));
    if (headgearSprites.length) p.set("headgearSprite", headgearSprites.join(","));
    if (garmentSprites.length) p.set("garmentSprite", garmentSprites.join(","));
  }
  const type = overrides.action ?? state.action;
  p.set("action", String(type * 8 + (overrides.bodyDir ?? state.bodyDir)));
  if (overrides.frame != null) p.set("frame", String(overrides.frame));
  const headDir = HEAD_ROTATE_ACTIONS.has(type)
    ? (overrides.headDir ?? state.headDir)
    : 0;
  p.set("headdir", String(headDir));
  if (overrides.canvas !== null) {
    const canvas = overrides.canvas ?? CANVAS_METRICS;
    p.set("canvas", typeof canvas === "string" ? canvas : canvasSpec(canvas));
  }
  p.set("v", CACHE_BUST);
  return p;
}

export function imageUrl(state: State, overrides: RenderOverrides = {}): string {
  return `${RAGASSETS_BASE}/image?${renderParams(state, overrides).toString()}`;
}

/** Same render as imageUrl, but pointed at ragassets' /gif endpoint, which
 *  converts the rendered PNG/APNG to a GIF (an animated, looping GIF when no
 *  `frame` is pinned). Used by the full-sprite download for animated poses. */
export function gifUrl(state: State, overrides: RenderOverrides = {}): string {
  return `${RAGASSETS_BASE}/gif?${renderParams(state, overrides).toString()}`;
}

/** A minimal animated render whose only purpose is to read the composited frame
 *  count (the APNG's acTL) for the current pose. An animated costume makes a
 *  pose longer than the bare body — the 24-frame wing garments turn idle/sit
 *  (a 3-frame body animation) into a 24-frame one — and ACTION_FRAMES only knows
 *  the body. This is pinned south with a 2px canvas and carries none of the
 *  recolouring params (palette, hair colour, skin tone, eye colour), so the URL
 *  (and ragassets' cached render) stays stable across rotation and recolouring,
 *  changing only with the inputs that actually change the frame count: job,
 *  gender, hair, action and equipped costumes. Single-frame
 *  poses come back as a plain PNG (no acTL → one frame). `action` defaults to the
 *  current pose; the map sim passes it explicitly to probe each pose it can show. */
export function frameCountProbeUrl(state: State, action: number = state.action): string {
  const p = new URLSearchParams();
  setBody(p, state);
  p.set("gender", state.gender === "f" ? "female" : "male");
  p.set("head", String(state.hairStyle));
  // The alternative outfit is its own .act, so it can time a pose differently
  // from the normal body — part of the probe's identity, unlike the palettes.
  if (state.outfit != null) p.set("outfit", String(state.outfit));
  const { headgear, garment, origins, headgearSprites, garmentSprites } = gearViews(state);
  if (headgear.length) p.set("headgear", headgear.join(","));
  if (garment != null) p.set("garment", String(garment));
  // Part of the probe's identity: a foreign costume can be animated, and an
  // unresolved one would silently time the pose as if nothing were worn.
  if (origins.length) {
    p.set("origin", origins.join(","));
    if (headgearSprites.length) p.set("headgearSprite", headgearSprites.join(","));
    if (garmentSprites.length) p.set("garmentSprite", garmentSprites.join(","));
  }
  p.set("action", String(action * 8)); // bodyDir 0
  p.set("headdir", "0");
  p.set("canvas", "2x2+1+1");
  p.set("v", CACHE_BUST);
  return `${RAGASSETS_BASE}/image?${p.toString()}`;
}

// How far each pose's lowest pixel drops below the origin (the ground point),
// measured from ragassets. Used to bottom-align the character in its action
// icon so the feet land near the button's bottom edge for every pose, and as the
// full-sprite viewer's fallback for placing the feet when it cannot read the
// drawn pixels. Sit and dead drop further; dead also lies wide, which the fixed
// canvas width allows.
export const ACTION_BELOW_ORIGIN: Record<number, number> = {
  0: 10, 1: 9, 2: 16, 3: 8, 4: 8, 5: 8, 10: 8, 11: 9, 12: 8, 6: 10, 7: 7, 8: 17, 9: 10,
};

/** Per-action full-body canvas for the picker icons. A fixed size (so every
 *  icon shares the character's scale) wide enough for the lying "dead" pose and
 *  tall enough for headgear; only the origin's vertical position varies, set so
 *  each pose's feet sit ~3px above the canvas bottom. */
export function actionIconCanvas(type: number): string {
  const below = ACTION_BELOW_ORIGIN[type] ?? 10;
  const ay = 109 - below; // H=112, feet ~3px above the bottom
  return `76x112+38+${ay}`;
}

export function itemIconUrl(id: number): string {
  return `${RAGASSETS_BASE}/icons/item/${id}.png`;
}

/** The inventory icon of a costume from another official server, keyed by its
 *  sprite name.
 *
 *  `/icons/item/<id>.png` cannot answer this: its key is a LATAM item id, and
 *  these costumes have none — their id here is synthetic (see
 *  tools/sync-foreign-costumes.mjs). Query-shaped rather than a path because the
 *  key is a client resource name, and those are Korean or Chinese far more often
 *  than not (`_c7학년풍선`); ragassets' path routes only spell `[a-z0-9_]`.
 *
 *  The name goes through untouched — the gateway lowercases it and strips the
 *  accessory tables' leading underscore itself. 637 of the 663 costumes have a
 *  picture; the rest 404 on purpose, and CostumeIcon falls back to a render. */
export function foreignIconUrl(sprite: string): string {
  return `${RAGASSETS_BASE}/icons/costume?sprite=${encodeURIComponent(sprite)}`;
}

/** Fallback catalog thumbnail for the handful of costumes whose static item
 *  icon is missing from ragassets (404). Renders the item on the reference
 *  novice, head-framed like the hair thumbnails, so the tile still shows the
 *  costume instead of a blank square. */
export function costumeThumbUrl(
  item: Pick<Costume, "view" | "slots" | "viewKind" | "origin" | "sprite">,
): string {
  const p = new URLSearchParams();
  p.set("job", "0");
  p.set("gender", "male");
  p.set("head", "1");
  p.set("action", "0");
  p.set("frame", "0");
  const kind = viewKindOf(item);
  if (item.view != null) p.set(kind, String(item.view));
  // The thumbnail needs the same two things the full render does, for the same
  // reason: a foreign view id resolves to nothing in this client, so without
  // the origin and the name every tile in the grid would come back as the same
  // bare character — which is exactly what the first run of this looked like.
  if (item.origin && item.sprite && item.view != null) {
    p.set("origin", item.origin);
    p.set(kind === "garment" ? "garmentSprite" : "headgearSprite", `${item.view}:${item.sprite}`);
  }
  p.set("canvas", "44x40+22+86");
  p.set("v", CACHE_BUST);
  return `${RAGASSETS_BASE}/image?${p.toString()}`;
}

// ragassets serves the 25x25 party emblem at /icons/job/<id>.png. It now ships a
// custom emblem for every class we surface — including the newest expanded 4th
// jobs (standing render ids 4302-4307) and Animista (4308), which the LATAM
// client lacks a party icon for — so a single icon URL covers them all. (Earlier
// these ids had no emblem anywhere and fell back to a head-framed sprite render;
// that hack is gone now that the real icons exist.)
export function jobIconUrl(id: number): string {
  return `${RAGASSETS_BASE}/icons/job/${id}.png`;
}

/** Character-creation UI sprite by its client basename (color05_off…), served
 *  by ragassets. */
export function uiIconUrl(name: string): string {
  return `${RAGASSETS_BASE}/icons/ui/${name}.png`;
}

// Hair-style thumbnails are rendered by ragassets — a head-framed still of a
// reference body wearing the hair — instead of the client's creation-screen
// thumbnails (which only cover the classic styles and don't match the renderer
// at all: img_hairstyle01 is a red spiky cut, but head=1 renders a blond bowl
// cut). Rendering guarantees the thumbnail matches the actual sprite for every
// style. A fixed reference body per race keeps thumbnails stable across class
// changes (and shared in ragassets' cache); the head-framing canvas accounts
// for the two body heights.
const HAIR_THUMB: Record<"human" | "doram", { job: number; canvas: string }> = {
  human: { job: 0, canvas: "44x40+22+86" },
  doram: { job: 4218, canvas: "44x40+22+63" },
};

export function hairThumbUrl(race: "human" | "doram", gender: Gender, hairId: number): string {
  const ref = HAIR_THUMB[race];
  const p = new URLSearchParams();
  p.set("job", String(ref.job));
  p.set("gender", gender === "f" ? "female" : "male");
  p.set("head", String(hairId));
  p.set("action", "0");
  p.set("frame", "0");
  p.set("canvas", ref.canvas);
  p.set("v", CACHE_BUST);
  return `${RAGASSETS_BASE}/image?${p.toString()}`;
}

/** Equip `item` into `equipped`, first removing every item that overlaps it
 *  (a multi-slot costume is removed from ALL its slots, not just the contested
 *  one). Shared by the click handler and the URL decoder. */
export function equipInto(equipped: State["equipped"], item: Costume): void {
  for (const slot of item.slots) {
    const current = equipped[slot];
    if (current) for (const s of current.slots) delete equipped[s];
  }
  for (const slot of item.slots) equipped[slot] = item;
}

/** Equip toggles: equipping clears anything overlapping the item's slots;
 *  re-equipping the same item removes it. */
export function toggleEquip(state: State, item: Costume): void {
  const isEquipped = item.slots.every((s) => state.equipped[s]?.id === item.id);
  if (isEquipped) {
    for (const slot of item.slots) delete state.equipped[slot];
  } else {
    equipInto(state.equipped, item);
  }
}

export function unequipSlot(state: State, slot: Slot): void {
  const current = state.equipped[slot];
  if (current) for (const s of current.slots) delete state.equipped[s];
}

/** Enchant toggles, the stone counterpart of toggleEquip. A stone only ever goes
 *  in its own position, so there is no overlap to clear — putting one in
 *  replaces whatever stone was there, and re-picking the same one takes it off. */
export function toggleEnchant(state: State, stone: Stone): void {
  if (state.enchants[stone.slot]?.id === stone.id) delete state.enchants[stone.slot];
  else state.enchants[stone.slot] = stone;
}

export function unenchantSlot(state: State, slot: Slot): void {
  delete state.enchants[slot];
}
