// The catalogue as rows instead of tiles: full name, id and slot, with a link to
// search the item on the official market.
//
// Unlike the grid, only the rows near the viewport exist. A tile is two nodes, so
// keeping all 1500 mounted (the grid's trick for not refetching lazy icons while
// filtering) costs little; a row is thirteen, and mounting the lot froze the tab
// for ~450ms on every switch to build 19,700 nodes to show five. Two spacer divs
// stand in for the rows above and below, sized from a uniform row pitch, so the
// scrollbar still measures the whole list.
//
// The filtered array arrives ready-made from Catalog, which also owns the
// keyboard cursor; all this view adds is scrolling that cursor back into range,
// which it has to do arithmetically because the target row may not be mounted.

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { canPreview, originsOf, realItemId, serversOf, type Costume, type Stone } from "../core/db";
import { divinePrideUrl, marketUrl } from "../core/links";
import { useServer } from "../core/server";
import { originsTip, serverBadges, t } from "../i18n";
import { CostumeIcon } from "./CostumeIcon";
import { Cart } from "./icons";

/** Rows kept mounted beyond each edge of the viewport, so scrolling has slack. */
const OVERSCAN = 4;

/** Starting guess for the row pitch; replaced by a measurement once rows exist. */
const ROW_PITCH = 64;

type Props = {
  /** The filtered items in display order — the window indexes this. */
  items: (Costume | Stone)[];
  /** Id of the row the arrow keys move from, or null before anything is picked. */
  cursorId: number | null;
  /** Whether an item is on the character. Costumes and graphic stones sit in
   *  different layers of the build, so the answer comes from the catalogue
   *  rather than being re-derived per row here. */
  isOn: (item: Costume | Stone) => boolean;
  onPick: (item: Costume | Stone, el: HTMLElement) => void;
  /** Bumps when a slot card opened the catalogue: scroll back to the top. */
  pickSignal: number;
};

