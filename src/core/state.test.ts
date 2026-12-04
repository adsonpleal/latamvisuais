import { describe, expect, it } from "vitest";
import type { Costume } from "./db";
import {
  actionIconCanvas,
  equipInto,
  gearViews,
  hairThumbUrl,
  frameCountProbeUrl,
  gifUrl,
  imageUrl,
  initialState,
  itemIconUrl,
  foreignIconUrl,
  renderBodyKey,
  jobIconUrl,
  RAGASSETS_BASE,
  toggleEquip,
  uiIconUrl,
  unequipSlot,
  type State,
} from "./state";
import { makeDb } from "../test/fixtures";
import { APP_VERSION } from "../changelog";

const db = makeDb();
// The configured origin, not the literal: RAGASSETS_BASE is overridable
// (VITE_RAGASSETS_BASE) so the app can be pointed at a gateway on this machine,
// and hard-coding the production host here would mean the suite fails for
// anyone who does that. What these tests are about is the query string.
const BASE = RAGASSETS_BASE;
const V = `&v=${APP_VERSION}`; // cache-buster appended to every rendered image URL
const item = (id: number): Costume => db.costumes.find((c) => c.id === id)!;

describe("imageUrl", () => {
  it("builds the default render URL with the fixed canvas", () => {
    expect(imageUrl(initialState(db))).toBe(
      `${BASE}/image?job=0&gender=male&head=1&action=0&headdir=0&canvas=248x232%2B124%2B184${V}`,
    );
  });

  it("includes palettes and gear, and packs action = type*8 + bodyDir", () => {
    const state: State = {
      ...initialState(db),
      classId: 4054,
      gender: "f",
      hairStyle: 2,
      hairColor: 3,
      clothesColor: 1,
      bodyDir: 5,
      action: 1, // walk
      headDir: 2,
      equipped: { top: item(100), mid: item(200), garment: item(400) },
    };
    expect(imageUrl(state)).toBe(
      `${BASE}/image?job=4054&gender=female&head=2&headPalette=3&bodyPalette=1` +
        `&headgear=10%2C20&garment=40&action=13&headdir=0&canvas=248x232%2B124%2B184${V}`,
    );
  });

  it("keeps headdir for a head-rotating pose (idle)", () => {
    const state: State = { ...initialState(db), action: 0, headDir: 2 };
    expect(imageUrl(state)).toContain("&headdir=2&");
  });

  it("forces headdir to 0 for a non-head-rotating pose, ignoring state.headDir", () => {
    const state: State = { ...initialState(db), action: 1, headDir: 2 };
    expect(imageUrl(state)).toContain("&headdir=0&");
  });

  it("applies overrides for an action-picker still (pinned south, fixed frame)", () => {
    const state: State = {
      ...initialState(db),
      classId: 4054,
      gender: "f",
      bodyDir: 5, // overridden to 0 below
      action: 1, // overridden to 2 below
    };
    const url = imageUrl(state, {
      action: 2,
      frame: 0,
      bodyDir: 0,
      headDir: 0,
      canvas: actionIconCanvas(2),
    });
    expect(url).toBe(
      `${BASE}/image?job=4054&gender=female&head=1&action=16&frame=0&headdir=0&canvas=76x112%2B38%2B93${V}`,
    );
  });

  it("omits the canvas param entirely when canvas is null (modal auto-crop)", () => {
    expect(imageUrl(initialState(db), { canvas: null })).toBe(
      `${BASE}/image?job=0&gender=male&head=1&action=0&headdir=0${V}`,
    );
  });

  it("addresses another server's costume by tree and sprite name", () => {
    const state: State = { ...initialState(db), equipped: { top: item(10000900) } };
    const p = new URL(imageUrl(state)).searchParams;
    expect(p.get("headgear")).toBe("900");
    expect(p.get("origin")).toBe("iro");
    expect(p.get("headgearSprite")).toBe("900:_foreign_hat");
  });

  it("sends a never-released LATAM visual as a plain view id", () => {
    // Measured against the live gateway on 2026-11-23: these views draw from a
    // bare `headgear=`, and adding `origin=latam` to them is an HTTP 500 —
    // there is no "latam" mirror, because these resources are the gateway's
    // own. So the one thing this must not do is name a tree.
    const state: State = { ...initialState(db), equipped: { top: item(10600920) } };
    const url = imageUrl(state);
    expect(new URL(url).searchParams.get("headgear")).toBe("920");
    expect(url).not.toContain("origin=");
    expect(url).not.toContain("headgearSprite=");
    // Same for the probe that reads an animated costume's frame count: an
    // unresolved origin there would silently time the pose as if nothing were
    // worn.
    const probe = frameCountProbeUrl(state);
    expect(new URL(probe).searchParams.get("headgear")).toBe("920");
    expect(probe).not.toContain("origin=");
  });
});

