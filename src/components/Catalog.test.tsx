import { useState } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { Slot } from "../core/db";
import { StateHarness } from "../test/StateHarness";
import { Catalog } from "./Catalog";
import type { KindFilter } from "./CatalogFilters";

// The catalogue's slot filter is owned by App; this host mirrors that wiring so
// the chips and the equip toggling behave as they do in the real tree.
function CatalogHost({ keyboardEnabled = true }: { keyboardEnabled?: boolean }) {
  const [slotFilter, setSlotFilter] = useState<Slot | null>(null);
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  return (
    <Catalog
      slotFilter={slotFilter}
      onSlotFilterChange={setSlotFilter}
      kindFilter={kindFilter}
      onKindFilterChange={setKindFilter}
      pickSignal={0}
      keyboardEnabled={keyboardEnabled}
    />
  );
}

function renderCatalog(props: { keyboardEnabled?: boolean } = {}) {
  return render(
    <StateHarness>
      <CatalogHost {...props} />
    </StateHarness>,
  );
}

const tile = (label: string) => screen.getByLabelText(label);

/** Opens the filter popover, which is where every chip now lives. */
async function openFilters(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: /Filtros/ }));
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  localStorage.clear();
});

describe("Catalog", () => {
  it("searches case- and accent-insensitively over name and id", async () => {
    const user = userEvent.setup();
    renderCatalog();

    await user.type(screen.getByRole("searchbox"), "chapeu"); // matches "Chapéu A"
    expect(tile("Chapéu A (#100)")).toBeVisible();
    expect(tile("Máscara B (#200)")).not.toBeVisible();

    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "300"); // matches by id
    expect(tile("Boca C (#300)")).toBeVisible();
    expect(tile("Chapéu A (#100)")).not.toBeVisible();
  });

  it("filters by slot when a chip is selected", async () => {
    const user = userEvent.setup();
    renderCatalog();

    await openFilters(user);
    await user.click(
      within(screen.getByRole("group", { name: "Posição" })).getByRole("button", { name: "Meio" }),
    );
    // Items that occupy "mid": Máscara B and the top+mid combo.
    expect(tile("Máscara B (#200)")).toBeVisible();
    expect(tile("Conjunto Topo+Meio (#500)")).toBeVisible();
    expect(tile("Chapéu A (#100)")).not.toBeVisible();
    expect(tile("Capa D (#400)")).not.toBeVisible();
  });

  it("hides multi-position costumes when asked", async () => {
    const user = userEvent.setup();
    renderCatalog();

    await openFilters(user);
    await user.click(screen.getByRole("checkbox", { name: /uma posição/i }));

    // Conjunto Topo+Meio is the fixture's only two-slot costume.
    expect(tile("Conjunto Topo+Meio (#500)")).not.toBeVisible();
    expect(tile("Chapéu A (#100)")).toBeVisible();

    // It narrows the chips rather than replacing them: both still apply.
    await user.click(
      within(screen.getByRole("group", { name: "Posição" })).getByRole("button", { name: "Meio" }),
    );
    expect(tile("Máscara B (#200)")).toBeVisible();
    expect(tile("Conjunto Topo+Meio (#500)")).not.toBeVisible();

    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(tile("Conjunto Topo+Meio (#500)")).toBeVisible();
  });

  describe("costumes from other official servers", () => {
    const foreignTile = (name: RegExp) => screen.getByLabelText(name);

    it("hides them until the filter is turned on", async () => {
      const user = userEvent.setup();
      renderCatalog();

      // Off by default. These are the only items in the catalogue nobody here
      // can obtain, so nothing about the default view may mention them.
      expect(foreignTile(/Chapéu Estrangeiro/)).not.toBeVisible();
      expect(foreignTile(/Capa Estrangeira/)).not.toBeVisible();
      expect(tile("Chapéu A (#100)")).toBeVisible();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));

      expect(foreignTile(/Chapéu Estrangeiro/)).toBeVisible();
      expect(foreignTile(/Capa Estrangeira/)).toBeVisible();
      // Additive: it shows more, it does not replace the LATAM catalogue.
      expect(tile("Chapéu A (#100)")).toBeVisible();
    });

    it("narrows to one server, and says which on every tile", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));
      await user.click(
        within(screen.getByRole("group", { name: "Outros servidores" })).getByRole("button", {
          name: "twRO",
        }),
      );

      expect(foreignTile(/Capa Estrangeira/)).toBeVisible();
      expect(foreignTile(/Chapéu Estrangeiro/)).not.toBeVisible();
      // And the LATAM catalogue goes with it: the chip asks what twRO has that
      // we don't, and the obtainable costumes are not part of that answer.
      expect(tile("Chapéu A (#100)")).not.toBeVisible();

      // The badge is the only thing distinguishing a foreign tile from a LATAM
      // one once they sit in the same grid, so it has to be on the tile and in
      // its accessible name, not only in a tooltip.
      expect(foreignTile(/Capa Estrangeira/)).toHaveAccessibleName(/Visual de outro servidor/);
      expect(within(foreignTile(/Capa Estrangeira/)).getByText("twRO")).toBeInTheDocument();
    });

    // What the chip row is for. Without this the answer to "o que a iRO tem que
    // a gente não tem" arrives buried in 1322 costumes anyone here can already
    // wear, and nothing on screen tells the two apart.
    it("drops the LATAM catalogue while a server is picked, and brings it back", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      const servers = () => within(screen.getByRole("group", { name: "Outros servidores" }));
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));

      // The checkbox on its own is still additive: both catalogues, together.
      expect(tile("Chapéu A (#100)")).toBeVisible();
      expect(foreignTile(/Chapéu Estrangeiro/)).toBeVisible();

      await user.click(servers().getByRole("button", { name: "iRO" }));
      expect(tile("Chapéu A (#100)")).not.toBeVisible();
      expect(tile("Máscara B (#200)")).not.toBeVisible();
      expect(foreignTile(/Chapéu Estrangeiro/)).toBeVisible();
      expect(foreignTile(/Chapéu de Dois Servidores/)).toBeVisible();
      expect(foreignTile(/Capa Estrangeira/)).not.toBeVisible();

      await user.click(servers().getByRole("button", { name: "Todos" }));
      expect(tile("Chapéu A (#100)")).toBeVisible();
      expect(foreignTile(/Capa Estrangeira/)).toBeVisible();
    });

    // The chips narrow something that isn't on screen until the checkbox is
    // ticked, so until then they aren't there at all.
    it("offers no server chips until the foreign costumes are switched on", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      expect(screen.queryByRole("group", { name: "Outros servidores" })).not.toBeInTheDocument();

      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));
      expect(
        within(screen.getByRole("group", { name: "Outros servidores" })).getByRole("button", {
          name: "iRO",
        }),
      ).toBeVisible();
    });

    it("clears the picked server when the foreign costumes are switched off", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      const box = () => screen.getByRole("checkbox", { name: /outros servidores/i });
      const servers = () => within(screen.getByRole("group", { name: "Outros servidores" }));
      await user.click(box());
      await user.click(servers().getByRole("button", { name: "twRO" }));
      expect(tile("Chapéu A (#100)")).not.toBeVisible();

      // Unticking must not leave the chip set behind the hidden row: a server
      // takes the LATAM catalogue out, so the two settings together would come
      // back to an empty grid next time the box goes on.
      await user.click(box());
      expect(tile("Chapéu A (#100)")).toBeVisible();
      expect(foreignTile(/Capa Estrangeira/)).not.toBeVisible();

      await user.click(box());
      expect(servers().getByRole("button", { name: "Todos" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      expect(tile("Chapéu A (#100)")).toBeVisible();
      expect(foreignTile(/Capa Estrangeira/)).toBeVisible();
    });

    // The ~800 rows whose art already ships with this game. They were being
    // thrown away by the sync tool for not being "another server's visuals",
    // which read this filter as being about servers when it is about what a
    // player can get. They sit behind the same box as the rest and are
    // presented the same way: the sprite being in our own resources is a fact
    // about our files, and the item that would hand the costume to somebody
    // was never released either way.
    it("shows the visuals this client has and never released, as any other", async () => {
      const user = userEvent.setup();
      renderCatalog();

      // Not obtainable, so not in the default view.
      expect(foreignTile(/Chapéu Nunca Lançado/)).not.toBeVisible();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));
      expect(foreignTile(/Chapéu Nunca Lançado/)).toBeVisible();

      const group = () => screen.getByRole("group", { name: "Outros servidores" });
      // No chip for this client: "LATAM", among chips that each mean "what
      // they have and we don't", would read as the catalogue itself — and it
      // is not a question anybody can act on.
      const chips = within(group())
        .getAllByRole("button")
        .map((b) => b.textContent);
      expect(chips).toEqual(["Todos", "iRO", "twRO"]);

      // It answers to the chip of a server that did release it, beside that
      // server's own costumes.
      await user.click(within(group()).getByRole("button", { name: "iRO" }));
      expect(foreignTile(/Chapéu Nunca Lançado/)).toBeVisible();
      expect(foreignTile(/Chapéu Estrangeiro/)).toBeVisible();
      expect(tile("Chapéu A (#100)")).not.toBeVisible();
    });

    it("badges a visual no other server has, so it never passes for obtainable", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));

      // Named by the server that released it, not by the client the art is in.
      const hat = foreignTile(/Chapéu Nunca Lançado/);
      expect(within(hat).getByText("iRO")).toBeInTheDocument();
      expect(hat).toHaveAccessibleName(/Visual de outro servidor \(iRO\)/);
      // Nothing on screen mentions this client having the art.
      expect(hat).not.toHaveAccessibleName(/nunca foi lançado/);

      // The 17 that are ours alone have no server to name — and a tile with no
      // badge in a mixed grid is exactly the costume somebody goes shopping
      // for. It gets the generic one instead.
      const ours = foreignTile(/_brazilian_only_hat/);
      expect(within(ours).getByText("Outro servidor")).toBeInTheDocument();
      expect(ours).toHaveAccessibleName(/Não existe no Ragnarok LATAM/);
      expect(ours.className).toContain("is-foreign");
    });

    it("asks for the inventory icon by sprite name, not by its synthetic id", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));

      // The id on these rows is this app's own invention — the real one belongs
      // to another server's item table — so /icons/item/<id>.png could only
      // ever 404. ragassets keys these pictures on the sprite name instead, the
      // same name the render is asked for.
      const foreignIcon = foreignTile(/Chapéu Estrangeiro/).querySelector("img");
      expect(foreignIcon).toHaveAttribute("src", expect.stringContaining("/icons/costume?"));
      expect(foreignIcon?.getAttribute("src")).toContain("sprite=_foreign_hat");
      expect(foreignIcon?.getAttribute("src")).not.toContain("/icons/item/");

      // A never-released visual is asked the same way, and this is the one
      // that used to go wrong: it has no `origin`, so the icon fell back to
      // /icons/item/<synthetic id>.png — a guaranteed 404, then a rendered
      // thumbnail, for every one of ~800 rows. The picture store is keyed by
      // sprite with no origin dimension at all, so the same route answers it.
      const localIcon = foreignTile(/Chapéu Nunca Lançado/).querySelector("img");
      expect(localIcon?.getAttribute("src")).toContain("sprite=_unreleased_hat");
      expect(localIcon?.getAttribute("src")).not.toContain("/icons/item/");

      // And a LATAM costume keeps the id route it has always used: the foreign
      // ones are the exception here, not a new rule for everything.
      expect(tile("Chapéu A (#100)").querySelector("img")).toHaveAttribute(
        "src",
        expect.stringContaining("/icons/item/100.png"),
      );
    });

    it("shows a costume under every server that has it", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));
      const chip = (name: string) =>
        within(screen.getByRole("group", { name: "Outros servidores" })).getByRole("button", {
          name,
        });

      // It is rendered from the twRO tree, but iRO has it just as much — and
      // the chip means "what iRO has", not "what we extracted from iRO".
      await user.click(chip("iRO"));
      expect(foreignTile(/Chapéu de Dois Servidores/)).toBeVisible();
      expect(foreignTile(/Capa Estrangeira/)).not.toBeVisible();
      // The badge follows the chip, so it never seems to contradict the
      // filter: the same costume reads "twRO" under the twRO chip, below.
      expect(within(foreignTile(/Chapéu de Dois Servidores/)).getByText("iRO")).toBeInTheDocument();

      await user.click(chip("twRO"));
      expect(foreignTile(/Chapéu de Dois Servidores/)).toBeVisible();
      expect(within(foreignTile(/Chapéu de Dois Servidores/)).getByText("twRO")).toBeInTheDocument();
      // The tile says "twRO +1"; the tooltip is the only place that answers
      // which one, so it names every server rather than describing the badge.
      expect(within(foreignTile(/Chapéu de Dois Servidores/)).getByText("+1")).toBeInTheDocument();
      expect(foreignTile(/Chapéu de Dois Servidores/)).toHaveAccessibleName(
        /Visual de outros servidores \(iRO e twRO\)/,
      );
    });

    // A foreign row's `id` is this app's own invention. It used to be the
    // number printed on screen, which made the row claim an item id that is
    // nobody's: searching for it in game finds nothing, and a link built from
    // it 404s. The real one is the only number that may appear here.
    it("prints and links the real item id, never the one we invented", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));
      await user.click(screen.getByRole("button", { name: "Lista" }));
      // Only the rows near the viewport mount, and jsdom lays nothing out.
      await user.type(screen.getByRole("searchbox"), "Estrangeiro");

      const row = document.querySelector(".catalog-row") as HTMLElement;
      const link = within(row).getByText("#20123");
      expect(link.tagName).toBe("A");
      expect(link).toHaveAttribute(
        "href",
        "https://www.divine-pride.net/database/item/20123/chapeu-estrangeiro",
      );
      // Our number appears nowhere a reader can see it -- not as the text, and
      // not in the tooltip, which is plain again now that the two agree.
      expect(link).toHaveAttribute("data-tip", "Ver no Divine-Pride");
      expect(row.textContent).not.toContain("10000900");

      // Back to the grid: the view preference outlives the localStorage reset.
      await user.click(screen.getByRole("button", { name: "Grade" }));
    });
    // The search box is the one place a number gets typed rather than read,
    // and the number anyone would type is the item's own: from the game, from
    // Divine-Pride, from a friend. Ours exists nowhere outside this app, so
    // matching it would only ever help someone who copied it off this screen
    // -- which is precisely what we stopped putting there.
    it("finds a foreign costume by its real item id, and not by ours", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));

      await user.type(screen.getByRole("searchbox"), "20123");
      expect(foreignTile(/Chapéu Estrangeiro/)).toBeVisible();
      expect(tile("Chapéu A (#100)")).not.toBeVisible();

      await user.clear(screen.getByRole("searchbox"));
      await user.type(screen.getByRole("searchbox"), "10000900");
      expect(foreignTile(/Chapéu Estrangeiro/)).not.toBeVisible();
    });

    it("puts them away again on Limpar", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));
      expect(foreignTile(/Chapéu Estrangeiro/)).toBeVisible();

      await user.click(screen.getByRole("button", { name: "Limpar" }));
      expect(foreignTile(/Chapéu Estrangeiro/)).not.toBeVisible();
    });

    it("prints no id at all where no client gave one, rather than ours", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await openFilters(user);
      await user.click(screen.getByRole("checkbox", { name: /outros servidores/i }));
      await user.click(screen.getByRole("button", { name: "Lista" }));
      // The list mounts only the rows near the viewport, and jsdom lays
      // nothing out — so narrow to the one row this is about.
      await user.type(screen.getByRole("searchbox"), "Estrangeira");

      const row = document.querySelector(".catalog-row") as HTMLElement;
      // A row shows a name and an id, and for a foreign costume both of those
      // are unfamiliar on purpose — so the badge belongs here as much as on a
      // tile.
      expect(within(row).getByText("Capa Estrangeira")).toBeInTheDocument();
      expect(within(row).getByText("twRO")).toBeInTheDocument();
      // 27 of the published rows have no item id in any client's table, and
      // this fixture is one of them. There is no number to show, so the row
      // shows none and starts at the position: ours would be a made-up id
      // dressed as a real one, which is the whole bug. The market link is
      // missing for a different reason -- it is LATAM's, which is exactly
      // where this costume cannot be bought.
      expect(row.textContent).not.toContain("#");
      expect(row.textContent).not.toContain("10400950");
      // And no orphaned separator where the id used to be: the " · " belongs
      // to the id, so the line starts at the position.
      const meta = row.querySelector(".catalog-row-meta") as HTMLElement;
      expect(meta.textContent?.startsWith("Capa")).toBe(true);
      expect(within(row).queryByRole("link")).not.toBeInTheDocument();

      // A LATAM row keeps both links.
      await user.clear(screen.getByRole("searchbox"));
      await user.type(screen.getByRole("searchbox"), "Chapéu A");
      const latam = document.querySelector(".catalog-row") as HTMLElement;
      expect(within(latam).getByText("#100").tagName).toBe("A");
      expect(within(latam).getAllByRole("link")).toHaveLength(2);

      // Back to the grid: the view preference is cached in a module and
      // outlives the localStorage reset between tests (see renderGrid below).
      await user.click(screen.getByRole("button", { name: "Grade" }));
    });
  });

  it("toggles the equipped highlight on click", async () => {
    const user = userEvent.setup();
    renderCatalog();

    const chapeu = tile("Chapéu A (#100)");
    expect(chapeu).not.toHaveClass("is-equipped");

    await user.click(chapeu);
    expect(tile("Chapéu A (#100)")).toHaveClass("is-equipped");

    await user.click(tile("Chapéu A (#100)"));
    expect(tile("Chapéu A (#100)")).not.toHaveClass("is-equipped");
  });

  // The fixture's costumes are in array order: Chapéu A, Máscara B, Boca C,
  // Capa D, Conjunto Topo+Meio, Sem Sprite, Capa com Sprite, Baixo com Sprite.
  //
  // jsdom lays out no grid, so `columnsOf` reads one column and up/down are a
  // single step there — the four keys are all exercised, just not the multi-
  // column stride, which has no layout to be right about in these tests.
  describe("arrow keys", () => {
    // The cursor carries no highlight of its own — the equipped tile already
    // wears the game's frame — so aria-current is what marks it.
    const cursor = () => document.querySelector("[aria-current]")?.getAttribute("aria-label");

    it("walks the catalogue from the last clicked item", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await user.click(tile("Chapéu A (#100)"));
      expect(cursor()).toBe("Chapéu A (#100)");

      await user.keyboard("{ArrowRight}");
      expect(cursor()).toBe("Máscara B (#200)");
      expect(tile("Máscara B (#200)")).toHaveClass("is-equipped");

      await user.keyboard("{ArrowDown}");
      expect(cursor()).toBe("Boca C (#300)");
      expect(tile("Boca C (#300)")).toHaveClass("is-equipped");

      await user.keyboard("{ArrowLeft}");
      expect(cursor()).toBe("Máscara B (#200)");
    });

    it("stops at both ends instead of wrapping", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await user.click(tile("Chapéu A (#100)"));
      await user.keyboard("{ArrowUp}{ArrowUp}");
      expect(cursor()).toBe("Chapéu A (#100)");

      // Past the end of the list, which runs the costumes first and then the
      // stones — so this also shows the keyboard walks into them.
      await user.keyboard("{ArrowDown>20/}");
      expect(cursor()).toBe("Pedra de Pegada: Bolhas (Capa) (#1500)");
    });

    // The regression a plain toggleEquip would cause: stepping onto something
    // already worn would take it off instead of moving to it.
    it("keeps an already-equipped item on when the cursor lands back on it", async () => {
      const user = userEvent.setup();
      renderCatalog();

      // Two different slots, so both stay on: top, then mid.
      await user.click(tile("Chapéu A (#100)"));
      await user.keyboard("{ArrowRight}");
      expect(tile("Chapéu A (#100)")).toHaveClass("is-equipped");
      expect(tile("Máscara B (#200)")).toHaveClass("is-equipped");

      await user.keyboard("{ArrowLeft}");
      expect(tile("Chapéu A (#100)")).toHaveClass("is-equipped");
    });

    it("steps over what the filter hides", async () => {
      const user = userEvent.setup();
      renderCatalog();

      // "Capa" matches Capa D and Capa com Sprite de Acessório, nothing between.
      await user.type(screen.getByRole("searchbox"), "capa");
      await user.click(tile("Capa D (#400)"));
      await user.keyboard("{ArrowRight}");

      expect(cursor()).toBe("Capa com Sprite de Acessório (#700)");
    });

    it("leaves the caret keys to the search box", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await user.click(tile("Chapéu A (#100)"));
      await user.click(screen.getByRole("searchbox"));
      await user.keyboard("{ArrowRight}{ArrowDown}");

      expect(cursor()).toBe("Chapéu A (#100)");
      expect(tile("Máscara B (#200)")).not.toHaveClass("is-equipped");
    });

    // A click leaves focus on the tile, and the browser marks it focus-visible
    // as soon as a key is pressed — so it would wear a ring while the cursor
    // walked away from it. The arrows are bound to the document, not to it.
    it("lets go of the clicked tile's focus once the cursor moves on", async () => {
      const user = userEvent.setup();
      renderCatalog();

      await user.click(tile("Chapéu A (#100)"));
      expect(document.activeElement).toBe(tile("Chapéu A (#100)"));

      await user.keyboard("{ArrowRight}");
      expect(cursor()).toBe("Máscara B (#200)");
      expect(document.activeElement).not.toBe(tile("Chapéu A (#100)"));
      expect(document.activeElement).toBe(document.body);
    });

    it("stays out of the way while the map sim is up", async () => {
      const user = userEvent.setup();
      renderCatalog({ keyboardEnabled: false });

      await user.click(tile("Chapéu A (#100)"));
      await user.keyboard("{ArrowRight}");

      expect(cursor()).toBe("Chapéu A (#100)");
      expect(tile("Máscara B (#200)")).not.toHaveClass("is-equipped");
    });
  });

  it("shows the empty message only when nothing matches", async () => {
    const user = userEvent.setup();
    renderCatalog();

    expect(screen.getByText("Nenhum visual encontrado.")).not.toBeVisible();
    await user.type(screen.getByRole("searchbox"), "zzzzz");
    expect(screen.getByText("Nenhum visual encontrado.")).toBeVisible();
  });

  it("counts the active filters on the trigger and clears them", async () => {
    const user = userEvent.setup();
    renderCatalog();

    await openFilters(user);
    await user.click(
      within(screen.getByRole("group", { name: "Tipo" })).getByRole("button", { name: "Visuais" }),
    );
    await user.click(
      within(screen.getByRole("group", { name: "Posição" })).getByRole("button", { name: "Topo" }),
    );
    expect(screen.getByLabelText("2 filtros ativos")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar" }));
    expect(screen.queryByLabelText(/filtros? ativos?/)).not.toBeInTheDocument();
    expect(tile("Capa D (#400)")).toBeVisible();
  });

  it("shows name, id and slot in the list view, with a link to the market", async () => {
    const user = userEvent.setup();
    renderCatalog();

    await user.click(screen.getByRole("button", { name: "Lista" }));

    // The id is its own link inside the meta line, so match across both nodes.
    expect(
      screen.getByText(
        (_, el) => el?.className === "catalog-row-meta" && el.textContent === "#100 · Topo",
      ),
    ).toBeInTheDocument();
    // A name search on the official market, for the server the wishlist picked.
    const market = screen.getByRole("link", { name: /Chapéu A/ });
    expect(market).toHaveAttribute("href", expect.stringContaining("ro.gnjoylatam.com"));
    expect(market).toHaveAttribute("href", expect.stringContaining("searchWord=Chap%C3%A9u+A"));
  });

  it("says so on a costume that is only an effect nothing can draw", async () => {
    // 480298 "[Visual] Aura das Maravilhas" and ten siblings are in the
    // catalogue precisely because they cannot be shown (issue
    // 3hb9i6JokQtbY4tIdDVH): the client calls each an effect and ships no
    // drawing of it. Finding the name and learning that is the whole of what
    // the row is for, so the row has to say it — otherwise clicking it looks
    // like a broken preview.
    const user = userEvent.setup();
    renderCatalog();

    await user.click(screen.getByRole("button", { name: "Lista" }));

    const note = screen.getByText("sem prévia");
    expect(note.closest(".catalog-row-meta")?.textContent).toBe("#600 · Baixo · sem prévia");
    expect(note).toHaveAttribute("data-tip", expect.stringContaining("só um efeito gráfico"));
    // And only on that row: a costume with a sprite is not marked.
    expect(screen.getAllByText("sem prévia")).toHaveLength(1);
  });

  it("equips from anywhere on a list row, and links the id to Divine-Pride", async () => {
    const user = userEvent.setup();
    renderCatalog();

    await user.click(screen.getByRole("button", { name: "Lista" }));

    // The pick button is stretched over the whole tile, so this is what a click
    // on the name or the space around the cart lands on.
    const pick = screen.getByRole("button", { name: "Chapéu A (#100)" });
    await user.click(pick);
    expect(pick.closest(".catalog-row")).toHaveClass("is-equipped");

    await user.click(pick);
    expect(pick.closest(".catalog-row")).not.toHaveClass("is-equipped");

    expect(screen.getByRole("link", { name: "#100" })).toHaveAttribute(
      "href",
      "https://www.divine-pride.net/database/item/100/chapeu-a",
    );
  });

  it("offers the full name as a tooltip only when the row cuts it off", async () => {
    const user = userEvent.setup();
    renderCatalog();
    await user.click(screen.getByRole("button", { name: "Lista" }));

    // jsdom doesn't lay anything out, so both widths read 0 — say outright which
    // name overflows its box and which one fits.
    const widths = (name: string, scroll: number, client: number) => {
      const el = screen.getByText(name);
      Object.defineProperty(el, "scrollWidth", { value: scroll, configurable: true });
      Object.defineProperty(el, "clientWidth", { value: client, configurable: true });
      return el;
    };
    widths("Conjunto Topo+Meio", 320, 140);
    widths("Chapéu A", 60, 140);

    await user.hover(screen.getByRole("button", { name: "Conjunto Topo+Meio (#500)" }));
    expect(screen.getByRole("button", { name: "Conjunto Topo+Meio (#500)" })).toHaveAttribute(
      "data-tip",
      "Conjunto Topo+Meio",
    );

    // Readable in full already — a tooltip repeating it would be noise.
    await user.hover(screen.getByRole("button", { name: "Chapéu A (#100)" }));
    expect(screen.getByRole("button", { name: "Chapéu A (#100)" })).not.toHaveAttribute("data-tip");
  });

  it("remembers the chosen view", async () => {
    const user = userEvent.setup();
    const { unmount } = renderCatalog();

    await user.click(screen.getByRole("button", { name: "Lista" }));
    expect(localStorage.getItem("latamvisuais.catalogView")).toBe("list");

    unmount();
    renderCatalog();
    expect(screen.getByRole("button", { name: "Lista" })).toHaveAttribute("aria-pressed", "true");
  });

  // Graphic stones share the grid with the costumes but land in a different
  // layer of the build (core/state.ts), so what matters here is that picking one
  // adds to what's on rather than replacing it.
  describe("graphic stones", () => {
    const kindChip = (name: string) =>
      within(screen.getByRole("group", { name: "Tipo" })).getByRole("button", { name });

    /** The view preference is cached in a module (see core/prefs.ts), so it
     *  outlives the localStorage reset between tests — an earlier test that
     *  switched to the list would otherwise decide what these render into.
     *  These assert on tiles, so they say which view they want. */
    async function renderGrid(user: ReturnType<typeof userEvent.setup>) {
      renderCatalog();
      await user.click(screen.getByRole("button", { name: "Grade" }));
    }

    it("lists stones next to the costumes by default", async () => {
      await renderGrid(userEvent.setup());
      expect(tile("Pedra Gráfica: Brilho (Topo) (#1100)")).toBeVisible();
      expect(tile("Chapéu A (#100)")).toBeVisible();
    });

    it("marks the stone tiles apart from the costume ones", async () => {
      await renderGrid(userEvent.setup());
      expect(tile("Pedra Gráfica: Brilho (Topo) (#1100)")).toHaveClass("is-stone");
      expect(tile("Chapéu A (#100)")).not.toHaveClass("is-stone");
    });

    it("narrows to one kind or the other", async () => {
      const user = userEvent.setup();
      await renderGrid(user);
      await openFilters(user);

      await user.click(kindChip("Pedras gráficas"));
      expect(tile("Pedra Gráfica: Brilho (Topo) (#1100)")).toBeVisible();
      expect(tile("Chapéu A (#100)")).not.toBeVisible();

      await user.click(kindChip("Visuais"));
      expect(tile("Chapéu A (#100)")).toBeVisible();
      expect(tile("Pedra Gráfica: Brilho (Topo) (#1100)")).not.toBeVisible();
    });

    it("combines with the position chips", async () => {
      const user = userEvent.setup();
      await renderGrid(user);
      await openFilters(user);

      await user.click(kindChip("Pedras gráficas"));
      await user.click(
        within(screen.getByRole("group", { name: "Posição" })).getByRole("button", { name: "Topo" }),
      );
      expect(tile("Pedra Gráfica: Brilho (Topo) (#1100)")).toBeVisible();
      expect(tile("Pedra Gráfica: Névoa (Meio) (#1200)")).not.toBeVisible();
    });

    it("enchants the position instead of taking the costume off it", async () => {
      const user = userEvent.setup();
      await renderGrid(user);

      await user.click(tile("Chapéu A (#100)"));
      await user.click(tile("Pedra Gráfica: Brilho (Topo) (#1100)"));

      // Both are on: the hat in the Topo slot, the stone inside it.
      expect(tile("Chapéu A (#100)")).toHaveClass("is-equipped");
      expect(tile("Pedra Gráfica: Brilho (Topo) (#1100)")).toHaveClass("is-equipped");
    });

    it("swaps the stone in a position and toggles the same one off", async () => {
      const user = userEvent.setup();
      await renderGrid(user);

      await user.click(tile("Pedra Gráfica: Brilho (Topo) (#1100)"));
      expect(tile("Pedra Gráfica: Brilho (Topo) (#1100)")).toHaveClass("is-equipped");

      await user.click(tile("Pedra Gráfica: Brilho (Topo) (#1100)"));
      expect(tile("Pedra Gráfica: Brilho (Topo) (#1100)")).not.toHaveClass("is-equipped");
    });
  });
});
