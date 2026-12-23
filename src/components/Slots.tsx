// The four costume slots (Topo / Meio / Baixo / Capa). A multi-slot costume
// shows up in every slot it covers; removing it clears all of them. An empty
// slot doubles as a shortcut: clicking it filters the catalogue to that slot.
//
// Each card carries a second line for its "Pedra Gráfica" — the graphic-effect
// enchant that goes INSIDE the costume rather than replacing it (browiki
// "Encantamento de Visual"). It is a line of its own because that is what it is
// in the game: the costume stays put and the stone rides along with it.

import {
  canPreview,
  originsOf,
  realItemId,
  serversOf,
  SLOTS,
  type Costume,
  type Slot,
  type Stone,
} from "../core/db";
import { originsTip, t } from "../i18n";
import { useAppState, useDispatch } from "../state/AppStateContext";
import { CostumeIcon } from "./CostumeIcon";
import { ClearX } from "./icons";

/** What an empty row on a card asks the catalogue for. */
export type PickKind = "costume" | "stone";

export function Slots({ onPick }: { onPick: (slot: Slot, kind: PickKind) => void }) {
  const state = useAppState();
  const dispatch = useDispatch();

  return (
    <div className="slots">
      {SLOTS.map((slot) => {
        const item = state.equipped[slot];
        const stone = state.enchants[slot];
        return (
          <div key={slot} className={item ? "slot-card is-filled" : "slot-card"}>
            <div className="slot-title">{t.slotNames[slot]}</div>
            <div
              className="slot-body"
              data-tip={item ? undefined : t.slotFilterHint(t.slotNames[slot])}
              onClick={() => {
                if (!item) onPick(slot, "costume");
              }}
            >
              <SlotIcon key={item?.id ?? "empty"} item={item} className="slot-icon" />
              <div className="slot-name" data-tip={item ? wornTip(item) : undefined}>
                {item ? item.name : t.slotEmpty}
              </div>
              <button
                type="button"
                className="slot-clear"
                data-tip={t.slotClear}
                aria-label={t.slotClear}
                hidden={!item}
                onClick={() => dispatch({ type: "unequipSlot", slot })}
              >
                <ClearX />
              </button>
            </div>

            {/* On a line of its own, not beside the name: the card is ~180px
                wide and a costume name already needs more than that, so putting
                the note in the same row cut the name down to three letters. */}
            {item && <PreviewNote item={item} />}

            {/* The stone line. Always present so the four cards stay the same
                height, and so an empty one is the way in to the stone list. */}
            <div
              className={stone ? "slot-stone is-filled" : "slot-stone"}
              // A stone with no costume under it can't exist in game, so say so
              // rather than quietly showing an impossible build.
              data-tip={
                stone
                  ? item
                    ? `${stone.name} (${stone.id})`
                    : t.stoneNeedsCostume
                  : t.stoneFilterHint(t.slotNames[slot])
              }
              onClick={() => {
                if (!stone) onPick(slot, "stone");
              }}
            >
              <SlotIcon key={stone?.id ?? "empty"} item={stone} className="slot-stone-icon" />
              <div className="slot-stone-name">{stone ? stone.name : t.stoneEmpty}</div>
              {stone && <PreviewNote item={stone} />}
              {stone && !item && <span className="slot-stone-warn" aria-hidden="true">!</span>}
              <button
                type="button"
                className="slot-clear"
                data-tip={t.stoneClear}
                aria-label={t.stoneClear}
                hidden={!stone}
                onClick={() => dispatch({ type: "unenchantSlot", slot })}
              >
                <ClearX />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * What is worn, and — when it is from another server — which ones.
 *
 * The grid tile carries a visible badge; this card deliberately does not. Four
 * cards sit side by side on one row, so the name line has room for a name and
 * little else: a costume six servers have put three chips and an ellipsis in
 * front of it, which read as the item rather than as a note about it. The names
 * move into the tooltip this line already had.
 */
function wornTip(item: Costume | Stone): string {
  // The real id, or the name alone for the 27 foreign rows that have none:
  // see realItemId. Never this app's own number for a foreign costume.
  const realId = realItemId(item);
  const head = realId === null ? item.name : `${item.name} (${realId})`;
  // Keyed on origins, said with serversOf: a row whose art is in this client
  // and whose item never shipped is in this catalogue and names no server, and
  // it still has to say it cannot be had — the sentence handles an empty list.
  if (!originsOf(item).length) return head;
  return `${head} — ${originsTip(serversOf(item))}`;
}

/**
 * One word for whatever is in a slot whose behaviour a reader cannot simply look
 * at, with the full reason on hover. Nothing at all for an ordinary costume or
 * effect, which is drawn on the preview beside this card — the note exists for
 * the cases where a blank preview is the correct result and looks like a bug.
 *
 * "pegada" — drawn on the ground per footstep, so it appears in the map view
 * and never on the preview. "sem prévia" — nothing can draw it, and the reason
 * differs by what is asking: a footprint whose artwork has not been extracted
 * yet is waiting on work, a stone may be an effect the client keeps in its own
 * code with no file to extract, and a costume is an item the game ships no
 * effect file for. Three sentences the tooltip has to keep apart, because the
 * first is a promise and the others are not.
 *
 * Both lines of the card render this, which is the point: a costume that cannot
 * be drawn and a stone that cannot be drawn leave the same blank preview, and
 * before this the costume line said nothing about it.
 */
function PreviewNote({ item }: { item: Costume | Stone }) {
  const stone = "stone" in item ? item : null;
  const drawable = canPreview(item);
  // A footprint is the one thing worth saying even when it draws, because it
  // draws somewhere the reader is not looking.
  if (drawable && !stone?.footprint) return null;
  const [label, reason] = !stone
    ? [t.costumeNoPreviewShort, t.costumeNoPreview]
    : drawable
      ? [t.stoneFootprintShort, t.stoneFootprint]
      : stone.footprint
        ? [t.stoneNoEffectShort, t.stoneFootprintPending]
        : [t.stoneNoEffectShort, t.stoneNoEffect];
  return (
    <span className="slot-note" data-tip={reason} aria-label={reason}>
      {label}
    </span>
  );
}

// Keyed by item id by the parent, so a new costume gets a fresh error state
// rather than inheriting a previous slot occupant's broken-icon flag.
//
// A costume from another official server has no item icon and never will — its
// id is this app's own, not one in anybody's item table — so this card was
// showing a name with an empty square beside it. CostumeIcon already knows the
// fallback the catalogue uses (the head-framed render), so the card borrows it
// rather than keeping a second, worse copy: the slot CSS hides the image only
// when that fails too.
function SlotIcon({ item, className }: { item?: Costume | Stone; className: string }) {
  if (!item) {
    return <img className={className} alt="" decoding="async" style={{ visibility: "hidden" }} />;
  }
  return <CostumeIcon item={item} className={className} />;
}