describe("mounts", () => {
  it("renders the Mado Suit as the madogear job plus madogearType=suit", () => {
    const base: State = { ...initialState(db), classId: 4058 }; // Mecânico
    const robot = { ...base, mount: 1 };
    const suit = { ...base, mount: 2 };
    expect(imageUrl(robot)).toContain("job=4112&");
    expect(imageUrl(robot)).not.toContain("madogearType");
    expect(imageUrl(suit)).toContain("job=4112&madogearType=suit&");
    expect(frameCountProbeUrl(suit)).toContain("job=4112&madogearType=suit&");
    // Same job, different sprite — the sim keys its frame re-probe on this.
    expect(renderBodyKey(robot)).not.toBe(renderBodyKey(suit));
  });
});

describe("flight", () => {
  it.each([
    [4047, 4048],
    [4239, 4243],
    [4302, 4316],
  ])("uses class %i's flying body %i in every render", (classId, flyingJob) => {
    const grounded = { ...initialState(db), classId };
    const flying = { ...grounded, flying: true };
    for (const url of [imageUrl(flying), gifUrl(flying), frameCountProbeUrl(flying)]) {
      expect(new URL(url).searchParams.get("job")).toBe(String(flyingJob));
    }
    expect(renderBodyKey(flying)).not.toBe(renderBodyKey(grounded));
    expect(new URL(imageUrl(grounded)).searchParams.get("job")).toBe(String(classId));
  });

  it("keeps unsupported classes on their normal body", () => {
    expect(new URL(imageUrl({ ...initialState(db), flying: true })).searchParams.get("job")).toBe("0");
  });
});

describe("skin tone (fan-made)", () => {
  it("sends skinTone for a preset and skinColor for a custom colour, never both", () => {
    expect(imageUrl({ ...initialState(db), skin: 3 })).toContain("&skinTone=3");
    const custom = imageUrl({ ...initialState(db), skin: "8a5a3b" });
    expect(custom).toContain("&skinColor=8a5a3b");
    // The gateway answers skinTone+skinColor with a 400; holding the two as one
    // State field is what makes sending both impossible.
    expect(custom).not.toContain("skinTone");
  });

  it("sends no skin parameter for the original skin", () => {
    // skinTone=1 renders identically but is its own cache entry on the gateway.
    expect(imageUrl(initialState(db))).not.toContain("skin");
  });

  it("keeps skin out of the frame-count probe", () => {
    // The probe exists to read an APNG's frame count. Skin can't change that,
    // and every param it carries splinters ragassets' cache for no reason.
    expect(frameCountProbeUrl({ ...initialState(db), skin: "8a5a3b" })).not.toContain("skin");
  });
});

