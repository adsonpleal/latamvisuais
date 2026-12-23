// App root: loads the static DBs, owns the single build State via a reducer,
// keeps the share URL in sync, and lays out the three panels. This is the
// React equivalent of the old main.ts `start()` — same DOM structure and class
// names, so styles.css applies unchanged.

import { lazy, Suspense, useCallback, useEffect, useMemo, useReducer, useState } from "react";
import type { Db, Slot } from "./core/db";
import { APP_VERSION } from "./changelog";
import { clampState } from "./core/clamp";
import { createAppReducer } from "./core/reducer";
import { buildOf, initialState } from "./core/state";
import { buildSignature, isDefaultBuild, loadSlots, saveSlots, SLOT_COUNT } from "./core/slots";
import { readUrlState, syncUrl } from "./core/url";
import { t } from "./i18n";
import { useLoadDb } from "./hooks/useLoadDb";
import { useTooltip } from "./hooks/useTooltip";
import { AppStateProvider } from "./state/AppStateContext";
import { AppearancePanel } from "./components/AppearancePanel";
import { Catalog } from "./components/Catalog";
import { Changelog } from "./components/Changelog";
import { ClassSelect } from "./components/ClassSelect";
import { InfoTip } from "./components/InfoTip";
import { Preview } from "./components/Preview";
import { Select } from "./components/Select";
import { SlotBar } from "./components/SlotBar";
import { Slots, type PickKind } from "./components/Slots";
import type { KindFilter } from "./components/CatalogFilters";
import { ThemeSelect } from "./components/ThemeSelect";
import { Wishlist } from "./components/Wishlist";

// The map simulation pulls in three.js + the tra_fild assets, so it's split into
// its own chunk and only loaded when the player opens it.
const MapSim = lazy(() => import("./sim/Simulator"));

export default function App() {
  useTooltip();
  const db = useLoadDb();

  // Opening the play page directly: show the map loader straight away (matching
  // the sim's own loading overlay) instead of flashing the generic data loader,
  // so there's a single continuous "Carregando o mapa…" screen.
  if (db.status === "loading") {
    if (location.hash.startsWith("#play")) return <div className="sim-overlay sim-status">{t.simLoading}</div>;
    return <div className="boot-message">{t.loading}</div>;
  }
  if (db.status === "error") return <div className="boot-message">{t.loadError}</div>;
  return <Simulator db={db.db} />;
}

