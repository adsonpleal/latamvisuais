import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { buildOf, initialState, type Build } from "./state";
import { buildSignature, loadSlots, saveSlots, SLOT_COUNT } from "./slots";
import { makeDb } from "../test/fixtures";

const db = makeDb();
const item = (id: number) => db.costumes.find((c) => c.id === id)!;

beforeEach(() => localStorage.clear());
afterEach(() => localStorage.clear());

describe("save slots", () => {
  it("starts empty (all slots null, first active) when storage is blank", () => {
    const store = loadSlots(db);
    expect(store.active).toBe(0);
    expect(store.builds).toHaveLength(SLOT_COUNT);
    expect(store.builds.every((b) => b === null)).toBe(true);
  });

  it("round-trips a build through localStorage", () => {
    const build: Build = {
      classId: 4054,
      gender: "f",
      hairStyle: 2,
      hairColor: 3,
      clothesColor: 2,
      enchants: {},
      equipped: { top: item(100), garment: item(400) },
      outfit: null,
      mount: 1, // a saved mount must survive the round-trip
      flying: false,
      pet: 1002, // …as must a saved pet
      skin: "8a5a3b", // …and a custom skin colour, which trails the pet field
      eye: "3f7fd8", // …and an eye colour, which trails the skin one
    };
    const builds = Array<Build | null>(SLOT_COUNT).fill(null);
    builds[2] = build;
    saveSlots({ builds, active: 2 });

    const store = loadSlots(db);
    expect(store.active).toBe(2);
    expect(store.builds[0]).toBeNull();
    expect(store.builds[2]).toEqual(build);
  });

  it("notices an eye colour in the build signature, so auto-save fires", () => {
    const build = buildOf({ ...initialState(db), eye: "3f7fd8" });
    expect(buildSignature(build)).not.toBe(buildSignature({ ...build, eye: null }));
  });

  it("saves and restores a flying build", () => {
    const build = buildOf({ ...initialState(db), classId: 4047, flying: true });
    saveSlots({ builds: [build, ...Array(SLOT_COUNT - 1).fill(null)], active: 0 });
    expect(loadSlots(db).builds[0]).toEqual(build);
    expect(buildSignature(build)).not.toBe(buildSignature({ ...build, flying: false }));
  });

  it("ignores corrupt storage and falls back to empty", () => {
    localStorage.setItem("latamvisuais.slots", "{ not json");
    const store = loadSlots(db);
    expect(store.active).toBe(0);
    expect(store.builds.every((b) => b === null)).toBe(true);
  });

  // The six are a floor, not a ceiling: "+" appends slots and the stored array's
  // own length is what brings them back.
  it("restores however many slots were stored, past the built-in six", () => {
    const build = buildOf({ ...initialState(db), classId: 4054, hairStyle: 2 });
    const builds = Array<Build | null>(SLOT_COUNT + 3).fill(null);
    builds[SLOT_COUNT + 2] = build;
    saveSlots({ builds, active: SLOT_COUNT + 2 });

    const store = loadSlots(db);
    expect(store.builds).toHaveLength(SLOT_COUNT + 3);
    expect(store.active).toBe(SLOT_COUNT + 2);
    expect(store.builds[SLOT_COUNT + 2]).toEqual(build);
  });

  it("floors a store written before the + button back at the built-in six", () => {
    // Three slots is what a hand-trimmed or older envelope can look like; the
    // row never shrinks below six, so neither does what comes back.
    localStorage.setItem(
      "latamvisuais.slots",
      JSON.stringify({ v: 1, active: 1, slots: [null, null, null] }),
    );
    expect(loadSlots(db).builds).toHaveLength(SLOT_COUNT);
    expect(loadSlots(db).active).toBe(1);
  });

  it("clamps an out-of-range active index back to the first slot", () => {
    saveSlots({ builds: Array(SLOT_COUNT).fill(null), active: 0 });
    // Tamper with the stored active index.
    const raw = JSON.parse(localStorage.getItem("latamvisuais.slots")!);
    raw.active = 99;
    localStorage.setItem("latamvisuais.slots", JSON.stringify(raw));
    expect(loadSlots(db).active).toBe(0);
  });

  it("signature changes with the costume but not the pose/rotation", () => {
    const base = initialState(db);
    const sig = buildSignature(buildOf(base));
    // Pose + rotation are not part of the build → same signature.
    expect(buildSignature(buildOf({ ...base, action: 2, bodyDir: 4, headDir: 1 }))).toBe(sig);
    // A costume change → different signature.
    expect(buildSignature(buildOf({ ...base, hairStyle: 2 }))).not.toBe(sig);
    // Mounting is part of the build → different signature (so it auto-saves).
    expect(buildSignature(buildOf({ ...base, mount: 0 }))).not.toBe(sig);
    // Picking a pet is part of the build too → different signature.
    expect(buildSignature(buildOf({ ...base, pet: 1002 }))).not.toBe(sig);
    // …and so is the skin tone, preset or custom — without it in the signature
    // the auto-save effect never fires on a skin change.
    expect(buildSignature(buildOf({ ...base, skin: 3 }))).not.toBe(sig);
    expect(buildSignature(buildOf({ ...base, skin: "8a5a3b" }))).not.toBe(sig);
  });
});
