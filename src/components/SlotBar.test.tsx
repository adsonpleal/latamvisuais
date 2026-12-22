import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SlotBar } from "./SlotBar";

// Defaults for the props each test doesn't care about, so a new prop doesn't
// have to be spelled out in every render.
const props = {
  active: 0,
  count: 6,
  onSelect: () => {},
  onAdd: () => {},
  onRemove: () => {},
  canRemove: false,
  onClear: () => {},
  canClear: true,
};

describe("SlotBar", () => {
  it("renders count buttons and marks the active one pressed", () => {
    render(<SlotBar {...props} active={2} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(8); // 6 slots + add + clear ("drop" needs an added slot)
    expect(buttons[2]).toHaveAttribute("aria-pressed", "true");
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
  });

  it("calls onSelect with the zero-based index on click", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<SlotBar {...props} onSelect={onSelect} />);
    await user.click(screen.getByRole("button", { name: /Personagem 3/ }));
    expect(onSelect).toHaveBeenCalledWith(2);
  });

  it("switches with Alt + number", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<SlotBar {...props} onSelect={onSelect} />);
    await user.keyboard("{Alt>}4{/Alt}");
    expect(onSelect).toHaveBeenCalledWith(3);
  });

  it("ignores Alt + number beyond the slot count", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<SlotBar {...props} onSelect={onSelect} />);
    await user.keyboard("{Alt>}9{/Alt}");
    expect(onSelect).not.toHaveBeenCalled();
  });

  // The shortcuts belong to the six built-in slots and stay there: an added
  // slot is reachable by click only, so Alt+7 has to stay dead even once a
  // seventh slot exists.
  it("leaves Alt + number dead past the built-in slots", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();
    render(<SlotBar {...props} count={9} onSelect={onSelect} />);
    await user.keyboard("{Alt>}7{/Alt}");
    expect(onSelect).not.toHaveBeenCalled();
    await user.keyboard("{Alt>}6{/Alt}");
    expect(onSelect).toHaveBeenCalledWith(5);
  });

  it("names the Alt shortcut only on the slots that have one", () => {
    render(<SlotBar {...props} count={7} />);
    expect(screen.getByRole("button", { name: "Personagem 6 (Alt+6)" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Personagem 7" })).toBeTruthy();
  });

  it("adds a slot", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<SlotBar {...props} onAdd={onAdd} />);
    await user.click(screen.getByRole("button", { name: /Adicionar outro personagem/ }));
    expect(onAdd).toHaveBeenCalled();
  });

  it("offers no remove button while only the built-in slots are there", () => {
    render(<SlotBar {...props} />);
    expect(screen.queryByRole("button", { name: /Remover o último personagem/ })).toBeNull();
  });

  it("removes the last added slot", async () => {
    const onRemove = vi.fn();
    const user = userEvent.setup();
    render(<SlotBar {...props} count={7} canRemove onRemove={onRemove} />);
    await user.click(screen.getByRole("button", { name: /Remover o último personagem/ }));
    expect(onRemove).toHaveBeenCalled();
  });

  it("blocks removing a slot that still holds a character", () => {
    render(<SlotBar {...props} count={7} />);
    expect(screen.getByRole("button", { name: /Limpe o último personagem/ })).toBeDisabled();
  });

  it("clears the active slot", async () => {
    const onClear = vi.fn();
    const user = userEvent.setup();
    render(<SlotBar {...props} onClear={onClear} />);
    await user.click(screen.getByRole("button", { name: /Limpar este personagem/ }));
    expect(onClear).toHaveBeenCalled();
  });

  it("disables clearing an already empty slot", () => {
    render(<SlotBar {...props} canClear={false} />);
    expect(screen.getByRole("button", { name: /Limpar este personagem/ })).toBeDisabled();
  });
});