function Simulator({ db }: { db: Db }) {
  const reducer = useMemo(() => createAppReducer(db), [db]);

  const defaultSig = useMemo(() => buildSignature(buildOf(initialState(db))), [db]);
  // A link can display a different character without replacing a saved one.
  // Matching links (including refreshes) stay attached to their saved slot;
  // otherwise active=null marks an unsaved preview until explicitly saved.
  const initialSlots = useMemo(() => {
    const slots = loadSlots(db);
    const defaults = initialState(db);
    const savedState = clampState(db, { ...defaults, ...(slots.builds[slots.active] ?? {}) });
    const urlState = readUrlState(db);
    // Missing fields in an older link mean defaults, not the saved character's
    // costumes, stones or pet.
    const state = urlState ? clampState(db, { ...defaults, ...urlState }) : savedState;
    const signature = buildSignature(buildOf(state));
    let active: number | null = slots.active;
    if (urlState && signature !== buildSignature(buildOf(savedState))) {
      const match = slots.builds.findIndex((build) => build && buildSignature(build) === signature);
      active = match === -1 ? null : match;
    }
    const empty = slots.builds.findIndex((build) => isDefaultBuild(build, defaultSig));
    return { ...slots, active, state, saveTarget: empty === -1 ? slots.active : empty };
  }, [db, defaultSig]);
  const [builds, setBuilds] = useState(initialSlots.builds);
  const [active, setActive] = useState(initialSlots.active);
  const [saveTarget, setSaveTarget] = useState(initialSlots.saveTarget);
  const [state, dispatch] = useReducer(reducer, initialSlots.state);

  // Auto-save: write the current build back to the active slot whenever the
  // costume changes (keyed on the build signature, so a pure pose/rotation
  // change doesn't rewrite storage) or the active slot switches.
  const buildSig = buildSignature(buildOf(state));
  useEffect(() => {
    if (active === null) return;
    setBuilds((prev) => {
      const next = [...prev];
      next[active] = buildOf(state);
      saveSlots({ builds: next, active });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildSig, active]);

  // Switch slots: load the target build (defaults for an untouched slot),
  // keeping the current pose/rotation. The auto-save effect then re-anchors
  // persistence onto the new active slot.
  const selectSlot = useCallback(
    (index: number) => {
      if (index === active) return;
      const build = builds[index] ?? buildOf(initialState(db));
      setActive(index);
      dispatch({ type: "loadBuild", build });
    },
    [active, builds, db],
  );

  // Empty the active slot: load the default build over it, which the auto-save
  // effect then writes back. Everything picked goes — class, gender, hair,
  // colours, costumes, mount and pet — leaving a fresh character; the pose and
  // rotation are the view, not the build, so they stay.
  const clearSlot = useCallback(() => {
    dispatch({ type: "loadBuild", build: buildOf(initialState(db)) });
  }, [db]);
  const replacing = !isDefaultBuild(builds[saveTarget], defaultSig);

  // Append a slot and switch to it — the row has no ceiling, and the stored
  // array's own length is what brings the added ones back on the next visit.
  // Coming from a saved character the new slot starts fresh; coming from a
  // link's unsaved preview it adopts what is on screen, which is the one build
  // "+" would otherwise drop on the floor (and exactly what the save panel it
  // replaces was offering).
  const addSlot = useCallback(() => {
    const index = builds.length;
    setBuilds((prev) => [...prev, null]);
    if (active !== null) clearSlot();
    setActive(index);
  }, [active, builds.length, clearSlot]);

  // Drop the last slot, undoing a "+". Only past the built-in six, and only
  // while that slot is empty, so removing one can't take a saved character with
  // it; and only from the end, so every other number stays where the player
  // left it. The guard repeats the condition the button is enabled by, because
  // that invariant belongs with the data rather than only in a DOM attribute.
  const canRemoveSlot =
    builds.length > SLOT_COUNT && isDefaultBuild(builds[builds.length - 1], defaultSig);
  const removeSlot = useCallback(() => {
    if (!canRemoveSlot) return;
    const last = builds.length - 1;
    if (active === last) selectSlot(last - 1);
    setBuilds((prev) => prev.slice(0, -1));
    setSaveTarget((prev) => Math.min(prev, last - 1));
  }, [active, builds.length, canRemoveSlot, selectSlot]);

  // Reflect the current build in the address bar — runs once on mount (the old
  // "re-sync immediately") and after every change.
  useEffect(() => {
    syncUrl(state, db);
  }, [state, db]);

  // Catalog filter shared between the slots (clicking an empty slot filters the
  // catalogue to it) and the catalogue chips. `pickSignal` bumps only on a slot
  // click so the catalogue can scroll back to the top then, not on chip changes.
  const [slotFilter, setSlotFilter] = useState<Slot | null>(null);
  // Which of the two item kinds the catalogue is showing. Lifted here for the
  // same reason the slot is: an empty row on a slot card jumps straight to the
  // matching list — the costume line to that position's costumes, the stone line
  // to its graphic stones.
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [pickSignal, setPickSignal] = useState(0);
  const pickSlot = (slot: Slot, kind: PickKind) => {
    setSlotFilter(slot);
    setKindFilter(kind === "stone" ? "stone" : "costume");
    setPickSignal((n) => n + 1);
  };

  const [changelogOpen, setChangelogOpen] = useState(false);

  // The map simulation is a full-screen overlay toggled by the "#play" hash (with
  // an optional "/<map>" suffix the sim itself manages), so it survives a refresh
  // and is shareable without disturbing the ?b= build URL (syncUrl only touches the
  // query string).
  const [playing, setPlaying] = useState(() => location.hash.startsWith("#play"));
  useEffect(() => {
    const onHash = () => setPlaying(location.hash.startsWith("#play"));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const openPlay = () => {
    history.replaceState(null, "", "#play");
    setPlaying(true);
  };
  const closePlay = () => {
    history.replaceState(null, "", location.pathname + location.search);
    setPlaying(false);
  };

  return (
    <AppStateProvider value={{ db, state, dispatch }}>
      <header className="topbar">
        <div className="topbar-heading">
          <h1>{t.appTitle}</h1>
          <span className="topbar-sub">{t.appSubtitle}</span>
        </div>
        <div className="topbar-actions">
          <a
            className="topbar-action"
            href="https://issues.latam-tools.com.br/novo?projeto=visuais"
            target="_blank"
            rel="noopener noreferrer"
            title={t.feedbackTitle}
          >
            {t.feedbackLink}
          </a>
          <a
            className="topbar-action"
            href="https://issues.latam-tools.com.br/?projeto=visuais"
            target="_blank"
            rel="noopener noreferrer"
            title={t.trackingTitle}
          >
            {t.trackingLink}
          </a>
          <a
            className="topbar-action"
            href="https://discord.gg/JCXTqqWq9Q"
            target="_blank"
            rel="noopener noreferrer"
            title={t.discordTitle}
          >
            {t.discordLink}
          </a>
          <a className="topbar-action" href="https://latam-tools.com.br/privacidade" target="_blank" rel="noopener noreferrer">
            {t.privacyLink}
          </a>
          <ThemeSelect />
        </div>
      </header>

      <main className="layout">
        <section className="panel panel-appearance">
          <div className="panel-title-row">
            <h2 className="panel-title">{t.appearanceTitle}</h2>
            <InfoTip label={t.saveInfoLabel} text={t.saveInfoText} />
          </div>
          <SlotBar
            active={active}
            count={builds.length}
            onSelect={selectSlot}
            onAdd={addSlot}
            onRemove={removeSlot}
            canRemove={canRemoveSlot}
            onClear={clearSlot}
            canClear={buildSig !== defaultSig}
          />
          {active === null && (
            <div className="shared-build" role="region" aria-label={t.sharedBuildTitle}>
              <p>
                <strong>{t.sharedBuildTitle}</strong><br />
                {t.sharedBuildNotice}
              </p>
              <div className="shared-build-actions">
                <Select
                  label={t.sharedBuildTarget}
                  value={saveTarget}
                  onChange={setSaveTarget}
                  options={Array.from({ length: builds.length }, (_, i) => ({
                    value: i,
                    label: t.characterNumber(i + 1),
                  }))}
                />
                <button type="button" onClick={() => setActive(saveTarget)}>
                  {replacing ? t.sharedBuildReplace : t.sharedBuildSave}
                </button>
              </div>
            </div>
          )}
          <div className="control-block">
            <div className="control-label">{t.classLabel}</div>
            <ClassSelect />
          </div>
          <AppearancePanel />
        </section>

        <section className="panel panel-preview">
          <Preview onPlay={openPlay} />
        </section>

        <section className="panel panel-catalog">
          <div className="panel-header">
            <h2 className="panel-title">{t.slotsTitle}</h2>
            <Wishlist />
          </div>
          <Slots onPick={pickSlot} />
          {/* A sub-section label (title case), not an uppercase panel header —
              "Visuais equipados" already heads this card. */}
          <div className="control-label">{t.catalogTitle}</div>
          <Catalog
            slotFilter={slotFilter}
            onSlotFilterChange={setSlotFilter}
            kindFilter={kindFilter}
            onKindFilterChange={setKindFilter}
            pickSignal={pickSignal}
            keyboardEnabled={!playing}
          />
        </section>
      </main>

      {/* Two lines of small print — the links, then the copyright. A deliberate
          break reads better than letting one long line wrap wherever it lands;
          see .footer in styles.css for why the whole thing is kept this tight.
          The iRO-simulator inspiration, the ragassets credit and the MIT licence
          live in the README and the LICENSE file — the footer keeps only what
          someone actually navigates to. */}
      <footer className="footer">
        <div className="footer-line">
          <button type="button" className="footer-link" onClick={() => setChangelogOpen(true)}>
            {t.footerChangelog}
          </button>
          <Sep />v{APP_VERSION}
          <Sep />
          <FooterLink href="https://latam-tools.com.br/">{t.footerTools}</FooterLink>
          <Sep />
          <FooterLink href="https://github.com/adsonpleal/latamvisuais">{t.footerSource}</FooterLink>
        </div>
        <div className="footer-line">{t.footerCopyright}</div>
      </footer>

      {changelogOpen && <Changelog onClose={() => setChangelogOpen(false)} />}

      {playing && (
        <Suspense fallback={<div className="sim-overlay sim-status">{t.simLoading}</div>}>
          <MapSim onClose={closePlay} />
        </Suspense>
      )}
    </AppStateProvider>
  );
}

function Sep() {
  return <span className="footer-sep">·</span>;
}

function FooterLink({ href, children }: { href: string; children: string }) {
  return (
    <a className="footer-link" href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}
