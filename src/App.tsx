import { useEffect, useState, type ChangeEvent } from "react";
import {
  CARE_CHIP,
  COLORWAYS,
  TODAY,
  ageYears,
  comingUp,
  dateTimeSortKey,
  daysLeft,
  formatAmPm,
  formatDateTime,
  isoDate,
  money,
  monthExpenseBreakdown,
  monthlyBudget,
  nextPetColor,
  todayIso,
  yearlyBudgetByMonth,
  type CareKind,
  type Expense,
  type ExpenseKind,
  type Pet,
  type SitterLevel,
  type Supply,
  type SupplyKind,
} from "./model";
import { usePets } from "./store";
import { LANGUAGES, t, tl, type Lang } from "./i18n";
import { BackupSettingsCard } from "./BackupSettings";
import { compressImageFile } from "./photo";

const TABS = ["Today", "Calendar", "My Pets", "Supplies", "Budget", "Vet & Health", "Sitters", "Setup", "Settings"] as const;
type Tab = (typeof TABS)[number];

const KIND_COLORS: Record<string, string> = {
  food: "#5C6B3A",
  hygiene: "#C4A574",
  vet: "#8B4E3A",
  insurance: "#5F8A78",
  grooming: "#B5673D",
  other: "#8B6F4E",
};

function DemoBanner() {
  const { changesLeft, maxChanges, locked, etsyUrl, state } = usePets();
  const lang = state.language;
  const used = maxChanges - changesLeft;
  const label = locked
    ? `Live demo — ${used}/${maxChanges}. Editing is locked.`
    : `Live demo — ${used}/${maxChanges} clicks used.`;

  return (
    <div className="demo-banner">
      <div className="demo-banner-center">
        <p>{label}</p>
        <div className="demo-meter" aria-hidden="true">
          {Array.from({ length: maxChanges }, (_, i) => (
            <span key={i} className={i < used ? "used" : "free"} />
          ))}
        </div>
        <a
          className="demo-etsy"
          href={etsyUrl || undefined}
          target={etsyUrl ? "_blank" : undefined}
          rel={etsyUrl ? "noreferrer" : undefined}
          aria-disabled={!etsyUrl}
          onClick={(event) => {
            if (!etsyUrl) event.preventDefault();
          }}
          title={etsyUrl ? "Get the full app on Etsy" : "Etsy link coming soon"}
        >
          {t(lang, "getFullApp")}
        </a>
      </div>
    </div>
  );
}

export function App() {
  const { state, locked } = usePets();
  const lang = state.language;
  const [tab, setTab] = useState<Tab>("Today");
  const [open, setOpen] = useState(false);

  return (
    <div className={`${state.night ? "night shell" : "shell"} color-${state.colorway}`} dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <DemoBanner />
      <div className={`app${locked ? " demo-locked" : ""}`}>
        <nav className="side" aria-label="Pet planner">
          <div className="brand-wrap">
            <p className="brand">{t(lang, "brand")}</p>
            <div className="brand-acc" aria-hidden="true">
              <IconBone />
              <IconPaw />
              <IconBowl />
            </div>
          </div>
          <button
            className="track"
            type="button"
            onClick={() => {
              if (!locked) setOpen(true);
            }}
            disabled={locked}
          >
            {t(lang, "track")}
          </button>
          <button className={tab === "Setup" ? "current setup-nav" : "setup-nav"} type="button" onClick={() => setTab("Setup")}>
            {t(lang, "setup")}
          </button>
          {TABS.filter((item) => item !== "Setup").map((item) => (
            <button key={item} type="button" className={item === tab ? "current" : ""} onClick={() => setTab(item)}>
              {tabLabel(lang, item)}
            </button>
          ))}
        </nav>
        <main className="page">
          {locked && <p className="demo-lock-note">{t(lang, "demoLocked")}</p>}
          {tab === "Today" && <Today />}
          {tab === "Calendar" && <Calendar />}
          {tab === "My Pets" && <Pets onEditTab={() => setTab("My Pets")} />}
          {tab === "Supplies" && <Supplies />}
          {tab === "Budget" && <Budget />}
          {tab === "Vet & Health" && <Health />}
          {tab === "Sitters" && <Sitters />}
          {tab === "Setup" && <Setup />}
          {tab === "Settings" && <Settings />}
        </main>
        {open && !locked && <Track onClose={() => setOpen(false)} />}
      </div>
    </div>
  );
}

function tabLabel(lang: Lang, tab: Tab) {
  const map: Record<Tab, Parameters<typeof t>[1]> = {
    Today: "today",
    Calendar: "calendar",
    "My Pets": "pets",
    Supplies: "supplies",
    Budget: "budget",
    "Vet & Health": "health",
    Sitters: "sitters",
    Setup: "setup",
    Settings: "settings",
  };
  return t(lang, map[tab]);
}

function MoreMenu({ onEdit, onDelete }: { onEdit?: () => void; onDelete: () => void }) {
  const { state } = usePets();
  const lang = state.language;
  const [open, setOpen] = useState(false);
  return (
    <div className="more-wrap">
      <button className="more" type="button" aria-label="More" onClick={() => setOpen((v) => !v)}>
        <span /><span /><span />
      </button>
      {open && (
        <>
          <button className="menu-shade" type="button" aria-label="Close" onClick={() => setOpen(false)} />
          <div className="menu" role="menu">
            {onEdit && (
              <button type="button" onClick={() => { setOpen(false); onEdit(); }}>{t(lang, "edit")}</button>
            )}
            <button type="button" onClick={() => { setOpen(false); onDelete(); }}>{t(lang, "delete")}</button>
          </div>
        </>
      )}
    </div>
  );
}

function IconPaw() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <ellipse cx="7" cy="7" rx="2.2" ry="3" transform="rotate(-18 7 7)" />
      <ellipse cx="12" cy="5.5" rx="2.2" ry="3" transform="rotate(8 12 5.5)" />
      <ellipse cx="17" cy="7" rx="2.2" ry="3" transform="rotate(18 17 7)" />
      <ellipse cx="5.5" cy="12" rx="2" ry="2.8" transform="rotate(-35 5.5 12)" />
      <ellipse cx="12" cy="14.5" rx="4.2" ry="3.4" />
    </svg>
  );
}
function IconBone() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7.5 8.5a2.2 2.2 0 1 1-3.1-3.1 2.2 2.2 0 1 1 3.1-3.1L17 12.2a2.2 2.2 0 1 1 3.1 3.1 2.2 2.2 0 1 1-3.1 3.1z" />
    </svg>
  );
}
/** Calendar + next mark — matches Coming up (soon / later). */
function IconComingUp() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 9.5h17" />
      <path d="M8 3.5v3.5M16 3.5v3.5" />
      <circle cx="9" cy="14" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="12.5" cy="14" r="1.1" fill="currentColor" stroke="none" />
      <path d="M15.2 13.2l2.3 2.3 3-3.5" strokeWidth="1.9" />
    </svg>
  );
}
function IconBowl() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 11h16c0 5-3.5 8-8 8s-8-3-8-8z" />
      <path d="M6 11c.5-2 2-3.5 6-3.5s5.5 1.5 6 3.5" />
    </svg>
  );
}
function IconCollar() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <ellipse cx="12" cy="12" rx="8" ry="5.5" />
      <rect x="10.2" y="15.5" width="3.6" height="4" rx="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function IconLeash() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="7" cy="7" r="3" />
      <path d="M9.5 9.5c3 3 5 6 7.5 9.5" />
      <circle cx="18.5" cy="20" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}
function IconMoon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M14.2 3.2a8.8 8.8 0 1 0 6.6 14.8A9.2 9.2 0 0 1 9.4 6.4a8.7 8.7 0 0 0 4.8-3.2z" />
    </svg>
  );
}
function IconSun() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
    </svg>
  );
}