export function CatalogList({ items, cursorId, isOn, onPick, pickSignal }: Props) {
  const listRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  // The window's own coordinates, not the scroller's: `scrollTop` changes every
  // frame of a scroll, while the first mounted row changes once per row of it.
  // Storing the derived index lets React bail out on the frames in between.
  const [first, setFirst] = useState(0);
  const [count, setCount] = useState(OVERSCAN * 2);
  const [pitch, setPitch] = useState(ROW_PITCH);
  // Read, not picked, here: the server picker lives in the wishlist.
  const [gameServer] = useServer();

  const total = items.length;
  const start = Math.min(first, Math.max(0, total - count));
  const end = Math.min(total, start + count);

  const sync = () => {
    const el = listRef.current;
    if (!el) return;
    // Both setters no-op when the value is unchanged, so a scroll that stays
    // within a row — or a resize that doesn't change the row count — costs one
    // measurement and no render.
    setFirst(Math.max(0, Math.floor(el.scrollTop / pitch) - OVERSCAN));
    setCount(Math.ceil(el.clientHeight / pitch) + OVERSCAN * 2);
  };

  // One update per frame: a scroll event per pixel would measure far more often
  // than the screen can show the result.
  const onScroll = () => {
    if (frameRef.current) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = 0;
      sync();
    });
  };

  useEffect(() => {
    sync();
    const el = listRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
    // `pitch` is read by `sync`, which the observer re-runs on its own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pitch]);

  // A narrower filter shrinks the content and the browser clamps `scrollTop`
  // under us; without this the window would keep pointing at rows that moved.
  useEffect(sync, [total]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [pickSignal]);

  // Keep the keyboard cursor in view. Computed from the pitch rather than by
  // scrolling to the element, because the row the cursor just moved to is very
  // often one of the ones this view hasn't mounted. Only moves the scroller when
  // the row is actually outside it, so walking down the middle doesn't jump.
  useEffect(() => {
    const el = listRef.current;
    if (!el || cursorId === null) return;
    const index = items.findIndex((item) => item.id === cursorId);
    if (index < 0) return;
    const top = index * pitch;
    if (top < el.scrollTop) el.scrollTop = top;
    else if (top + pitch > el.scrollTop + el.clientHeight) {
      el.scrollTop = top + pitch - el.clientHeight;
    } else return;
    // Move the window to match instead of waiting for the scroll event our own
    // assignment will raise: the row being navigated to is often one that isn't
    // mounted, and it should exist by the time the cursor lands on it.
    sync();
    // `items`/`pitch` are read, not watched: a filter change repositions through
    // the effect above, and re-running here on every re-render would fight the
    // user's own scrolling.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cursorId]);

  // Rows are uniform, so the distance between two of them places every spacer.
  // Measured rather than assumed because the height comes from the font and the
  // gap from CSS — reading it here is what keeps the two from having to agree by
  // hand. Runs only while the guess is unproven, and again on a resize.
  useLayoutEffect(() => {
    const rows = listRef.current?.querySelectorAll<HTMLElement>(".catalog-row");
    if (!rows || rows.length < 2) return;
    const measured = rows[1]!.offsetTop - rows[0]!.offsetTop;
    if (measured > 0 && measured !== pitch) setPitch(measured);
  }, [pitch, count]);

  /**
   * A tooltip with the full name, but only for the names that don't fit.
   *
   * Whether a name is cut depends on the panel's width, so it can't be decided
   * while rendering — it's measured here, on the way in. The attribute goes on
   * the pick button because that's what the pointer is actually over (the text
   * lets clicks through), and it's set on `pointerover`, which reaches this
   * handler before the delegated tooltip reads it.
   */
  const nameTip = (e: PointerEvent<HTMLDivElement>) => {
    const row = e.currentTarget;
    const name = row.querySelector<HTMLElement>(".catalog-row-name");
    const pick = row.querySelector<HTMLElement>(".catalog-row-pick");
    if (!name || !pick) return;
    if (name.scrollWidth > name.clientWidth) pick.dataset.tip = name.textContent ?? "";
    else delete pick.dataset.tip;
  };

  return (
    // The card sits outside the scroller so it can clip the scrollbar to its
    // rounded corners — same wrapper the grid view uses (see .catalog-scroll).
    <div className="catalog-scroll">
      <div className="catalog-list" role="list" ref={listRef} onScroll={onScroll}>
        {/* The rows that aren't mounted, as height. Keeps the scrollbar honest
            and every row at the offset it would have had. `flexShrink: 0` is
            load-bearing: an empty flex item with no content shrinks to nothing,
            which collapsed the whole scroll extent. */}
        <div style={{ height: start * pitch, flexShrink: 0 }} aria-hidden="true" />
        {items.slice(start, end).map((item) => {
          const equipped = isOn(item);
          // Same badge the grid puts on a tile. The row has more space than a
          // tile and still needs it more: a row shows a name and an id, and
          // for a foreign costume both of those are unfamiliar on purpose.
          // Unlike a tile, a row has room for all of them — and 70% of these
          // costumes are on more than one server.
          // serversOf, not originsOf: the origin that means "the art is in
          // this client and no item ever gave it out" is not a server to name.
          // `names` falls back to a generic badge for the rows that name none,
          // so its emptiness still answers "is this row obtainable here".
          const servers = serversOf(item);
          const names = serverBadges(servers, originsOf(item).length > 0);
          // The id to show and to link, or null when the row has none: see
          // realItemId. Never item.id for a foreign row — that one is ours.
          const realId = realItemId(item);
          return (
            <div
              key={item.id}
              className={equipped ? "catalog-row is-equipped" : "catalog-row"}
              role="listitem"
              // The arrow keys' current row — marked, not highlighted; see the
              // matching tile in Catalog.
              aria-current={item.id === cursorId ? true : undefined}
              onPointerOver={nameTip}
            >
              {/* Empty and stretched over the whole row, so any part of the tile
                equips — the icon, the name, the gap around the cart.
                It can't wrap the content instead: a button may not contain the
                links. The content sits above it but lets clicks through, and
                only the two links take their own. */}
              <button
                type="button"
                className="catalog-row-pick"
                aria-pressed={equipped}
                aria-label={
                  names.length
                    ? `${item.name}${realId ? ` (#${realId})` : ""} — ${originsTip(servers)}`
                    : `${item.name} (#${item.id})`
                }
                onClick={(e) => onPick(item, e.currentTarget)}
              />
              <CostumeIcon item={item} className="catalog-row-icon" />
              <span className="catalog-row-text">
                <span className="catalog-row-name">{item.name}</span>
                <span className="catalog-row-meta">
                  {/* The real item id, the one a player can paste anywhere
                      else — never the id this app invented for a foreign row,
                      which is not that costume's number in any client and
                      looked like one here. 27 foreign rows have no real id at
                      all, and those print none: an invented number is worse
                      than a missing one, since only the invented one gets
                      believed. */}
                  {realId !== null && (
                    <a
                      className="catalog-row-id"
                      href={divinePrideUrl(realId, item.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-tip={t.divineLink}
                    >
                      {`#${realId}`}
                    </a>
                  )}
                  {/* A stone's client name already ends in "(Topo)", so
                      repeating the position would say it twice — what the row
                      still has to say is that it is a stone at all. The
                      separator belongs to the id before it, so a row without
                      one starts at the position rather than at a stray dot. */}
                  {(realId !== null ? " · " : "") +
                    ("stone" in item
                      ? `${t.stoneLabel}${stoneNote(item)}`
                      : item.slots.map((s) => t.slotNames[s]).join(" + "))}
                  {/* A costume nothing can draw says so here, where a stone in
                      the same position says it through stoneNote. The row is in
                      the list at all so that searching the name finds the item
                      and learns what it is — which only works if the row is
                      honest about there being nothing to look at. */}
                  {!("stone" in item) && !canPreview(item) && (
                    <>
                      {" · "}
                      <span
                        className="catalog-row-note"
                        data-tip={t.costumeNoPreview}
                        aria-label={t.costumeNoPreview}
                      >
                        {t.costumeNoPreviewShort}
                      </span>
                    </>
                  )}
                  {names.map((name) => (
                    <span key={name} className="catalog-origin" data-tip={originsTip(servers)}>
                      {name}
                    </span>
                  ))}
                </span>
              </span>
              {/* Nothing to search for: the market is LATAM's, and this
                  costume is in the catalogue precisely because LATAM has no
                  item for it. */}
              {!names.length && (
                <a
                  className="catalog-row-market"
                  href={marketUrl(item, gameServer)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-tip={t.marketSearch}
                  aria-label={`${t.marketSearch}: ${item.name}`}
                >
                  <Cart />
                </a>
              )}
            </div>
          );
        })}
        <div
          style={{ height: Math.max(0, total - end) * pitch, flexShrink: 0 }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

/** The trailing note on a stone's row: what kind it is when that changes how it
 *  shows up, and whether there is anything to show at all. */
function stoneNote(stone: Stone): string {
  const parts = [];
  if (stone.footprint) parts.push(t.stoneFootprintShort);
  if (!canPreview(stone)) parts.push(t.stoneNoEffectShort);
  return parts.length ? ` · ${parts.join(" · ")}` : "";
}
