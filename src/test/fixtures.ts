// A small, hand-built DB for the pure-logic tests. Mirrors the shape of the
// real public/db/*.json but stays tiny and predictable so expectations are
// obvious: one ordinary human class, one with an alternative outfit, a
// gender-locked (female-only) class, a pair the GAME locks though their data
// carries both genders (Bardo/Odalisca), a doram-race class, the flying Taekwon
// evolutions, and a mix of
// single- and multi-slot costumes, plus a graphic stone per position (one of
// them without an effect bundle, the state the real data ships in until
// ragassets extracts it).

import type { Db } from "../core/db";

export function makeDb(): Db {
  return {
    classes: [
      {
        id: 0,
        jt: "novice",
        name: "Aprendiz",
        group: "novice",
        race: "human",
        palettes: {
          m: { count: 3, swatches: [null, "#aa0000", "#00aa00"] },
          f: { count: 2, swatches: [null, "#0000aa"] },
        },
      },
      {
        id: 4054,
        jt: "rune_knight",
        name: "Cavaleiro Rúnico",
        group: "third",
        race: "human",
        palettes: {
          m: { count: 5, swatches: [null, "#111", "#222", "#333", "#444"] },
          f: { count: 5, swatches: [null, "#111", "#222", "#333", "#444"] },
        },
        // An alternative outfit with a SMALLER palette set than the normal body,
        // and none at all for female — both cases the real data has.
        outfits: [
          {
            n: 1,
            palettes: {
              m: { count: 3, swatches: [null, "#555", "#666"] },
              f: { count: 0, swatches: [] },
            },
          },
        ],
      },
      {
        // Gender-locked: only female palette data exists (like Musa/Trovador).
        id: 4021,
        jt: "dancer",
        name: "Musa",
        group: "second",
        race: "human",
        palettes: { f: { count: 4, swatches: [null, "#1", "#2", "#3"] } },
      },
      {
        // Gender-locked by the GAME, not by the data: the client ships body
        // palettes for both genders, but Bardo is male-only (see GENDER_LOCK).
        id: 19,
        jt: "bard",
        name: "Bardo",
        group: "second",
        race: "human",
        palettes: {
          m: { count: 5, swatches: [null, "#1", "#2", "#3", "#4"] },
          f: { count: 4, swatches: [null, "#1", "#2", "#3"] },
        },
      },
      {
        // The same, mirrored: Odalisca is female-only.
        id: 20,
        jt: "dancer2",
        name: "Odalisca",
        group: "second",
        race: "human",
        palettes: {
          m: { count: 4, swatches: [null, "#1", "#2", "#3"] },
          f: { count: 5, swatches: [null, "#1", "#2", "#3", "#4"] },
        },
      },
      {
        id: 4218,
        jt: "summoner",
        name: "Invocador",
        group: "doram",
        race: "doram",
        palettes: {
          m: { count: 2, swatches: [null, "#abc"] },
          f: { count: 2, swatches: [null, "#abc"] },
        },
      },
      ...[
        { id: 4047, jt: "star", name: "Mestre Taekwon" },
        { id: 4239, jt: "star_emperor", name: "Mestre Estelar" },
        { id: 4302, jt: "sky_emperor", name: "Sky Emperor" },
      ].map((cls) => ({
        ...cls,
        group: "expanded",
        race: "human" as const,
        palettes: {
          m: { count: 3, swatches: [null, "#111", "#222"] },
          f: { count: 3, swatches: [null, "#111", "#222"] },
        },
      })),
    ],
    hair: {
      human: {
        m: {
          styles: [
            { n: 1, colors: 9 },
            { n: 2, colors: 9 },
            { n: 3, colors: 0 }, // a style with no dye variants
            // A style whose head sprite paints its eyes in pure black, so the
            // eye-colour row has no pixel to recolour on it (see
            // HAIR_STYLES_WITHOUT_EYE_COLOR).
            { n: 20, colors: 9 },
          ],
          swatches: [null, "#100", "#200"],
        },
        f: {
          styles: [
            { n: 1, colors: 9 },
            { n: 2, colors: 9 },
          ],
          swatches: [null, "#100", "#200"],
        },
      },
      doram: {
        m: { styles: [{ n: 1, colors: 6 }], swatches: [null, "#100"] },
        f: { styles: [{ n: 1, colors: 6 }], swatches: [null, "#100"] },
      },
    },
    costumes: [
      { id: 100, name: "Chapéu A", view: 10, slots: ["top"] },
      { id: 200, name: "Máscara B", view: 20, slots: ["mid"] },
      { id: 300, name: "Boca C", view: 30, slots: ["low"] },
      { id: 400, name: "Capa D", view: 40, slots: ["garment"] },
      { id: 500, name: "Conjunto Topo+Meio", view: 50, slots: ["top", "mid"] },
      { id: 600, name: "Sem Sprite", slots: ["low"] }, // no view id
      // Slot and sprite table disagree, both ways (see viewKindOf).
      { id: 700, name: "Capa com Sprite de Acessório", view: 70, slots: ["garment"], viewKind: "headgear" },
      { id: 800, name: "Baixo com Sprite de Capa", view: 80, slots: ["low"], viewKind: "garment" },
      // Costumes from other official servers. Hidden until the catalogue's
      // "outros servidores" filter is turned on, and carrying the sprite name
      // their own client knows them by — the view id alone means nothing here.
      {
        id: 10000900,
        name: "Chapéu Estrangeiro",
        view: 900,
        slots: ["top"],
        viewKind: "headgear",
        origin: "iro",
        sprite: "_foreign_hat",
        // The real id in iRO’s own item table. Every link to this row has to
        // use this number and not the 10000900 above, which this app invented.
        itemId: 20123,
      },
      {
        id: 10400950,
        name: "Capa Estrangeira",
        view: 950,
        slots: ["garment"],
        viewKind: "garment",
        origin: "twro",
        sprite: "foreign_cape",
        // Deliberately no itemId: 51 of the published rows have none, and the
        // app must print them without a link rather than guess a page.
      },
      // Two servers ship this one. `origin` is the tree it renders from;
      // `origins` is who has it, and the filter answers from the second.
      {
        id: 10400990,
        name: "Chapéu de Dois Servidores",
        view: 990,
        slots: ["top"],
        viewKind: "headgear",
        origin: "twro",
        origins: ["iro", "twro"],
        sprite: "_shared_hat",
      },
      // A visual this client has the art for and never released. No `origin`
      // at all: the renderer draws it from the bare view id, exactly like an
      // ordinary LATAM costume, and `origin=latam` is a 500 at the gateway.
      // `origins` is what says the row belongs to this catalogue — and it
      // leads with `latam`, which is what the badge reads.
      {
        id: 10600920,
        name: "Chapéu Nunca Lançado",
        view: 920,
        slots: ["top"],
        viewKind: "headgear",
        origins: ["latam", "iro"],
        sprite: "_unreleased_hat",
        itemId: 5310,
      },
      // ...and one that is ours alone: nobody else's client has it either.
      // 17 rows look like this (a Brazilian flag hat, the old
      // guild-recruiting hats) and no client gives them an item id.
      {
        id: 10600930,
        name: "_brazilian_only_hat",
        view: 930,
        slots: ["low"],
        viewKind: "headgear",
        origins: ["latam"],
        sprite: "_brazilian_only_hat",
        unnamed: true,
      },
    ],
    stones: [
      { id: 1100, name: "Pedra Gráfica: Brilho (Topo)", slot: "top", slots: ["top"], stone: true, effect: "glow" },
      { id: 1200, name: "Pedra Gráfica: Névoa (Meio)", slot: "mid", slots: ["mid"], stone: true, effect: "mist" },
      // No effect bundle yet — listed and equippable, but nothing to draw.
      { id: 1300, name: "Pedra Gráfica: Sombra (Baixo)", slot: "low", slots: ["low"], stone: true },
      // A footprint with its trail published…
      {
        id: 1400,
        name: "Pedra de Pegada: Patas (Capa)",
        slot: "garment",
        slots: ["garment"],
        stone: true,
        footprint: true,
        steps: {
          bottomLeft: "paw_l",
          bottomRight: "paw_r",
          topLeft: "paw_puff",
          topRight: "paw_puff",
          scaleBottom: 1,
          scaleTop: 1,
          heightTop: 0,
          stride: 30,
          gap: 10,
          adjustAngle: true,
        },
      },
      // Drawn from the client's built-in effect table, not from a .str.
      {
        id: 1600,
        name: "Pedra Gráfica: Encolher (Meio)",
        slot: "mid",
        slots: ["mid"],
        stone: true,
        builtin: { kind: "scale", scale: 0.5 },
      },
      // …and one ragassets knows is a footprint but hasn't bundled yet.
      {
        id: 1500,
        name: "Pedra de Pegada: Bolhas (Capa)",
        slot: "garment",
        slots: ["garment"],
        stone: true,
        footprint: true,
      },
    ],
  };
}