describe("eye colour (fan-made)", () => {
  it("sends eyeColor, and stacks with either skin parameter", () => {
    expect(imageUrl({ ...initialState(db), eye: "3f7fd8" })).toContain("&eyeColor=3f7fd8");
    // Different palette entries, so unlike skinTone/skinColor these may be
    // combined — the gateway takes both.
    const both = imageUrl({ ...initialState(db), eye: "3f7fd8", skin: 3 });
    expect(both).toContain("&eyeColor=3f7fd8");
    expect(both).toContain("&skinTone=3");
  });

  it("sends no eye parameter for the sprite's own eyes", () => {
    expect(imageUrl(initialState(db))).not.toContain("eyeColor");
  });

  it("keeps the eye colour out of the frame-count probe", () => {
    expect(frameCountProbeUrl({ ...initialState(db), eye: "3f7fd8" })).not.toContain("eyeColor");
  });

  it("drops eyeColor from the renders that cannot show it", () => {
    // The action icons and the full-sprite viewer's measuring pass: a one-pixel
    // iris is invisible at icon size and cannot move a sprite's bounds, so
    // carrying the colour there would only fork ragassets' cache.
    const state = { ...initialState(db), eye: "3f7fd8" };
    expect(imageUrl(state)).toContain("&eyeColor=3f7fd8");
    expect(imageUrl(state, { eye: null })).not.toContain("eyeColor");
    expect(imageUrl(state, { canvas: null, eye: null })).not.toContain("eyeColor");
  });
});

/** Every case below equips costumes LATAM ships, so all three foreign fields
 *  come back empty — which is the assertion that matters as much as the views:
 *  an ordinary character must not grow an `origin` param just because costumes
 *  from other servers exist in the catalogue. */
const NO_FOREIGN = { origins: [], headgearSprites: [], garmentSprites: [] };

describe("gearViews", () => {
  it("dedupes a multi-slot costume's view and preserves top→low order", () => {
    const state: State = {
      ...initialState(db),
      equipped: { top: item(500), mid: item(500), low: item(300) },
    };
    expect(gearViews(state)).toEqual({ headgear: [50, 30], garment: null, ...NO_FOREIGN });
  });

  it("ignores headgear with no view id and reads the garment view", () => {
    const state: State = {
      ...initialState(db),
      equipped: { low: item(600), garment: item(400) },
    };
    expect(gearViews(state)).toEqual({ headgear: [], garment: 40, ...NO_FOREIGN });
  });

  it("routes by the sprite table, not the slot, when the two disagree", () => {
    const state: State = {
      ...initialState(db),
      equipped: { top: item(100), low: item(800), garment: item(700) },
    };
    // 700 sits in Capa but is an accessory sprite; 800 sits in Baixo but is a robe.
    expect(gearViews(state)).toEqual({ headgear: [10, 70], garment: 80, ...NO_FOREIGN });
  });

  it("a real Capa costume wins the garment view over a head-slot robe sprite", () => {
    const state: State = {
      ...initialState(db),
      equipped: { low: item(800), garment: item(400) },
    };
    expect(gearViews(state)).toEqual({ headgear: [], garment: 40, ...NO_FOREIGN });
  });

  it("drops the Capa-worn accessory first when the 3-headgear limit bites", () => {
    const state: State = {
      ...initialState(db),
      equipped: { top: item(100), mid: item(200), low: item(300), garment: item(700) },
    };
    expect(gearViews(state)).toEqual({ headgear: [10, 20, 30], garment: null, ...NO_FOREIGN });
  });

  it("names no tree for a visual this client never released", () => {
    // The ~800 rows whose art ships with this very game. They are in the
    // out-of-catalogue list and they badge as "Não lançado", but the renderer
    // must treat them exactly like an ordinary costume: their view id is this
    // client's own index, and `origin=latam` is a 500 at the gateway. The
    // empty foreign fields here are the whole mechanism.
    const state: State = { ...initialState(db), equipped: { top: item(10600920) } };
    expect(gearViews(state)).toEqual({ headgear: [920], garment: null, ...NO_FOREIGN });
  });

  it("still layers a real foreign tree when both kinds are worn at once", () => {
    // One unreleased LATAM view and one genuine iRO hat: only the second may
    // put an origin on the request, and only its sprite may travel.
    const state: State = {
      ...initialState(db),
      equipped: { top: item(10600920), mid: item(10000900) },
    };
    expect(gearViews(state)).toEqual({
      headgear: [920, 900],
      garment: null,
      origins: ["iro"],
      headgearSprites: ["900:_foreign_hat"],
      garmentSprites: [],
    });
  });
});

