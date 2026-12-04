// Keeps dependent fields valid after class/gender/style changes (extracted
// verbatim from the old main.ts `clamp()`, made pure): hair style must exist
// for the race+gender, colors must stay within range, gender-locked classes
// force their available gender, and head rotation only survives on the poses
// that allow it. Order matters — gender is settled first because the hair set
// and clothes palette both depend on it.

import type { Db } from "./db";
import { mountsFor } from "./mounts";
import { flyingJobFor } from "./flight";
import {
  classOf,
  clothesPalettesOf,
  genderLockOf,
  hairSetOf,
  HEAD_ROTATE_ACTIONS,
  outfitsOf,
  HEX_COLOR_RE,
  SKIN_TONES,
  type State,
} from "./state";

export function clampState(db: Db, state: State): State {
  const next: State = { ...state, equipped: { ...state.equipped } };

  const cls = classOf(db, next);
  const lockedGender = genderLockOf(cls);
  if (lockedGender && next.gender !== lockedGender) next.gender = lockedGender;

  const hair = hairSetOf(db, next);
  if (!hair.styles.some((s) => s.n === next.hairStyle)) {
    next.hairStyle = hair.styles[0]?.n ?? 1;
  }
  const style = hair.styles.find((s) => s.n === next.hairStyle);
  if (next.hairColor != null && next.hairColor >= (style?.colors ?? 0)) {
    next.hairColor = null;
  }
  // The alternative outfit is settled before the clothes color, because the
  // outfit brings its own (usually smaller, sometimes empty) palette set.
  if (next.outfit != null && !outfitsOf(db, next).some((o) => o.n === next.outfit)) {
    next.outfit = null;
  }
  const pal = clothesPalettesOf(db, next);
  if (next.clothesColor != null && next.clothesColor >= (pal?.count ?? 0)) {
    next.clothesColor = null;
  }
  if (!HEAD_ROTATE_ACTIONS.has(next.action)) next.headDir = 0;

  // Drop a mount the new class can't ride (e.g. switching to a class with fewer
  // or no mounts). The toggle stays off rather than landing on a wrong sprite.
  if (next.mount != null && next.mount >= mountsFor(next.classId).length) {
    next.mount = null;
  }
  // Old links default to grounded; unsupported classes and riding cannot fly.
  next.flying = !!next.flying && flyingJobFor(next.classId) != null && next.mount == null;

  // Skin tone. Everything invalid collapses to null (the sprite's own skin)
  // rather than being passed through, because ragassets answers a bad skinTone
  // or skinColor with a 400 — a hand-edited ?b= would otherwise break the whole
  // preview. Tone 1 normalises to null too: it renders identically, but as a
  // distinct value it would round-trip asymmetrically through the URL codec and
  // cost a separate render on the gateway.
  const doram = (cls?.race ?? "human") === "doram";
  if (next.skin != null) {
    const valid =
      typeof next.skin === "string"
        ? HEX_COLOR_RE.test(next.skin)
        : Number.isInteger(next.skin) && next.skin >= 2 && next.skin <= SKIN_TONES.length;
    // Doram sprites have no skin ramp in the baked table, so ragassets ignores
    // the parameter there — keeping it set would show a control that does
    // nothing and travel in the share URL as a lie.
    if (doram || !valid) next.skin = null;
  }

  // Eye colour, the same way and for the same reason: a malformed `eyeColor`
  // is a 400 from the gateway, and Doram head sprites hold the eye entry but
  // never paint it, so keeping a colour there would be a control that does
  // nothing travelling in the share URL as a lie.
  //
  // A hair style that cannot show it (HAIR_STYLES_WITHOUT_EYE_COLOR) is NOT
  // cleared: the colour is still the user's choice, it renders on every other
  // style, and silently dropping it on a style switch would lose a pick the
  // panel says plainly is invisible here.
  if (next.eye != null && (doram || !HEX_COLOR_RE.test(next.eye))) next.eye = null;

  return next;
}
