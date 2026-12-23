// Save slots — N independent character builds persisted to localStorage and
// switched from the SlotBar. "Auto-save" means every edit is written straight
// back to the active slot, so there's no explicit save step: the user just
// switches numbers. Only the *build* (class, gender, hair, colours, equipped
// costumes) is stored per slot; the view (pose/rotation) is shared across slots
// and stays in the URL like before, so switching slots keeps the current pose.
//
// Each slot reuses the shareable-URL codec (encodeState/decodeState), so a
// stored slot is the same compact, versioned string as ?b= — the view fields
// it also encodes are simply ignored on read. The localStorage value is a small
// JSON envelope: { v, active, slots: (string|null)[] }, where null marks an
// untouched (default) slot.

import { SLOTS, type Db } from "./db";
import { decodeState, encodeState } from "./url";
import { buildOf, initialState, type Build } from "./state";

/** The slots every visitor starts with. It is a floor, not a ceiling: the "+"
 *  button appends as many more as anyone wants, and the stored array's own
 *  length is what a later visit restores. It stays meaningful for two reasons —
 *  these six are the ones the Alt+number shortcuts are bound to, and they are
 *  the ones that cannot be removed. */
export const SLOT_COUNT = 6;

const STORAGE_KEY = "latamvisuais.slots";
const VERSION = 1;

type Stored = { v: number; active: number; slots: (string | null)[] };

export type SlotStore = { builds: (Build | null)[]; active: number };

/** Encode a build for storage: pin the view to defaults (it isn't part of a
 *  slot) and run it through the shareable-URL codec. */
function encodeBuild(build: Build): string {
  return encodeState({ ...build, bodyDir: 0, headDir: 0, action: 0 });
}

/** Decode a stored slot string back into a full Build, filling any field the
 *  codec dropped (malformed/absent) from the default build. */
function decodeBuild(raw: string, db: Db): Build {
  const def = buildOf(initialState(db));
  const p = decodeState(raw, db);
  if (!p) return def;
  return {
    classId: p.classId ?? def.classId,
    gender: p.gender ?? def.gender,
    hairStyle: p.hairStyle ?? def.hairStyle,
    // hairColor/clothesColor are legitimately null ("Padrão"), so distinguish
    // "decoded as null" from "absent" via undefined.
    hairColor: p.hairColor !== undefined ? p.hairColor : def.hairColor,
    clothesColor: p.clothesColor !== undefined ? p.clothesColor : def.clothesColor,
    equipped: p.equipped ?? def.equipped,
    enchants: p.enchants ?? def.enchants,
    outfit: p.outfit !== undefined ? p.outfit : def.outfit,
    mount: p.mount !== undefined ? p.mount : def.mount,
    flying: p.flying ?? def.flying,
    pet: p.pet !== undefined ? p.pet : def.pet,
    skin: p.skin !== undefined ? p.skin : def.skin,
    eye: p.eye !== undefined ? p.eye : def.eye,
  };
}

/** Read all slots + the active index. The stored array's length is how many
 *  slots were added, floored at SLOT_COUNT so a store written before the "+"
 *  button (or a short/corrupt one) still comes back with the original six.
 *  Missing/old/corrupt storage yields six empty slots with the first one
 *  active — never throws. */
export function loadSlots(db: Db): SlotStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? (JSON.parse(raw) as Stored) : null;
    if (data?.v === VERSION && Array.isArray(data.slots)) {
      const count = Math.max(SLOT_COUNT, data.slots.length);
      const builds = Array.from({ length: count }, (_, i) => {
        const s = data.slots[i];
        return typeof s === "string" ? decodeBuild(s, db) : null;
      });
      const active =
        Number.isInteger(data.active) && data.active >= 0 && data.active < count ? data.active : 0;
      return { builds, active };
    }
  } catch {
    // Corrupt JSON / disabled storage — fall through to empty slots.
  }
  return { builds: Array(SLOT_COUNT).fill(null), active: 0 };
}

/** Persist all slots + the active index. Silently ignores storage failures
 *  (private mode / quota) — the in-memory slots still work for the session. */
export function saveSlots(store: SlotStore): void {
  try {
    const data: Stored = {
      v: VERSION,
      active: store.active,
      slots: store.builds.map((b) => (b ? encodeBuild(b) : null)),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore — persistence is best-effort.
  }
}

/**
 * Whether a slot holds nothing anyone would miss: never filled, or filled with
 * the build a brand-new character starts from. `defaultSig` is that build's
 * signature, which every caller already has to hand.
 *
 * It lives here, beside the signature it is built on, because three different
 * questions in App reduce to it — where a shared link may be saved, whether
 * "Salvar" is really a "Substituir", and whether the last slot can be dropped —
 * and "empty" has to mean the same thing in all three.
 */
export function isDefaultBuild(build: Build | null | undefined, defaultSig: string): boolean {
  return !build || buildSignature(build) === defaultSig;
}

/** A stable signature of a build, used as an effect dependency so auto-save
 *  fires when the costume changes but not when only the pose/rotation does. */
export function buildSignature(build: Build): string {
  const items = SLOTS.map((s) => build.equipped[s]?.id ?? "").join(",");
  const stones = SLOTS.map((s) => build.enchants[s]?.id ?? "").join(",");
  return [
    build.classId,
    build.gender,
    build.hairStyle,
    build.hairColor,
    build.clothesColor,
    build.outfit,
    build.mount,
    build.flying,
    build.pet,
    build.skin,
    build.eye,
    items,
    stones,
  ].join("|");
}