function PetAvatar({ pet, large }: { pet?: Pet; large?: boolean }) {
  const { upsertPet, state } = usePets();
  const lang = state.language;
  const [busy, setBusy] = useState(false);
  if (!pet) return null;
  const onPick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    setBusy(true);
    void compressImageFile(file)
      .then((photo) => {
        upsertPet({ ...pet, photo });
      })
      .catch(() => {
        /* ignore bad files */
      })
      .finally(() => setBusy(false));
  };
  return (
    <label
      className={large ? "avatar lg" : "avatar"}
      style={{ borderColor: pet.color || undefined, opacity: busy ? 0.6 : 1 }}
      title={pet.photo ? t(lang, "changePhoto") : t(lang, "addPhoto")}
    >
      {pet.photo ? <img src={pet.photo} alt="" /> : <span className="avatar-paw" aria-hidden="true"><IconPaw /></span>}
      <input type="file" accept="image/*" aria-label={t(lang, "addPhoto")} onChange={onPick} disabled={busy} />
    </label>
  );
}

function PetSwitcher() {
  const { state, setActivePet } = usePets();
  const lang = state.language;
  return (
    <div className="row">
      {state.pets.map((pet, index) => (
        <button
          key={pet.id}
          type="button"
          className={pet.id === state.activePetId ? "pet-chip on" : "pet-chip"}
          style={{
            borderColor: pet.color || undefined,
            boxShadow: pet.id === state.activePetId ? `0 0 0 2px ${pet.color}` : undefined,
          }}
          onClick={() => setActivePet(pet.id)}
        >
          <span className="mini" style={{ borderColor: pet.color || undefined }}>
            {pet.photo ? <img src={pet.photo} alt="" /> : <IconPaw />}
          </span>
          {pet.name || `${t(lang, "newPetName")} ${index + 1}`} · {tl(lang, pet.species)}
        </button>
      ))}
    </div>
  );
}

function Today() {
  const { state, markTask, removeTask } = usePets();
  const lang = state.language;
  const coming = comingUp(state);
  const tasks = state.tasks
    .filter((task) => task.date === todayIso())
    .slice()
    .sort((a, b) => dateTimeSortKey(a.date, a.time).localeCompare(dateTimeSortKey(b.date, b.time)));
  const active = state.pets.find((p) => p.id === state.activePetId) ?? state.pets[0];
  return (
    <>
      <section className="hero">
        <div className="greeting">
          <PetAvatar pet={active} />
          <div>
            <h1>{t(lang, "howsToday").replace("{name}", active?.name || t(lang, "newPetName"))}</h1>
            <p className="lede">{t(lang, "ledeToday")}</p>
          </div>
        </div>
        <div className="hero-deco" aria-hidden="true">
          <IconBowl /><IconBone /><IconCollar /><IconLeash />
        </div>
      </section>
      <PetSwitcher />
      <div className="grid2">
        <article className="card">
          <div className="care-head">
            <PetAvatar pet={active} />
            <p className="who">{t(lang, "openTasks")}</p>
          </div>
          {tasks.length === 0 && <p className="fine">—</p>}
          {tasks.map((task) => {
            const pet = state.pets.find((p) => p.id === task.petId);
            return (
              <div className="task" key={task.id}>
                <div>
                  <p className="who" style={{ color: CARE_CHIP[task.kind] }}>{tl(lang, task.title)} · {pet?.name}</p>
                  <p className="fine">
                    {formatDateTime(task.date, task.time)}
                    {task.done
                      ? ` · ${t(lang, "done")}${task.doneAt ? ` ${formatAmPm(task.doneAt)}` : ""}`
                      : ` · ${t(lang, "notMarked")}`}
                  </p>
                </div>
                <div className="task-side">
                  <div className="choices">
                    <button
                      type="button"
                      className={task.done ? "on" : ""}
                      onClick={() => markTask(task.id, task.done
                        ? { done: false, skipped: false, doneAt: undefined, doneBy: undefined }
                        : { done: true, skipped: false, doneAt: new Date().toTimeString().slice(0, 5), doneBy: "You" })}
                    >{t(lang, "done")}</button>
                    <button
                      type="button"
                      className={task.skipped ? "on" : ""}
                      onClick={() => markTask(task.id, task.skipped
                        ? { skipped: false, done: false }
                        : { skipped: true, done: false, doneAt: undefined, doneBy: undefined })}
                    >{t(lang, "skipped")}</button>
                  </div>
                  <MoreMenu onDelete={() => removeTask(task.id)} />
                </div>
              </div>
            );
          })}
        </article>
        <article className="card">
          <div className="care-head">
            <span className="avatar coming-avatar" aria-hidden="true" style={{ cursor: "default" }}>
              <span className="avatar-paw"><IconComingUp /></span>
            </span>
            <p className="who">{t(lang, "comingUp")}</p>
          </div>
          {coming.length === 0 && <p className="fine">—</p>}
          {coming.map((item) => (
            <div className="task" key={item.id}>
              <div>
                <p className="who">
                  {item.petName} · {tl(lang, item.label)}
                  {item.detail ? ` · ${item.subKey === "buyMoreSoon" ? `${item.detail} ${t(lang, "daysLeft")}` : item.detail}` : ""}
                </p>
                <p className="fine">
                  {item.subKey === "plain" ? (item.subPlain || "") : t(lang, item.subKey)}
                </p>
              </div>
              <span className={item.urgency}>{item.urgency === "soon" ? t(lang, "soon") : t(lang, "later")}</span>
            </div>
          ))}
        </article>
      </div>
    </>
  );
}

