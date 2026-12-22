// The save-slot switcher: a segmented row of numbered buttons (1..count),
// followed by the three controls that act on the row — add a character, drop
// the last one, empty the active one. The active slot is highlighted; clicking
// another switches to it. The numbers scroll sideways once they outgrow the
// panel; see .slot-bar in styles.css for why the controls sit outside that
// scroller.
//
// Alt + number does the same from the keyboard, but only for the first
// SLOT_COUNT slots: an added slot has no shortcut (there are only nine digits,
// and the row has no ceiling), so the binding stays pinned to the six that were
// always there. The listener is mounted once and reads the latest handler
// through a ref so it never re-subscribes on every build edit. We use e.code
// (Digit1..Digit9) so the binding holds across keyboard layouts, and
// preventDefault stops the browser's own Alt+digit behaviour (access keys) when
// the combo is one of ours.

import { useEffect, useLayoutEffect, useRef } from "react";
import { SLOT_COUNT } from "../core/slots";
import { t } from "../i18n";
import { ClearX, Minus, Plus } from "./icons";

export function SlotBar({
  active,
  count,
  onSelect,
  onAdd,
  onRemove,
  canRemove,
  onClear,
  canClear,
}: {
  /** null while displaying an unsaved character from a shared link. */
  active: number | null;
  count: number;
  onSelect: (index: number) => void;
  /** Append a slot and switch to it. */
  onAdd: () => void;
  /** Drop the last slot. Only ever offered past the built-in ones. */
  onRemove: () => void;
  /** False when the last slot still holds a character — emptying it first is
   *  what keeps "remove" from being a way to lose one. */
  canRemove: boolean;
  /** Reset the active slot to a brand-new character. */
  onClear: () => void;
  /** False when the slot already holds the default build — nothing to clear. */
  canClear: boolean;
}) {
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const stripRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const m = /^Digit([1-9])$/.exec(e.code);
      if (!m) return;
      const n = Number(m[1]);
      if (n < 1 || n > SLOT_COUNT) return;
      e.preventDefault();
      onSelectRef.current(n - 1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Bring the active number into view: on the click that adds a slot, and on a
  // reload whose saved character sits past the fold. Scrolled by hand rather
  // than with scrollIntoView, which would also scroll the panel this row lives
  // in — this touches one axis of one element.
  useLayoutEffect(() => {
    const strip = stripRef.current;
    const el = activeRef.current;
    if (!strip || !el) return;
    const right = el.offsetLeft + el.offsetWidth;
    if (el.offsetLeft < strip.scrollLeft) strip.scrollLeft = el.offsetLeft;
    else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth;
  }, [active, count]);

  return (
    <div className="slot-bar" role="group" aria-label={t.slotBarLabel}>
      <div className="slot-bar-strip" ref={stripRef}>
        {Array.from({ length: count }, (_, i) => {
          const selected = i === active;
          // Only the built-in slots get the "(Alt+n)" half of the label: naming
          // a shortcut an added slot does not have would be a lie on the
          // tooltip.
          const label = i < SLOT_COUNT ? t.slotSwitchTip(i + 1) : t.characterNumber(i + 1);
          return (
            <button
              key={i}
              ref={selected ? activeRef : undefined}
              type="button"
              className={selected ? "slot-pick is-selected" : "slot-pick"}
              aria-pressed={selected}
              data-tip={label}
              aria-label={label}
              onClick={() => onSelect(i)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="slot-add"
        data-tip={t.slotAddTip}
        aria-label={t.slotAddTip}
        onClick={onAdd}
      >
        <Plus />
      </button>
      {count > SLOT_COUNT && (
        <button
          type="button"
          className="slot-drop"
          data-tip={canRemove ? t.slotRemoveTip : t.slotRemoveBlockedTip}
          aria-label={canRemove ? t.slotRemoveTip : t.slotRemoveBlockedTip}
          disabled={!canRemove}
          onClick={onRemove}
        >
          <Minus />
        </button>
      )}
      <button
        type="button"
        className="slot-wipe"
        data-tip={t.slotWipeTip}
        aria-label={t.slotWipeTip}
        disabled={!canClear}
        onClick={onClear}
      >
        <ClearX />
      </button>
    </div>
  );
}
