// Shareable-URL codec. The whole build lives in a single compact query param:
//
//   ?b=1.<classId>.<packed>.<hairStyle>.<hairColor>.<clothesColor>.<items>.<pet>.<skinColor>.<eyeColor>
//       │  │         │        │            │            │            │       │     │           └ eye colour,
//       │  │         │        │            │            │            │       │     │             plain rrggbb
//       │  │         │        │            │            │            │       │     │             (absent when
//       │  │         │        │            │            │            │       │     │             the eyes are
//       │  │         │        │            │            │            │       │     │             the sprite's
//       │  │         │        │            │            │            │       │     │             own)
//       │  │         │        │            │            │            │       │     └ custom skin
//       │  │         │        │            │            │            │       │       colour, plain
//       │  │         │        │            │            │            │       │       rrggbb (only
//       │  │         │        │            │            │            │       │       when the skin
//       │  │         │        │            │            │            │       │       code is 5)
//       │  │         │        │            │            │            │       └ pet monster
//       │  │         │        │            │            │            │         id, base36
//       │  │         │        │            │            │            │         (omitted when
//       │  │         │        │            │            │            │         no pet)
//       │  │         │        │            │            │            └ distinct equipped
//       │  │         │        │            │            │              item ids, base36,
//       │  │         │        │            │            │              "-"-joined (empty
//       │  │         │        │            │            │              when nothing equipped
//       │  │         │        │            │            │              but a pet follows);
//       │  │         │        │            │            │              graphic-stone ids
//       │  │         │        │            │            │              ride here too
//       │  │         │        │            │            └ 0 = padrão, else index+1 (base36)
//       │  │         │        │            └ same encoding as clothes color
//       │  │         │        └ hair style number, base36
//       │  │         └ gender | bodyDir<<1 | headDir<<4 | action<<6 | mount<<10
//       │  │           | outfit<<12 | skin<<16 | flying<<19 (base36; mount = 0 none, else
//       │  │           mountIndex+1; outfit = the alternative-outfit number,
//       │  │           0 = normal body; skin = 0/1 original, 2-4 a fan-made
//       │  │           tone preset, 5 "custom, read the 9th field"; flying = 0/1)
//       │  └ job id, base36 (e.g. 4054 → "34m")
//       └ format version
//
// The pet trails the items field (rather than packing into <packed>) because a
// monster id is a large arbitrary number, and trailing keeps older ?b= links —
// which never had a 8th field — decoding to "no pet". A custom skin colour
// trails the pet for the same reason (24 bits of arbitrary colour don't belong
// in <packed>), which is why setting one forces the pet field to be emitted —
// as "0" when there is no pet, since the decoder already reads a pet of 0 as
// "none". A tone preset needs no extra field at all, so the common case costs
// nothing.
//
// The eye colour trails the skin colour, one more arbitrary 24-bit value, and
// forces the fields before it the same way. Unlike skin it needs no code in
// <packed> at all: there are no eye presets to tell apart, so the field's
// presence IS the signal, and a link without it (every link minted before this
// shipped) decodes to the sprite's own eyes.
//
// Graphic stones share the items field rather than taking a field of their own.
// Item ids are unique across the whole client table, so an id decodes
// unambiguously to either a costume or a stone, and the decoder simply routes
// each one to the layer it belongs to. That keeps every existing link valid (no
// version bump) and costs nothing when no stone is picked.
//
// Worst case ≈ 25 chars, alphabet [0-9a-z.-] only — never percent-encoded.
// The decoder is forgiving: malformed fields keep their defaults, unknown item
// ids are skipped, and a version mismatch discards the whole param. Decoded
// values go through clampState(), which already enforces gender locks and
// hair/color ranges.

import { SLOTS, type Db } from "./db";
import { ACTIONS, equipInto, HEX_COLOR_RE, initialState, type State } from "./state";

const PARAM = "b";
const VERSION = "1";

const b36 = (n: number) => n.toString(36);

function parse36(s: string | undefined): number | null {
  if (!s || !/^[0-9a-z]+$/.test(s)) return null;
  const n = parseInt(s, 36);
  return Number.isSafeInteger(n) ? n : null;
}

/** The skin code that goes in packed bits 16-18: 0 = original, 2-4 = a tone
 *  preset, 5 = "custom, the colour is in the trailing field". 1 is never
 *  emitted — clampState normalises tone 1 to null, since it is the original. */
const SKIN_CUSTOM = 5;

function skinCode(skin: State["skin"]): number {
  if (typeof skin === "string") return SKIN_CUSTOM;
  return skin ?? 0;
}