describe("equip helpers", () => {
  it("equipInto removes every slot of an overlapping costume", () => {
    const equipped: State["equipped"] = {};
    equipInto(equipped, item(500)); // top + mid
    equipInto(equipped, item(100)); // top → must clear the top+mid combo
    expect(equipped).toEqual({ top: item(100) });
  });

  it("toggleEquip adds then removes the same costume", () => {
    const state: State = { ...initialState(db), equipped: {} };
    toggleEquip(state, item(500));
    expect(state.equipped).toEqual({ top: item(500), mid: item(500) });
    toggleEquip(state, item(500));
    expect(state.equipped).toEqual({});
  });

  it("unequipSlot clears all slots a multi-slot costume occupies", () => {
    const state: State = {
      ...initialState(db),
      equipped: { top: item(500), mid: item(500) },
    };
    unequipSlot(state, "mid");
    expect(state.equipped).toEqual({});
  });
});

describe("canvas + asset URL builders", () => {
  it("bottom-aligns each pose in the picker canvas", () => {
    expect(actionIconCanvas(0)).toBe("76x112+38+99"); // below 10
    expect(actionIconCanvas(2)).toBe("76x112+38+93"); // below 16 (sit)
    expect(actionIconCanvas(8)).toBe("76x112+38+92"); // below 17 (dead)
    expect(actionIconCanvas(999)).toBe("76x112+38+99"); // default below 10
  });

  it("renders hair thumbnails against the per-race reference body", () => {
    expect(hairThumbUrl("human", "f", 2)).toBe(
      `${BASE}/image?job=0&gender=female&head=2&action=0&frame=0&canvas=44x40%2B22%2B86${V}`,
    );
    expect(hairThumbUrl("doram", "m", 1)).toBe(
      `${BASE}/image?job=4218&gender=male&head=1&action=0&frame=0&canvas=44x40%2B22%2B63${V}`,
    );
  });

  it("builds the icon/ui asset URLs", () => {
    expect(itemIconUrl(100)).toBe(`${BASE}/icons/item/100.png`);
    expect(jobIconUrl(4054)).toBe(`${BASE}/icons/job/4054.png`);
    // ragassets now ships a custom emblem for the expanded 4th jobs and Animista
    // too, so every class resolves to a plain /icons/job/<id>.png (the old
    // head-framed sprite-render fallback is gone).
    expect(jobIconUrl(4302)).toBe(`${BASE}/icons/job/4302.png`);
    expect(jobIconUrl(4308)).toBe(`${BASE}/icons/job/4308.png`);
    expect(uiIconUrl("color05_off")).toBe(`${BASE}/icons/ui/color05_off.png`);
  });

  it("asks for a foreign costume's icon by sprite name, percent-encoded", () => {
    // These ids are this app's own, so /icons/item/<id>.png is a guaranteed
    // 404; ragassets keys the picture on the sprite name. The name goes through
    // untouched -- the gateway lowercases it and strips the accessory tables'
    // leading underscore itself -- and most of these names are Korean, so the
    // one thing this side must not skip is the encoding.
    expect(foreignIconUrl("_c_hat")).toBe(`${BASE}/icons/costume?sprite=_c_hat`);
    expect(foreignIconUrl("_술집모자")).toBe(
      `${BASE}/icons/costume?sprite=_%EC%88%A0%EC%A7%91%EB%AA%A8%EC%9E%90`,
    );
  });
});