function Calendar() {
  const { state, setBrowse } = usePets();
  const lang = state.language;
  const y = state.browseYear;
  const m = state.browseMonth;
  const first = new Date(y, m - 1, 1).getDay();
  const days = new Date(y, m, 0).getDate();
  const cells = Array.from({ length: first + days }, (_, i) => (i < first ? null : i - first + 1));
  const today = todayIso();
  return (
    <>
      <div className="head row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>{t(lang, "calendar")}</h1>
          <p className="lede">{t(lang, "ledeCal")}</p>
        </div>
        <div className="row">
          <button className="pill" type="button" onClick={() => setBrowse(m === 1 ? y - 1 : y, m === 1 ? 12 : m - 1)}>{t(lang, "prev")}</button>
          <strong>{y}-{String(m).padStart(2, "0")}</strong>
          <button className="pill" type="button" onClick={() => setBrowse(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1)}>{t(lang, "next")}</button>
          <button className="pill" type="button" onClick={() => setBrowse(TODAY.year, TODAY.month)}>{t(lang, "today")}</button>
        </div>
      </div>
      <div className="cal">
        {(["daySun", "dayMon", "dayTue", "dayWed", "dayThu", "dayFri", "daySat"] as const).map((d) => (
          <div key={d} className="fine cal-head">{t(lang, d)}</div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;
          const date = isoDate(y, m, day);
          const isToday = date === today;
          const appts = state.appointments
            .filter((a) => a.date === date)
            .slice()
            .sort((a, b) => dateTimeSortKey(a.date, a.time).localeCompare(dateTimeSortKey(b.date, b.time)));
          const care = state.tasks
            .filter((task) => task.date === date)
            .slice()
            .sort((a, b) => dateTimeSortKey(a.date, a.time).localeCompare(dateTimeSortKey(b.date, b.time)));
          const sits = state.sitters
            .filter((s) => s.when.startsWith(date))
            .slice()
            .sort((a, b) => a.when.localeCompare(b.when));
          return (
            <div className={`day-cell${isToday ? " today" : ""}`} key={date}>
              <span className="day-num">{day}</span>
              {appts.map((a) => (
                <span className="day-chip bold" key={a.id} style={{ background: colorMix(CARE_CHIP.vet), color: CARE_CHIP.vet }}>
                  {t(lang, "trackVet")} · {formatAmPm(a.time)}
                </span>
              ))}
              {care.map((c) => (
                <span className="day-chip bold" key={c.id} style={{ background: colorMix(CARE_CHIP[c.kind]), color: CARE_CHIP[c.kind] }}>
                  {tl(lang, c.title)} · {formatAmPm(c.time)}
                </span>
              ))}
              {sits.map((s) => (
                <span className="day-chip bold" key={s.id} style={{ background: colorMix(CARE_CHIP.sitter), color: CARE_CHIP.sitter }}>
                  {s.sitterName}
                </span>
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}
function colorMix(hex: string) {
  return `color-mix(in srgb, ${hex} 22%, #faf6ee)`;
}

function Pets({ onEditTab }: { onEditTab?: () => void }) {
  const { state, upsertPet, removePet } = usePets();
  const lang = state.language;
  const pet = state.pets.find((p) => p.id === state.activePetId) ?? state.pets[0];
  const [draft, setDraft] = useStatePet(pet);
  const [editing, setEditing] = useState(false);
  void onEditTab;
  return (
    <>
      <section className="hero">
        <div className="greeting">
          <PetAvatar pet={pet} large />
          <div>
            <h1>{t(lang, "pets")}</h1>
            <p className="lede">{t(lang, "ledePets")}</p>
          </div>
        </div>
        <div className="hero-deco" aria-hidden="true">
          <IconCollar /><IconPaw /><IconBone />
        </div>
      </section>
      <PetSwitcher />
      {pet && (
        <>
          <article className="card emergency">
            <div className="item-head">
              <div className="pet-profile-head">
                <PetAvatar pet={pet} />
                <div>
                  <p className="who">{t(lang, "emergency")}</p>
                  <p className="fine">{draft.name} · {draft.breed} · {ageYears(draft.birthYear)} yrs · {draft.weightKg} kg</p>
                </div>
              </div>
              <MoreMenu
                onEdit={() => setEditing(true)}
                onDelete={() => {
                  if (state.pets.length > 1) removePet(pet.id);
                }}
              />
            </div>
            <div className="emergency-grid">
              <div className="em-block">
                <p className="em-label">{t(lang, "owner")}</p>
                <p className="em-value">{draft.ownerName || state.ownerName}</p>
                <p className="em-value mono">{draft.ownerPhone || "—"}</p>
              </div>
              <div className="em-block">
                <p className="em-label">{t(lang, "emergencyContact")}</p>
                <p className="em-value">{draft.emergencyName || "—"}</p>
                <p className="em-value mono">{draft.emergencyPhone || "—"}</p>
              </div>
              <div className="em-block">
                <p className="em-label">{t(lang, "vetClinic")}</p>
                <p className="em-value">{draft.vetName || "—"}</p>
                <p className="em-value mono">{draft.vetPhone || "—"}</p>
                <p className="fine">{draft.vetAddress}</p>
              </div>
              <div className="em-block">
                <p className="em-label">{t(lang, "microchip")}</p>
                <p className="em-value mono">{draft.microchip || "—"}</p>
                <p className="em-label" style={{ marginTop: 8 }}>{t(lang, "healthNotes")}</p>
                <p className="em-value">{draft.healthIssues || "—"}</p>
                <p className="em-label" style={{ marginTop: 8 }}>{t(lang, "allergies")}</p>
                <p className="em-value">{draft.allergies || "—"}</p>
              </div>
              <div className="em-block span2">
                <p className="em-label">{t(lang, "avoid")}</p>
                <p className="em-value">{draft.avoid || "—"}</p>
              </div>
              <div className="em-block span2">
                <p className="em-label">{t(lang, "ifChanges")}</p>
                <p className="em-value">{draft.ifChanges || "—"}</p>
              </div>
              <div className="em-block">
                <p className="em-label">{t(lang, "gear")}</p>
                <p className="em-value">{draft.gearNotes || "—"}</p>
              </div>
              <div className="em-block">
                <p className="em-label">{t(lang, "habits")}</p>
                <p className="em-value">{draft.habits || "—"}</p>
              </div>
            </div>
          </article>
          {editing && (
            <article className="card">
              <p className="who">{t(lang, "edit")} · {draft.name}</p>
              <div className="grid2">
                <label>Name<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
                <label>Species
                  <select value={draft.species} onChange={(e) => setDraft({ ...draft, species: e.target.value as Pet["species"] })}>
                    <option value="dog">Dog</option>
                    <option value="cat">Cat</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label>Breed<input value={draft.breed} onChange={(e) => setDraft({ ...draft, breed: e.target.value })} /></label>
                <label>Weight (kg)<input inputMode="decimal" value={draft.weightKg} onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) || 0 })} /></label>
                <label>Birth year<input inputMode="numeric" value={draft.birthYear} onChange={(e) => setDraft({ ...draft, birthYear: Number(e.target.value) || TODAY.year })} /></label>
                <label>Microchip<input value={draft.microchip} onChange={(e) => setDraft({ ...draft, microchip: e.target.value })} /></label>
                <label>Health issues<textarea value={draft.healthIssues} onChange={(e) => setDraft({ ...draft, healthIssues: e.target.value })} /></label>
                <label>Allergies<textarea value={draft.allergies} onChange={(e) => setDraft({ ...draft, allergies: e.target.value })} /></label>
                <label>Vet name<input value={draft.vetName} onChange={(e) => setDraft({ ...draft, vetName: e.target.value })} /></label>
                <label>Vet phone<input value={draft.vetPhone} onChange={(e) => setDraft({ ...draft, vetPhone: e.target.value })} /></label>
                <label>Vet address<input value={draft.vetAddress} onChange={(e) => setDraft({ ...draft, vetAddress: e.target.value })} /></label>
                <label>Owner phone<input value={draft.ownerPhone} onChange={(e) => setDraft({ ...draft, ownerPhone: e.target.value })} /></label>
                <label>Emergency name<input value={draft.emergencyName} onChange={(e) => setDraft({ ...draft, emergencyName: e.target.value })} /></label>
                <label>Emergency phone<input value={draft.emergencyPhone} onChange={(e) => setDraft({ ...draft, emergencyPhone: e.target.value })} /></label>
                <label>Avoid<textarea value={draft.avoid} onChange={(e) => setDraft({ ...draft, avoid: e.target.value })} /></label>
                <label>If something changes<textarea value={draft.ifChanges} onChange={(e) => setDraft({ ...draft, ifChanges: e.target.value })} /></label>
                <label>Gear notes<textarea value={draft.gearNotes} onChange={(e) => setDraft({ ...draft, gearNotes: e.target.value })} /></label>
                <label>Habits<textarea value={draft.habits} onChange={(e) => setDraft({ ...draft, habits: e.target.value })} /></label>
              </div>
              <div className="row">
                <button className="pill" type="button" onClick={() => { setDraft(pet); setEditing(false); }}>{t(lang, "cancel")}</button>
                <button className="solid" type="button" onClick={() => { upsertPet({ ...draft, ownerName: state.ownerName }); setEditing(false); }}>{t(lang, "save")}</button>
              </div>
            </article>
          )}
        </>
      )}
    </>
  );
}

function useStatePet(pet?: Pet) {
  const [draft, setDraft] = useState<Pet>(pet ?? emptyPet());
  useEffect(() => {
    if (pet) setDraft(pet);
  }, [pet?.id]);
  return [draft, setDraft] as const;
}

function emptyPet(): Pet {
  return {
    id: crypto.randomUUID(),
    name: "New pet",
    species: "dog",
    breed: "",
    photo: "",
    color: nextPetColor([]),
    birthYear: TODAY.year - 2,
    weightKg: 10,
    sex: "",
    microchip: "",
    healthIssues: "",
    allergies: "",
    medications: "",
    vetName: "",
    vetPhone: "",
    vetAddress: "",
    ownerName: "",
    ownerPhone: "",
    emergencyName: "",
    emergencyPhone: "",
    avoid: "",
    ifChanges: "",
    gearNotes: "",
    habits: "",
  };
}

function Supplies() {
  const { state, updateSupply, removeSupply, addSupply } = usePets();
  const lang = state.language;
  const rows = state.supplies.filter((s) => s.petId === state.activePetId);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Supply | null>(null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<SupplyKind>("food_dry");
  const [unit, setUnit] = useState("g");
  const [remaining, setRemaining] = useState("1000");
  const [perDay, setPerDay] = useState("250");
  const [everyDays, setEveryDays] = useState("1");

  const openAdd = () => {
    setEditing(null);
    setName("");
    setKind("food_dry");
    setUnit("g");
    setRemaining("1000");
    setPerDay("250");
    setEveryDays("1");
    setOpen(true);
  };

  const openEdit = (s: Supply) => {
    setEditing(s);
    setName(s.name);
    setKind(s.kind);
    setUnit(s.unit);
    setRemaining(String(s.remaining));
    setPerDay(String(s.perDay));
    setEveryDays(String(s.everyDays));
    setOpen(true);
  };

  const closeForm = () => {
    setOpen(false);
    setEditing(null);
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t(lang, "supplies")}</h1>
          <p className="lede">{t(lang, "ledeSupplies")}</p>
        </div>
        <button className="solid add-top" type="button" onClick={openAdd}>{t(lang, "addSupply")}</button>
      </div>
      <PetSwitcher />
      <div className="grid2">
        {rows.map((s) => {
          const left = daysLeft(s);
          return (
            <article className="card" key={s.id}>
              <div className="item-head">
                <p className="who">{tl(lang, s.name)}</p>
                <MoreMenu onEdit={() => openEdit(s)} onDelete={() => removeSupply(s.id)} />
              </div>
              <p className="money">{left} <span className="fine">{t(lang, "daysLeft")}</span></p>
              <p className="fine">{s.remaining} {s.unit} {t(lang, "leftUnit")} · {s.perDay} {s.unit}/{s.everyDays > 1 ? `${s.everyDays}d` : t(lang, "perDay")}</p>
              <div className="row">
                <button className="pill" type="button" onClick={() => updateSupply(s.id, { remaining: Math.max(0, s.remaining - s.perDay) })}>{t(lang, "useDay")}</button>
                <button className="pill" type="button" onClick={() => updateSupply(s.id, { remaining: s.remaining + (s.kind === "litter" ? 5 : 1000) })}>{t(lang, "restock")}</button>
              </div>
            </article>
          );
        })}
      </div>
      {open && (
        <div className="shade" onClick={closeForm} role="presentation">
          <div className="window" role="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>{editing ? t(lang, "edit") : t(lang, "addSupply")}</h2>
            <label>{t(lang, "title")}<input value={name} onChange={(e) => setName(e.target.value)} /></label>
            <label>{t(lang, "kind")}
              <select value={kind} onChange={(e) => setKind(e.target.value as SupplyKind)}>
                {(["food_dry", "food_wet", "litter", "treats", "meds", "other"] as const).map((k) => (
                  <option key={k} value={k}>{k === "food_dry" ? t(lang, "supplyDry") : k === "food_wet" ? t(lang, "supplyWet") : k === "litter" ? t(lang, "supplyLitter") : k === "treats" ? t(lang, "supplyTreats") : k === "meds" ? t(lang, "kindMeds") : t(lang, "other")}</option>
                ))}
              </select>
            </label>
            <label>{t(lang, "unit")}<input value={unit} onChange={(e) => setUnit(e.target.value)} /></label>
            <label>{t(lang, "addAmount")}<input inputMode="decimal" value={remaining} onChange={(e) => setRemaining(e.target.value)} /></label>
            <label>{t(lang, "perDayAmount")}<input inputMode="decimal" value={perDay} onChange={(e) => setPerDay(e.target.value)} /></label>
            <label>{t(lang, "everyDays")}<input inputMode="numeric" value={everyDays} onChange={(e) => setEveryDays(e.target.value)} /></label>
            <div className="actions">
              <button className="pill" type="button" onClick={closeForm}>{t(lang, "cancel")}</button>
              <button className="solid" type="button" onClick={() => {
                if (!name.trim()) return;
                if (editing) {
                  updateSupply(editing.id, {
                    name: name.trim(),
                    kind,
                    unit: unit || "g",
                    remaining: Number(remaining) || 0,
                    perDay: Number(perDay) || 1,
                    everyDays: Math.max(1, Number(everyDays) || 1),
                  });
                } else {
                  addSupply({
                    petId: state.activePetId,
                    name: name.trim(),
                    kind,
                    unit: unit || "g",
                    remaining: Number(remaining) || 0,
                    perDay: Number(perDay) || 1,
                    everyDays: Math.max(1, Number(everyDays) || 1),
                    alertDays: 7,
                    shared: false,
                  });
                }
                closeForm();
                setName("");
              }}>{editing ? t(lang, "save") : t(lang, "add")}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Budget() {
  const { state, removeExpense } = usePets();
  const lang = state.language;
  const year = TODAY.year;
  const { byKind, total } = monthlyBudget(state, state.activePetId);
  const yearView = yearlyBudgetByMonth(state, year, state.activePetId);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [picker, setPicker] = useState<"edit" | "delete" | null>(null);
  const detail = selectedMonth == null
    ? null
    : monthExpenseBreakdown(state, year, selectedMonth, state.activePetId);
  const petExpenses = state.expenses
    .filter((e) => e.petId === state.activePetId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const entries = Object.entries(byKind)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  const biggest = entries[0];
  const grad = entries.length
    ? `conic-gradient(${entries.map(([k, v], i) => {
        const start = entries.slice(0, i).reduce((a, [, x]) => a + (x / total) * 360, 0);
        const end = start + (v / total) * 360;
        return `${KIND_COLORS[k]} ${start}deg ${end}deg`;
      }).join(", ")})`
    : `conic-gradient(var(--bg-soft) 0deg 360deg)`;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t(lang, "budget")}</h1>
          <p className="lede">{t(lang, "ledeBudget")}</p>
        </div>
        <MoreMenu
          onEdit={() => setPicker("edit")}
          onDelete={() => setPicker("delete")}
        />
      </div>
      <PetSwitcher />
      <h2 className="budget-section-title">{t(lang, "monthlyBudgetTitle")}</h2>
      <div className="grid2">
        <article className="card donut-wrap">
          <p className="donut-label">{t(lang, "thisMonthSpend")}</p>
          <div className="donut" style={{ background: grad }}>
            <div className="donut-hole">
              <p className="money">{money(total, state.currency)}</p>
            </div>
          </div>
          {biggest && (
            <p className="fine">
              {t(lang, "budgetBiggest")}: <strong>{tl(lang, biggest[0])}</strong> · {money(biggest[1], state.currency)}
              {" "}({total > 0 ? Math.round((biggest[1] / total) * 100) : 0}%)
            </p>
          )}
          <p className="budget-insight">{t(lang, "budgetInsight")}</p>
        </article>
        <article className="card">
          <p className="who">{t(lang, "budgetShare")}</p>
          <div className="budget-bars">
            {entries.length === 0 && <p className="fine">—</p>}
            {entries.map(([k, v]) => {
              const pct = total > 0 ? (v / total) * 100 : 0;
              return (
                <div className="budget-bar-row" key={k}>
                  <div className="budget-bar-meta">
                    <span><span className="swatch-dot" style={{ background: KIND_COLORS[k] }} />{tl(lang, k)}</span>
                    <span>{money(v, state.currency)} · {Math.round(pct)}%</span>
                  </div>
                  <div className="budget-bar-track">
                    <div className="budget-bar-fill" style={{ width: `${pct}%`, background: KIND_COLORS[k] }} />
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>
      <h2 className="budget-section-title">{t(lang, "yearlyBudgetTitle")}</h2>
      <article className="card">
        <div className="item-head">
          <div>
            <p className="who">{year}</p>
            <p className="subline">{t(lang, "yearlyBudgetLede")}</p>
          </div>
          <div className="year-total-box">
            <p className="fine">{t(lang, "yearTotal")}</p>
            <p className="money" style={{ fontSize: 22 }}>{money(yearView.total, state.currency)}</p>
          </div>
        </div>
        <p className="budget-insight">{t(lang, "yearTotalExplain")}</p>
        <p className="fine">{t(lang, "tapBarHint")}</p>
        <div className="year-chart" role="img" aria-label={t(lang, "yearlyBudgetTitle")}>
          {yearView.months.map((value, index) => {
            const monthNum = index + 1;
            const reachable = monthNum <= yearView.visibleThrough;
            const height = reachable ? Math.max(6, Math.round((value / yearView.peak) * 140)) : 6;
            const selected = selectedMonth === monthNum;
            const isCurrent = monthNum === TODAY.month && year === TODAY.year;
            return (
              <button
                type="button"
                className={`year-col${selected ? " on" : ""}${!reachable ? " muted" : ""}`}
                key={MONTH_SHORT[index]}
                disabled={!reachable}
                onClick={() => setSelectedMonth((cur) => (cur === monthNum ? null : monthNum))}
              >
                <span className="year-val">{reachable && value > 0 ? money(value, state.currency) : ""}</span>
                <div
                  className={`year-bar${isCurrent ? " current" : ""}${selected ? " hot" : ""}`}
                  style={{ height }}
                />
                <span className="year-label">{MONTH_SHORT[index]}</span>
              </button>
            );
          })}
        </div>
        {selectedMonth != null && detail && (
          <div className="month-detail card-inset">
            <p className="who">
              {t(lang, "monthDetails")} · {MONTH_SHORT[selectedMonth - 1]} {year}
              {" · "}
              {selectedMonth === TODAY.month && year === TODAY.year ? t(lang, "monthOpen") : t(lang, "monthClosed")}
            </p>
            <p className="money" style={{ fontSize: 22 }}>{money(detail.total, state.currency)}</p>
            {detail.lines.length === 0 && <p className="fine">—</p>}
            {detail.lines.map((line) => (
              <div className="item-head" key={line.id}>
                <p className="fine">
                  <span className="swatch-dot" style={{ background: KIND_COLORS[line.kind] }} />
                  {tl(lang, line.label)} · {tl(lang, line.kind)} · {money(line.amount, state.currency)}
                </p>
              </div>
            ))}
          </div>
        )}
      </article>
      {picker && (
        <div className="shade" onClick={() => setPicker(null)} role="presentation">
          <div className="window" role="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>{picker === "edit" ? t(lang, "edit") : t(lang, "delete")}</h2>
            <p className="subline">{t(lang, "pickExpense")}</p>
            <div className="stack">
              {petExpenses.length === 0 && <p className="fine">—</p>}
              {petExpenses.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  className="pill pick-row"
                  onClick={() => {
                    if (picker === "delete") {
                      removeExpense(e.id);
                      setPicker(null);
                      return;
                    }
                    setEditing(e);
                    setPicker(null);
                  }}
                >
                  {tl(lang, e.label)} · {tl(lang, e.kind)} · {money(e.amount, state.currency)} · {e.date}
                </button>
              ))}
            </div>
            <div className="actions">
              <button className="pill" type="button" onClick={() => setPicker(null)}>{t(lang, "cancel")}</button>
            </div>
          </div>
        </div>
      )}
      {editing && <ExpenseEdit expense={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function ExpenseEdit({ expense, onClose }: { expense: Expense; onClose: () => void }) {
  const { updateExpense } = usePets();
  const { state } = usePets();
  const lang = state.language;
  const [label, setLabel] = useState(expense.label);
  const [amount, setAmount] = useState(String(expense.amount));
  const [kind, setKind] = useState<ExpenseKind>(expense.kind);
  const [date, setDate] = useState(expense.date);
  return (
    <div className="shade" onClick={onClose} role="presentation">
      <div className="window" role="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>{t(lang, "edit")}</h2>
        <label>{t(lang, "label")}<input value={label} onChange={(e) => setLabel(e.target.value)} /></label>
        <label>{t(lang, "amount")}<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label>{t(lang, "kind")}
          <select value={kind} onChange={(e) => setKind(e.target.value as ExpenseKind)}>
            {(["food", "hygiene", "vet", "insurance", "grooming", "other"] as const).map((k) => (
              <option key={k} value={k}>{tl(lang, k)}</option>
            ))}
          </select>
        </label>
        <label>{t(lang, "date")}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <div className="actions">
          <button className="pill" type="button" onClick={onClose}>{t(lang, "cancel")}</button>
          <button
            className="solid"
            type="button"
            onClick={() => {
              updateExpense(expense.id, {
                label: label.trim() || expense.label,
                amount: Number(amount) || 0,
                kind,
                date,
                yearly: false,
                monthsSpan: 1,
              });
              onClose();
            }}
          >
            {t(lang, "save")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Health() {
  const { state, removeAppointment } = usePets();
  const lang = state.language;
  const rows = state.appointments
    .filter((a) => a.petId === state.activePetId)
    .slice()
    .sort((a, b) => dateTimeSortKey(a.date, a.time).localeCompare(dateTimeSortKey(b.date, b.time)));
  return (
    <>
      <div>
        <h1>{t(lang, "health")}</h1>
        <p className="lede">{t(lang, "ledeHealth")}</p>
      </div>
      <PetSwitcher />
      <div className="stack">
        {rows.map((a) => (
          <article className="card" key={a.id}>
            <div className="item-head">
              <p className="who" style={{ color: CARE_CHIP.vet }}>{a.title}</p>
              <MoreMenu onDelete={() => removeAppointment(a.id)} />
            </div>
            <p className="fine">{formatDateTime(a.date, a.time)} · {a.clinic}</p>
            <p className="fine">{a.reason}</p>
            <p className="fine">{t(lang, "driver")} · {a.driver || "—"}</p>
            {a.notes && <p className="fine">{a.notes}</p>}
          </article>
        ))}
      </div>
    </>
  );
}

function weekdayLabel(iso: string, lang: Lang) {
  try {
    const d = new Date(`${iso.slice(0, 10)}T12:00:00`);
    return d.toLocaleDateString(lang === "ar" ? "ar" : lang, { weekday: "long" });
  } catch {
    return iso;
  }
}

function Sitters() {
  const { state, updateSitter, removeSitter, addSitter } = usePets();
  const lang = state.language;
  const rows = state.sitters.filter((s) => s.petId === state.activePetId);
  const monthPrefix = `${TODAY.year}-${String(TODAY.month).padStart(2, "0")}`;
  const monthVisits = rows
    .filter((s) => s.when.startsWith(monthPrefix))
    .sort((a, b) => a.when.localeCompare(b.when));
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t(lang, "sitters")}</h1>
          <p className="lede">{t(lang, "ledeSitters")}</p>
        </div>
        <button className="solid add-top" type="button" onClick={() => setOpen(true)}>{t(lang, "add")}</button>
      </div>
      <PetSwitcher />
      {rows.map((s) => {
        const datePart = s.when.slice(0, 10);
        const timePart = s.when.slice(11, 16);
        return (
          <article className="card" key={s.id}>
            <div className="item-head">
              <p className="who" style={{ color: CARE_CHIP.sitter }}>{s.sitterName} · {tl(lang, s.level)}</p>
              <MoreMenu onDelete={() => removeSitter(s.id)} />
            </div>
            <p className="fine">{datePart} · {weekdayLabel(datePart, lang)} · {timePart}</p>
            <p className="fine">{t(lang, "checklist")} · {s.checklist}</p>
            <p className="fine">{s.notes}</p>
            <div className="choices">
              <button
                type="button"
                className={s.paid ? "on" : ""}
                onClick={() => updateSitter(s.id, { paid: true })}
              >{t(lang, "paid")}</button>
              <button
                type="button"
                className={!s.paid ? "on" : ""}
                onClick={() => updateSitter(s.id, { paid: false })}
              >{t(lang, "unpaid")}</button>
            </div>
            <label>{t(lang, "report")}<textarea value={s.report} onChange={(e) => updateSitter(s.id, { report: e.target.value })} /></label>
            <button className="solid" type="button" onClick={() => updateSitter(s.id, { done: true })}>{t(lang, "done")}</button>
          </article>
        );
      })}
      <article className="card">
        <p className="who">{t(lang, "visitsThisMonth")}</p>
        <p className="subline">{t(lang, "visitCount").replace("{count}", String(monthVisits.length))}</p>
        {monthVisits.length === 0 && <p className="fine">—</p>}
        {monthVisits.map((s) => {
          const datePart = s.when.slice(0, 10);
          const timePart = s.when.slice(11, 16);
          return (
            <div className="item-head visit-row" key={`m-${s.id}`}>
              <div>
                <p className="who">{s.sitterName}</p>
                <p className="fine">{datePart} · {weekdayLabel(datePart, lang)} · {timePart}</p>
              </div>
              <span className={s.paid ? "soon pay-tag paid" : "soon pay-tag unpaid"}>
                {s.paid ? t(lang, "paid") : t(lang, "unpaid")}
              </span>
            </div>
          );
        })}
      </article>
      {open && (
        <SitterForm
          onClose={() => setOpen(false)}
          onSave={(brief) => {
            addSitter(brief);
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

function SitterForm({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (brief: {
    petId: string;
    level: SitterLevel;
    sitterName: string;
    when: string;
    checklist: string;
    notes: string;
    done: boolean;
    report: string;
    paid: boolean;
    fee: number;
  }) => void;
}) {
  const { state } = usePets();
  const lang = state.language;
  const [sitterName, setSitterName] = useState("");
  const [date, setDate] = useState(todayIso());
  const [time, setTime] = useState("18:30");
  const [level, setLevel] = useState<SitterLevel>("one_visit");
  const [checklist, setChecklist] = useState("");
  const [notes, setNotes] = useState("");
  const [fee, setFee] = useState("25");
  return (
    <div className="shade" onClick={onClose} role="presentation">
      <div className="window" role="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>{t(lang, "trackSitter")}</h2>
        <label>{t(lang, "sitterName")}<input value={sitterName} onChange={(e) => setSitterName(e.target.value)} /></label>
        <label>{t(lang, "sitterLevel")}
          <select value={level} onChange={(e) => setLevel(e.target.value as SitterLevel)}>
            {(["one_visit", "daily", "overnight"] as const).map((l) => (
              <option key={l} value={l}>{tl(lang, l)}</option>
            ))}
          </select>
        </label>
        <label>{t(lang, "date")}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>{t(lang, "time")}<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        <label>{t(lang, "fee")}<input inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} /></label>
        <label>{t(lang, "checklist")}<input value={checklist} onChange={(e) => setChecklist(e.target.value)} /></label>
        <label>{t(lang, "title")}<textarea value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        <div className="actions">
          <button className="pill" type="button" onClick={onClose}>{t(lang, "cancel")}</button>
          <button
            className="solid"
            type="button"
            onClick={() => {
              if (!sitterName.trim()) return;
              onSave({
                petId: state.activePetId,
                level,
                sitterName: sitterName.trim(),
                when: `${date} ${time}`,
                checklist,
                notes,
                done: false,
                report: "",
                paid: false,
                fee: Number(fee) || 0,
              });
            }}
          >
            {t(lang, "add")}
          </button>
        </div>
      </div>
    </div>
  );
}

function AddPetWindow({ onClose, onSave }: { onClose: () => void; onSave: (pet: Pet) => void }) {
  const { state } = usePets();
  const lang = state.language;
  const [draft, setDraft] = useState<Pet>(() => ({
    ...emptyPet(),
    name: "",
    color: nextPetColor(state.pets),
    ownerName: state.ownerName,
  }));
  return (
    <div className="shade" onClick={onClose} role="presentation">
      <div className="window" role="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>{t(lang, "addAnotherPet")}</h2>
        <div className="grid2">
          <label>{t(lang, "petName")}<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} autoFocus /></label>
          <label>{t(lang, "species")}
            <select value={draft.species} onChange={(e) => setDraft({ ...draft, species: e.target.value as Pet["species"] })}>
              <option value="dog">{t(lang, "dog")}</option>
              <option value="cat">{t(lang, "cat")}</option>
              <option value="other">{t(lang, "other")}</option>
            </select>
          </label>
          <label>{t(lang, "breed")}<input value={draft.breed} onChange={(e) => setDraft({ ...draft, breed: e.target.value })} /></label>
          <label>{t(lang, "weight")}<input inputMode="decimal" value={draft.weightKg} onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) || 0 })} /></label>
          <label>{t(lang, "birthYear")}<input inputMode="numeric" value={draft.birthYear} onChange={(e) => setDraft({ ...draft, birthYear: Number(e.target.value) || TODAY.year })} /></label>
        </div>
        <div className="actions">
          <button className="pill" type="button" onClick={onClose}>{t(lang, "cancel")}</button>
          <button
            className="solid"
            type="button"
            onClick={() => {
              const name = draft.name.trim() || t(lang, "newPetName");
              onSave({ ...draft, name, ownerName: state.ownerName, color: draft.color || nextPetColor(state.pets) });
            }}
          >
            {t(lang, "save")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Setup() {
  const { state, setOwnerName, setLanguage, setCurrency, setColorway, upsertPet, removePet, setActivePet } = usePets();
  const lang = state.language;
  const pet = state.pets.find((p) => p.id === state.activePetId) ?? state.pets[0];
  const [draft, setDraft] = useStatePet(pet);
  const [addOpen, setAddOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const canDelete = state.pets.length > 1;
  return (
    <>
      <div className="setup-head">
        <div>
          <h1>{t(lang, "setup")}</h1>
          <p className="lede">{t(lang, "ledeSetup")}</p>
        </div>
        <button className="solid add-pet" type="button" onClick={() => setAddOpen(true)}>{t(lang, "addAnotherPet")}</button>
      </div>
      <label>{t(lang, "yourName")}<input value={state.ownerName} onChange={(e) => setOwnerName(e.target.value)} /></label>
      <label>{t(lang, "yourLanguage")}
        <select value={state.language} onChange={(e) => setLanguage(e.target.value as Lang)}>
          {LANGUAGES.map((item) => (
            <option key={item.id} value={item.id}>{item.label}</option>
          ))}
        </select>
      </label>
      <label>{t(lang, "currency")}
        <select value={state.currency} onChange={(e) => setCurrency(e.target.value)}>
          {["USD", "EUR", "GBP", "CHF", "CAD", "AED", "MAD"].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <article className="card">
        <p className="who">{t(lang, "pets")}</p>
        <p className="subline">{t(lang, "setupPetsLede")}</p>
        <div className="stack setup-pets">
          {state.pets.map((row, index) => (
            <div className="item-head setup-pet-row" key={row.id}>
              <button
                type="button"
                className={row.id === state.activePetId ? "pet-chip on" : "pet-chip"}
                style={{
                  borderColor: row.color || undefined,
                  boxShadow: row.id === state.activePetId ? `0 0 0 2px ${row.color}` : undefined,
                }}
                onClick={() => setActivePet(row.id)}
              >
                <span className="mini" style={{ borderColor: row.color || undefined }}>
                  {row.photo ? <img src={row.photo} alt="" /> : <IconPaw />}
                </span>
                {row.name || `${t(lang, "newPetName")} ${index + 1}`} · {tl(lang, row.species)}
              </button>
              <MoreMenu
                onEdit={() => {
                  setActivePet(row.id);
                  setDraft(row);
                  setFormOpen(true);
                }}
                onDelete={() => {
                  if (!canDelete) return;
                  removePet(row.id);
                  setFormOpen(false);
                }}
              />
            </div>
          ))}
        </div>
        {!canDelete && <p className="fine">{t(lang, "keepOnePet")}</p>}
      </article>
      {pet && !formOpen && (
        <article className="card">
          <div className="pet-profile-head">
            <PetAvatar pet={pet} large />
            <div>
              <p className="who" style={{ color: pet.color }}>{pet.name || t(lang, "newPetName")}</p>
              <p className="fine">{tl(lang, pet.species)} · #{state.pets.findIndex((p) => p.id === pet.id) + 1}</p>
            </div>
          </div>
          <div className="row">
            <button className="solid" type="button" onClick={() => { setDraft(pet); setFormOpen(true); }}>{t(lang, "edit")}</button>
            {canDelete && (
              <button
                className="pill"
                type="button"
                onClick={() => {
                  removePet(pet.id);
                  setFormOpen(false);
                }}
              >
                {t(lang, "delete")}
              </button>
            )}
          </div>
        </article>
      )}
      {pet && formOpen && (
        <div className="shade" onClick={() => setFormOpen(false)} role="presentation">
          <div className="window" role="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>{t(lang, "edit")} · {draft.name || t(lang, "newPetName")}</h2>
            <div className="pet-profile-head">
              <PetAvatar pet={pet} large />
              <div>
                <p className="who" style={{ color: pet.color }}>{draft.name || t(lang, "newPetName")}</p>
                <p className="fine">{tl(lang, draft.species)} · #{state.pets.findIndex((p) => p.id === pet.id) + 1}</p>
              </div>
            </div>
            <div className="grid2">
              <label>{t(lang, "petName")}<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
              <label>{t(lang, "species")}
                <select value={draft.species} onChange={(e) => setDraft({ ...draft, species: e.target.value as Pet["species"] })}>
                  <option value="dog">{t(lang, "dog")}</option>
                  <option value="cat">{t(lang, "cat")}</option>
                  <option value="other">{t(lang, "other")}</option>
                </select>
              </label>
              <label>{t(lang, "breed")}<input value={draft.breed} onChange={(e) => setDraft({ ...draft, breed: e.target.value })} /></label>
              <label>{t(lang, "weight")}<input inputMode="decimal" value={draft.weightKg} onChange={(e) => setDraft({ ...draft, weightKg: Number(e.target.value) || 0 })} /></label>
              <label>{t(lang, "birthYear")}<input inputMode="numeric" value={draft.birthYear} onChange={(e) => setDraft({ ...draft, birthYear: Number(e.target.value) || TODAY.year })} /></label>
            </div>
            <div className="actions">
              <button className="pill" type="button" onClick={() => { setDraft(pet); setFormOpen(false); }}>{t(lang, "cancel")}</button>
              {canDelete && (
                <button
                  className="pill"
                  type="button"
                  onClick={() => {
                    removePet(pet.id);
                    setFormOpen(false);
                  }}
                >
                  {t(lang, "delete")}
                </button>
              )}
              <button
                className="solid"
                type="button"
                onClick={() => {
                  upsertPet({ ...draft, ownerName: state.ownerName, color: draft.color || pet.color || nextPetColor(state.pets) });
                  setFormOpen(false);
                }}
              >
                {t(lang, "save")}
              </button>
            </div>
          </div>
        </div>
      )}
      <article className="card">
        <p className="who">{t(lang, "colorway")}</p>
        <p className="subline">{t(lang, "colorwaySub")}</p>
        <div className="swatches">
          {COLORWAYS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={state.colorway === item.id ? "swatch on" : "swatch"}
              style={{ background: item.accent }}
              onClick={() => setColorway(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </article>
      {addOpen && (
        <AddPetWindow
          onClose={() => setAddOpen(false)}
          onSave={(pet) => {
            upsertPet(pet);
            setAddOpen(false);
          }}
        />
      )}
    </>
  );
}

function Settings() {
  const { state, setNight, reset } = usePets();
  const lang = state.language;
  return (
    <>
      <div>
        <h1>{t(lang, "settings")}</h1>
        <p className="lede">{t(lang, "ledeSettings")}</p>
      </div>
      <BackupSettingsCard lang={lang} />
      <article className="card theme-card">
        <div className="theme-rows">
          <div className="theme-row">
            <span className="theme-label">{t(lang, "nightMode")}</span>
            <span className="theme-ico" aria-hidden="true"><IconMoon /></span>
            <button
              type="button"
              className={`switch${state.night ? " on" : ""}`}
              role="switch"
              aria-checked={state.night}
              aria-label={t(lang, "nightMode")}
              onClick={() => setNight(true)}
            />
          </div>
          <div className="theme-row">
            <span className="theme-label">{t(lang, "dayMode")}</span>
            <span className="theme-ico" aria-hidden="true"><IconSun /></span>
            <button
              type="button"
              className={`switch${!state.night ? " on" : ""}`}
              role="switch"
              aria-checked={!state.night}
              aria-label={t(lang, "dayMode")}
              onClick={() => setNight(false)}
            />
          </div>
        </div>
      </article>
      <article className="card">
        <div className="stack settings-actions">
          <button className="pill" type="button" onClick={reset}>{t(lang, "resetSample")}</button>
        </div>
      </article>
    </>
  );
}

function Track({ onClose }: { onClose: () => void }) {
  const { state, addTask, addAppointment, addExpense, updateSupply, addSupply, addSitter, updateSitter } = usePets();
  const lang = state.language;
  const [mode, setMode] = useState<"care" | "vet" | "expense" | "restock" | "sitter">("care");
  const [title, setTitle] = useState("Dinner");
  const [kind, setKind] = useState<CareKind | "__create__">("meal");
  const [customKind, setCustomKind] = useState("");
  const [time, setTime] = useState("18:30");
  const [date, setDate] = useState(todayIso());
  const [clinic, setClinic] = useState("");
  const [reason, setReason] = useState("");
  const [driver, setDriver] = useState("");
  const [amount, setAmount] = useState("20");
  const [expenseKind, setExpenseKind] = useState<ExpenseKind | "__create__">("food");
  const [customExpense, setCustomExpense] = useState("");
  const [petId, setPetId] = useState(state.activePetId);
  const [supplyId, setSupplyId] = useState(state.supplies.find((s) => s.petId === state.activePetId)?.id ?? "");
  const [createSupply, setCreateSupply] = useState(false);
  const [newSupplyName, setNewSupplyName] = useState("");
  const [restock, setRestock] = useState("1000");
  const [sitterName, setSitterName] = useState("");
  const [sitterLevel, setSitterLevel] = useState<SitterLevel>("one_visit");
  const [checklist, setChecklist] = useState("");
  const [sitterAction, setSitterAction] = useState<"visit" | "payBill">("visit");
  const [fee, setFee] = useState("25");
  const unpaidSitters = state.sitters.filter((s) => s.petId === petId && !s.paid);
  const [paySitterId, setPaySitterId] = useState(
    () => state.sitters.find((s) => s.petId === state.activePetId && !s.paid)?.id ?? "",
  );

  const selectPet = (id: string) => {
    setPetId(id);
    const nextSupply = state.supplies.find((s) => s.petId === id);
    setSupplyId(nextSupply?.id ?? "");
    setCreateSupply(false);
    const nextUnpaid = state.sitters.find((s) => s.petId === id && !s.paid);
    setPaySitterId(nextUnpaid?.id ?? "");
    if (nextUnpaid?.fee) setAmount(String(nextUnpaid.fee));
  };

  return (
    <div className="shade" onClick={onClose} role="presentation">
      <div className="window" role="dialog" onClick={(e) => e.stopPropagation()}>
        <h2>{t(lang, "track")}</h2>
        <div className="choices">
          {([
            ["care", "trackCare"],
            ["vet", "trackVet"],
            ["expense", "trackExpense"],
            ["restock", "trackRestock"],
            ["sitter", "trackSitter"],
          ] as const).map(([m, key]) => (
            <button key={m} type="button" className={mode === m ? "on" : ""} onClick={() => setMode(m)}>{t(lang, key)}</button>
          ))}
        </div>
        <label>{t(lang, "whichPet")}
          <select
            value={petId}
            onChange={(e) => selectPet(e.target.value)}
            disabled={state.pets.length <= 1}
          >
            {state.pets.map((pet) => (
              <option key={pet.id} value={pet.id}>{pet.name}</option>
            ))}
          </select>
        </label>
        {mode === "care" && (
          <>
            <label>{t(lang, "title")}<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label>{t(lang, "kind")}
              <select value={kind} onChange={(e) => setKind(e.target.value as CareKind | "__create__")}>
                {(["meal", "water", "walk", "litter", "play", "brush", "meds", "custom"] as const).map((k) => (
                  <option key={k} value={k}>{tl(lang, k)}</option>
                ))}
                <option value="__create__">{t(lang, "createNew")}</option>
              </select>
            </label>
            {kind === "__create__" && (
              <label>{t(lang, "createName")}
                <input value={customKind} onChange={(e) => setCustomKind(e.target.value)} placeholder={t(lang, "createNewHint")} />
              </label>
            )}
            <p className="fine">{t(lang, "createNewHint")}</p>
            <label>{t(lang, "date")}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>{t(lang, "time")}<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          </>
        )}
        {mode === "vet" && (
          <>
            <label>{t(lang, "title")}<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
            <label>{t(lang, "clinic")}<input value={clinic} onChange={(e) => setClinic(e.target.value)} /></label>
            <label>{t(lang, "reason")}<input value={reason} onChange={(e) => setReason(e.target.value)} /></label>
            <label>{t(lang, "whoTakes")}<input value={driver} onChange={(e) => setDriver(e.target.value)} /></label>
            <label>{t(lang, "date")}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>{t(lang, "time")}<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          </>
        )}
        {mode === "expense" && (
          <>
            <label>{t(lang, "label")}<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t(lang, "createNewHint")} /></label>
            <label>{t(lang, "amount")}<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
            <label>{t(lang, "kind")}
              <select value={expenseKind} onChange={(e) => setExpenseKind(e.target.value as ExpenseKind | "__create__")}>
                {(["food", "hygiene", "vet", "insurance", "grooming", "other"] as const).map((k) => (
                  <option key={k} value={k}>{tl(lang, k)}</option>
                ))}
                <option value="__create__">{t(lang, "createNew")}</option>
              </select>
            </label>
            {expenseKind === "__create__" && (
              <label>{t(lang, "createName")}
                <input value={customExpense} onChange={(e) => setCustomExpense(e.target.value)} placeholder={t(lang, "createNewHint")} />
              </label>
            )}
            <p className="fine">{t(lang, "createNewHint")}</p>
            <label>{t(lang, "date")}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          </>
        )}
        {mode === "restock" && (
          <>
            <label>{t(lang, "supply")}
              <select
                value={createSupply ? "__create__" : supplyId}
                onChange={(e) => {
                  if (e.target.value === "__create__") {
                    setCreateSupply(true);
                    return;
                  }
                  setCreateSupply(false);
                  setSupplyId(e.target.value);
                }}
              >
                {state.supplies.filter((s) => s.petId === petId).map((s) => (
                  <option key={s.id} value={s.id}>{tl(lang, s.name)}</option>
                ))}
                <option value="__create__">{t(lang, "createNew")}</option>
              </select>
            </label>
            {createSupply && (
              <label>{t(lang, "createName")}
                <input value={newSupplyName} onChange={(e) => setNewSupplyName(e.target.value)} placeholder={t(lang, "createNewHint")} />
              </label>
            )}
            <p className="fine">{t(lang, "createNewHint")}</p>
            <label>{t(lang, "addAmount")}<input inputMode="decimal" value={restock} onChange={(e) => setRestock(e.target.value)} /></label>
          </>
        )}
        {mode === "sitter" && (
          <>
            <div className="choices">
              <button type="button" className={sitterAction === "visit" ? "on" : ""} onClick={() => setSitterAction("visit")}>
                {t(lang, "trackSitter")}
              </button>
              <button type="button" className={sitterAction === "payBill" ? "on" : ""} onClick={() => setSitterAction("payBill")}>
                {t(lang, "payBill")}
              </button>
            </div>
            {sitterAction === "visit" && (
              <>
                <label>{t(lang, "sitterName")}<input value={sitterName} onChange={(e) => setSitterName(e.target.value)} /></label>
                <label>{t(lang, "sitterLevel")}
                  <select value={sitterLevel} onChange={(e) => setSitterLevel(e.target.value as SitterLevel)}>
                    {(["one_visit", "daily", "overnight"] as const).map((l) => (
                      <option key={l} value={l}>{tl(lang, l)}</option>
                    ))}
                  </select>
                </label>
                <label>{t(lang, "date")}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
                <label>{t(lang, "time")}<input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
                <label>{t(lang, "fee")}<input inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} /></label>
                <label>{t(lang, "checklist")}<input value={checklist} onChange={(e) => setChecklist(e.target.value)} /></label>
              </>
            )}
            {sitterAction === "payBill" && (
              <>
                <label>{t(lang, "sitterName")}
                  <select
                    value={paySitterId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setPaySitterId(id);
                      const row = unpaidSitters.find((s) => s.id === id);
                      if (row?.fee) setAmount(String(row.fee));
                    }}
                  >
                    {unpaidSitters.length === 0 && <option value="">{t(lang, "unpaid")} —</option>}
                    {unpaidSitters.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.sitterName} · {s.when} · {money(s.fee || 0, state.currency)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>{t(lang, "amount")}<input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
                <label>{t(lang, "date")}<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
              </>
            )}
          </>
        )}
        <div className="actions">
          <button className="pill" type="button" onClick={onClose}>{t(lang, "cancel")}</button>
          <button className="solid" type="button" onClick={() => {
            if (mode === "care") {
              const careTitle = kind === "__create__" && customKind.trim() ? customKind.trim() : title;
              addTask({
                petId,
                kind: kind === "__create__" ? "custom" : kind,
                title: careTitle,
                time,
                date,
                done: false,
                skipped: false,
              });
            }
            if (mode === "vet") addAppointment({ petId, title, clinic, date, time, reason, driver, notes: "" });
            if (mode === "expense") {
              const label = expenseKind === "__create__" && customExpense.trim()
                ? customExpense.trim()
                : title;
              addExpense({
                petId,
                kind: expenseKind === "__create__" ? "other" : expenseKind,
                label: label || t(lang, "expenseOther"),
                amount: Number(amount) || 0,
                date,
                yearly: false,
                monthsSpan: 1,
              });
            }
            if (mode === "restock") {
              const qty = Number(restock) || 0;
              if (createSupply && newSupplyName.trim()) {
                addSupply({
                  petId,
                  name: newSupplyName.trim(),
                  kind: "other",
                  unit: "pcs",
                  remaining: qty,
                  perDay: 1,
                  everyDays: 1,
                  alertDays: 7,
                  shared: false,
                });
              } else {
                const supply = state.supplies.find((s) => s.id === supplyId);
                if (supply) updateSupply(supplyId, { remaining: supply.remaining + qty });
              }
            }
            if (mode === "sitter" && sitterAction === "visit" && sitterName.trim()) {
              addSitter({
                petId,
                level: sitterLevel,
                sitterName: sitterName.trim(),
                when: `${date} ${time}`,
                checklist,
                notes: "",
                done: false,
                report: "",
                paid: false,
                fee: Number(fee) || 0,
              });
            }
            if (mode === "sitter" && sitterAction === "payBill" && paySitterId) {
              const row = state.sitters.find((s) => s.id === paySitterId);
              const paidAmount = Number(amount) || row?.fee || 0;
              updateSitter(paySitterId, { paid: true, fee: paidAmount });
              addExpense({
                petId,
                kind: "other",
                label: row ? `${row.sitterName} · ${t(lang, "payBill")}` : t(lang, "payBill"),
                amount: paidAmount,
                date,
                yearly: false,
                monthsSpan: 1,
              });
            }
            onClose();
          }}>{t(lang, "add")}</button>
        </div>
      </div>
    </div>
  );
}