export function encodeState(state: State): string {
  const packed =
    (state.gender === "f" ? 1 : 0) |
    (state.bodyDir << 1) |
    (state.headDir << 4) |
    (state.action << 6) |
    ((state.mount == null ? 0 : state.mount + 1) << 10) |
    ((state.outfit ?? 0) << 12) |
    (skinCode(state.skin) << 16) |
    (state.flying ? 1 << 19 : 0);
  const seen = new Set<number>();
  const items: number[] = [];
  for (const slot of SLOTS) {
    const item = state.equipped[slot];
    if (item && !seen.has(item.id)) {
      seen.add(item.id);
      items.push(item.id);
    }
  }
  // Stones trail the costumes in the same field; each is pinned to one slot, so
  // there is nothing to dedupe between them.
  for (const slot of SLOTS) {
    const stone = state.enchants[slot];
    if (stone) items.push(stone.id);
  }
  const fields = [
    VERSION,
    b36(state.classId),
    b36(packed),
    b36(state.hairStyle),
    b36(state.hairColor == null ? 0 : state.hairColor + 1),
    b36(state.clothesColor == null ? 0 : state.clothesColor + 1),
  ];
  // Trailing fields are positional, so an outer one forces every field before it
  // to be emitted. Each is paired here with the value the decoder reads as
  // "unset" — "" for no items, "0" for no pet, "0" for no custom skin (ignored
  // anyway unless the packed skin code is 5) — and the defaulted tail is dropped,
  // so the common case costs nothing. No real value collides with its own
  // placeholder: item and pet ids are > 0, and a colour is six hex digits.
  const trailing: readonly [string, string][] = [
    [items.map(b36).join("-"), ""],
    [b36(state.pet ?? 0), "0"],
    [typeof state.skin === "string" ? state.skin : "0", "0"],
    [state.eye ?? "", ""],
  ];
  let emit = trailing.length;
  while (emit > 0 && trailing[emit - 1][0] === trailing[emit - 1][1]) emit--;
  for (const [value] of trailing.slice(0, emit)) fields.push(value);
  return fields.join(".");
}

export function decodeState(raw: string | null, db: Db): Partial<State> | null {
  if (!raw) return null;
  const f = raw.split(".");
  if (f[0] !== VERSION) return null;
  const out: Partial<State> = {};

  const classId = parse36(f[1]);
  if (classId != null && db.classes.some((c) => c.id === classId)) out.classId = classId;

  const packed = parse36(f[2]);
  if (packed != null) {
    out.gender = packed & 1 ? "f" : "m";
    out.bodyDir = (packed >> 1) & 7;
    const headDir = (packed >> 4) & 3;
    if (headDir <= 2) out.headDir = headDir as 0 | 1 | 2;
    const action = (packed >> 6) & 15;
    if (ACTIONS.some((a) => a.type === action)) out.action = action;
    const mountBits = (packed >> 10) & 3;
    out.mount = mountBits === 0 ? null : mountBits - 1;
    out.flying = !!(packed & (1 << 19));
    // Added after the format shipped, in bits that were always 0 before — older
    // links decode to "normal body" without a version bump. clampState drops an
    // outfit the class doesn't have.
    const outfit = (packed >> 12) & 15;
    out.outfit = outfit === 0 ? null : outfit;
    // Skin, also in bits that were always 0 before it shipped. Code 5 means the
    // colour trails as the 9th field; anything malformed there (or a 9th field
    // on a link that isn't code 5) falls back to the original skin rather than
    // reaching renderParams, where ragassets would answer 400.
    const skin = (packed >> 16) & 7;
    if (skin === SKIN_CUSTOM) {
      const hex = f[8];
      out.skin = hex && HEX_COLOR_RE.test(hex) ? hex : null;
    } else {
      out.skin = skin <= 1 ? null : skin;
    }
  }

  const hairStyle = parse36(f[3]);
  if (hairStyle != null && hairStyle >= 1) out.hairStyle = hairStyle;

  const hairColor = parse36(f[4]);
  if (hairColor != null) out.hairColor = hairColor === 0 ? null : hairColor - 1;

  const clothesColor = parse36(f[5]);
  if (clothesColor != null) out.clothesColor = clothesColor === 0 ? null : clothesColor - 1;

  if (f[6]) {
    const byId = new Map(db.costumes.map((c) => [c.id, c]));
    const stoneById = new Map(db.stones.map((s) => [s.id, s]));
    const equipped: State["equipped"] = {};
    const enchants: State["enchants"] = {};
    for (const part of f[6].split("-")) {
      const id = parse36(part);
      if (id == null) continue;
      const item = byId.get(id);
      if (item) {
        equipInto(equipped, item);
        continue;
      }
      const stone = stoneById.get(id);
      if (stone) enchants[stone.slot] = stone;
    }
    out.equipped = equipped;
    out.enchants = enchants;
  }

  // Pet is the 8th field. Present (even if invalid → no pet); absent on older
  // links, which then keep the default (no pet) via the caller's merge.
  if (f[7] !== undefined) {
    const pet = parse36(f[7]);
    out.pet = pet != null && pet > 0 ? pet : null;
  }

  // Eye colour is the 10th and last field. Same treatment: present but
  // malformed means the sprite's own eyes (never a value that would reach
  // renderParams and earn a 400), absent means the caller's default.
  if (f[9] !== undefined) {
    out.eye = HEX_COLOR_RE.test(f[9]) ? f[9] : null;
  }

  return out;
}

export function readUrlState(db: Db): Partial<State> | null {
  return decodeState(new URLSearchParams(location.search).get(PARAM), db);
}

/** Reflect the current build in the address bar. replaceState (not pushState)
 *  so clicking through options doesn't flood the browser history; the default
 *  build gets a clean URL with no param at all. */
export function syncUrl(state: State, db: Db): void {
  const encoded = encodeState(state);
  const url = new URL(location.href);
  if (encoded === encodeState(initialState(db))) url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, encoded);
  history.replaceState(null, "", url);
}
