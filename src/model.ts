export type Species = "dog" | "cat" | "other";
export type Urgency = "soon" | "later";
export type CareKind = "meal" | "water" | "walk" | "litter" | "play" | "brush" | "meds" | "custom";
export type SupplyKind = "food_dry" | "food_wet" | "litter" | "treats" | "meds" | "other";
export type ExpenseKind = "food" | "hygiene" | "vet" | "insurance" | "grooming" | "other";
export type SitterLevel = "one_visit" | "daily" | "overnight";
export type Colorway = "olive" | "moss" | "sand" | "terracotta" | "eucalyptus" | "clay";

export const COLORWAYS: { id: Colorway; label: string; accent: string }[] = [
  { id: "olive", label: "Olive", accent: "#5C6B3A" },
  { id: "moss", label: "Moss", accent: "#6F8F5A" },
  { id: "sand", label: "Sand", accent: "#C4A574" },
  { id: "terracotta", label: "Terra", accent: "#B5673D" },
  { id: "eucalyptus", label: "Euca", accent: "#5F8A78" },
  { id: "clay", label: "Clay", accent: "#8B6F4E" },
];

export const CARE_CHIP: Record<CareKind | "vet" | "sitter", string> = {
  meal: "#5C6B3A",
  water: "#6D8F9A",
  walk: "#B5673D",
  litter: "#C4A574",
  play: "#6F8F5A",
  brush: "#8B6F4E",
  meds: "#9A5B6E",
  custom: "#7A7A5C",
  vet: "#8B4E3A",
  sitter: "#5F8A78",
};

export const PET_ACCENTS = ["#5C6B3A", "#6F8F5A", "#C4A574", "#B5673D", "#5F8A78", "#8B6F4E"] as const;

export type Pet = {
  id: string;
  name: string;
  species: Species;
  breed: string;
  photo: string;
  /** Accent color for this pet’s chip / avatar ring */
  color: string;
  birthYear: number;
  weightKg: number;
  sex: string;
  microchip: string;
  healthIssues: string;
  allergies: string;
  medications: string;
  vetName: string;
  vetPhone: string;
  vetAddress: string;
  ownerName: string;
  ownerPhone: string;
  emergencyName: string;
  emergencyPhone: string;
  avoid: string;
  ifChanges: string;
  gearNotes: string;
  habits: string;
};

export function nextPetColor(existing: Pet[]) {
  return PET_ACCENTS[existing.length % PET_ACCENTS.length];
}

export type CareTask = {
  id: string;
  petId: string;
  kind: CareKind;
  title: string;
  time: string;
  done: boolean;
  skipped: boolean;
  doneAt?: string;
  doneBy?: string;
  note?: string;
  date: string;
};

export type Appointment = {
  id: string;
  petId: string;
  title: string;
  clinic: string;
  date: string;
  time: string;
  reason: string;
  driver: string;
  notes: string;
};

export type Supply = {
  id: string;
  petId: string;
  name: string;
  kind: SupplyKind;
  unit: string;
  remaining: number;
  perDay: number;
  everyDays: number;
  alertDays: number;
  shared: boolean;
};

export type Expense = {
  id: string;
  petId: string;
  kind: ExpenseKind;
  label: string;
  amount: number;
  date: string;
  yearly: boolean;
  monthsSpan: number;
};

export type SitterBrief = {
  id: string;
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
};

export type State = {
  ownerName: string;
  night: boolean;
  language: "en" | "fr" | "de" | "es" | "ar";
  currency: string;
  colorway: Colorway;
  pets: Pet[];
  activePetId: string;
  tasks: CareTask[];
  appointments: Appointment[];
  supplies: Supply[];
  expenses: Expense[];
  sitters: SitterBrief[];
  browseYear: number;
  browseMonth: number;
  /** Last local calendar day supplies were auto-consumed for (YYYY-MM-DD). */
  suppliesTickDate: string;
};

/** Live device date — always reads the computer/tablet clock. */
export const TODAY = {
  get year() {
    return new Date().getFullYear();
  },
  get month() {
    return new Date().getMonth() + 1;
  },
  get day() {
    return new Date().getDate();
  },
};

export function isoDate(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function todayIso() {
  return isoDate(TODAY.year, TODAY.month, TODAY.day);
}

/** "07:30" → "7:30 AM" */
export function formatAmPm(time: string): string {
  const m = time.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!m) return time;
  const h24 = Number(m[1]);
  const min = m[2];
  if (!Number.isFinite(h24) || h24 < 0 || h24 > 23) return time;
  const suffix = h24 < 12 ? "AM" : "PM";
  const h12 = h24 % 12 || 12;
  return `${h12}:${min} ${suffix}`;
}

/** "2026-11-25" → "25/11/26" */
export function formatDisplayDate(iso: string): string {
  const [y, mo, d] = iso.split("-");
  if (!y || !mo || !d) return iso;
  return `${d}/${mo}/${y.slice(2)}`;
}

export function formatDateTime(iso: string, time: string): string {
  return `${formatDisplayDate(iso)} · ${formatAmPm(time)}`;
}

/** Sort key: earlier date+time first */
export function dateTimeSortKey(date: string, time: string): string {
  const t = time.trim().match(/^(\d{1,2}):(\d{2})/);
  const hh = t ? String(Number(t[1])).padStart(2, "0") : "99";
  const mm = t ? t[2] : "99";
  return `${date}T${hh}:${mm}`;
}

export function parseIso(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysIso(iso: string, days: number) {
  const d = parseIso(iso);
  d.setDate(d.getDate() + days);
  return isoDate(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

export function daysBetweenIso(from: string, to: string) {
  const a = parseIso(from).getTime();
  const b = parseIso(to).getTime();
  return Math.max(0, Math.round((b - a) / 86400000));
}

export function dailyUse(supply: Supply) {
  if (supply.everyDays > 1) return supply.perDay / supply.everyDays;
  return supply.perDay;
}

/** Apply real-date sync: auto-consume supplies, roll Today tasks, snap calendar month. */
export function applyRealDateSync(state: State): State {
  const today = todayIso();
  let next: State = state;
  let changed = false;

  const touch = (patch: Partial<State> | ((s: State) => State)) => {
    next = typeof patch === "function" ? patch(next) : { ...next, ...patch };
    changed = true;
  };

  const lastTick = state.suppliesTickDate;
  if (!lastTick) {
    touch({ suppliesTickDate: today, browseYear: TODAY.year, browseMonth: TODAY.month });
  } else if (lastTick < today) {
    const elapsed = daysBetweenIso(lastTick, today);
    touch({
      suppliesTickDate: today,
      browseYear: TODAY.year,
      browseMonth: TODAY.month,
      supplies: next.supplies.map((s) => {
        const use = dailyUse(s) * elapsed;
        const remaining = Math.max(0, Math.round((s.remaining - use) * 1000) / 1000);
        return { ...s, remaining };
      }),
    });
  } else if (next.browseYear !== TODAY.year || next.browseMonth !== TODAY.month) {
    // Keep calendar on the real month when opening / after midnight if still on "current" follow.
    // Only auto-correct when tick is already today (same session month rollover).
    if (lastTick === today) {
      /* leave browse if user navigated within the same day */
    }
  }

  const hasTodayTasks = next.tasks.some((t) => t.date === today);
  if (!hasTodayTasks) {
    const prevDates = [...new Set(next.tasks.map((t) => t.date))].filter((d) => d < today).sort();
    const prev = prevDates[prevDates.length - 1];
    const templates = prev ? next.tasks.filter((t) => t.date === prev && t.petId) : [];
    if (templates.length) {
      touch({
        tasks: [
          ...next.tasks,
          ...templates.map((t) => ({
            ...t,
            id: crypto.randomUUID(),
            date: today,
            done: false,
            skipped: false,
            doneAt: undefined,
            doneBy: undefined,
            note: undefined,
          })),
        ],
      });
    }
  }

  return changed ? next : state;
}

export function money(n: number, currency = "USD") {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);
  } catch {
    return `$${Math.round(n)}`;
  }
}

export function daysLeft(supply: Supply) {
  if (supply.remaining <= 0) return 0;
  const use = supply.everyDays > 1 ? supply.perDay / supply.everyDays : supply.perDay;
  if (use <= 0) return 999;
  return Math.floor(supply.remaining / use);
}

export function ageYears(birthYear: number) {
  return Math.max(0, TODAY.year - (birthYear || TODAY.year));
}

/** Full planner sample — filled like a real US pet household. */
export function seed(): State {
  const buddy: Pet = {
    id: "pet-buddy",
    name: "Buddy",
    species: "dog",
    breed: "Labrador Retriever",
    photo: "",
    color: PET_ACCENTS[0],
    birthYear: 2019,
    weightKg: 29,
    sex: "Male · neutered",
    microchip: "985112007834521",
    healthIssues: "Mild hip stiffness in cold weather",
    allergies: "Chicken (switches to salmon kibble)",
    medications: "Dasuquin joint chew · 1 with breakfast",
    vetName: "Dr. Sarah Nguyen",
    vetPhone: "(512) 555-0148",
    vetAddress: "Westside Animal Hospital, 2401 Barton Springs Rd, Austin, TX",
    ownerName: "Jessica Martinez",
    ownerPhone: "(512) 555-0192",
    emergencyName: "Mike Martinez (husband)",
    emergencyPhone: "(512) 555-0174",
    avoid: "No off-leash near the busy street — Buddy will chase squirrels.",
    ifChanges: "If walks get skipped, he’s restless at night. Extra puzzle toy helps.",
    gearNotes: "Ruffwear harness by the door · leash on the hook · bags in the side pouch · Conga in the mudroom",
    habits: "Morning loop at Zilker · Dinner at 6 · Loves the backyard hose in summer",
  };
  const luna: Pet = {
    id: "pet-luna",
    name: "Luna",
    species: "cat",
    breed: "Domestic Shorthair",
    photo: "",
    color: PET_ACCENTS[1],
    birthYear: 2021,
    weightKg: 4.2,
    sex: "Female · spayed",
    microchip: "985112009102334",
    healthIssues: "",
    allergies: "None",
    medications: "",
    vetName: "Dr. Sarah Nguyen",
    vetPhone: "(512) 555-0148",
    vetAddress: "Westside Animal Hospital, 2401 Barton Springs Rd, Austin, TX",
    ownerName: "Jessica Martinez",
    ownerPhone: "(512) 555-0192",
    emergencyName: "Mike Martinez (husband)",
    emergencyPhone: "(512) 555-0174",
    avoid: "Keep the balcony door screened — Luna bolts for birds.",
    ifChanges: "If litter isn’t scooped, she pees next to the box. Scoop morning + night.",
    gearNotes: "Litter in the hall closet · wet food in the fridge · wand toys in the basket",
    habits: "Window perch mornings · wet food at 7am and 7pm · Zoomies around 9pm",
  };
  const date = todayIso();
  const y = TODAY.year;
  const m = TODAY.month;
  const prev = Math.max(1, m - 1);
  return {
    ownerName: "Jessica Martinez",
    night: false,
    language: "en",
    currency: "USD",
    colorway: "olive",
    pets: [buddy, luna],
    activePetId: buddy.id,
    tasks: [
      { id: "t1", petId: buddy.id, kind: "meal", title: "Breakfast", time: "07:00", done: true, skipped: false, doneAt: "06:55", doneBy: "Jessica", date, note: "With joint chew" },
      { id: "t2", petId: buddy.id, kind: "walk", title: "Morning walk", time: "07:30", done: true, skipped: false, doneAt: "07:45", doneBy: "Mike", date },
      { id: "t3", petId: luna.id, kind: "meal", title: "Wet food", time: "07:00", done: true, skipped: false, doneAt: "07:05", doneBy: "Jessica", date },
      { id: "t4", petId: luna.id, kind: "litter", title: "Scoop litter", time: "08:00", done: false, skipped: false, date },
      { id: "t5", petId: buddy.id, kind: "water", title: "Fresh water", time: "12:00", done: false, skipped: false, date },
      { id: "t6", petId: buddy.id, kind: "meal", title: "Dinner", time: "18:00", done: false, skipped: false, date },
      { id: "t7", petId: buddy.id, kind: "walk", title: "Evening walk", time: "19:00", done: false, skipped: false, date },
      { id: "t8", petId: luna.id, kind: "meal", title: "Wet food", time: "19:00", done: false, skipped: false, date },
      { id: "t9", petId: buddy.id, kind: "play", title: "Fetch in the yard", time: "17:30", done: false, skipped: false, date },
    ],
    appointments: [
      {
        id: "a1",
        petId: buddy.id,
        title: "Annual checkup + vaccines",
        clinic: "Westside Animal Hospital",
        date: isoDate(y, m, Math.min(28, TODAY.day + 4)),
        time: "10:30",
        reason: "DHPP booster · heartworm test · nail trim",
        driver: "Jessica Martinez",
        notes: "Bring Banfield chart + stool sample",
      },
      {
        id: "a2",
        petId: luna.id,
        title: "Dental cleaning consult",
        clinic: "Westside Animal Hospital",
        date: isoDate(y, m, Math.min(28, TODAY.day + 11)),
        time: "14:00",
        reason: "Mild tartar on back teeth",
        driver: "Mike Martinez",
        notes: "Fasting if they schedule the same day",
      },
    ],
    supplies: [
      { id: "s1", petId: buddy.id, name: "Purina Pro Plan (salmon)", kind: "food_dry", unit: "lb", remaining: 12, perDay: 1.2, everyDays: 1, alertDays: 7, shared: false },
      { id: "s2", petId: buddy.id, name: "Training treats", kind: "treats", unit: "pcs", remaining: 28, perDay: 6, everyDays: 1, alertDays: 5, shared: false },
      { id: "s3", petId: buddy.id, name: "Poop bags", kind: "other", unit: "rolls", remaining: 1, perDay: 1, everyDays: 5, alertDays: 7, shared: false },
      { id: "s4", petId: luna.id, name: "Fancy Feast cans", kind: "food_wet", unit: "cans", remaining: 9, perDay: 2, everyDays: 1, alertDays: 5, shared: false },
      { id: "s5", petId: luna.id, name: "Clumping litter", kind: "litter", unit: "lb", remaining: 8, perDay: 0.4, everyDays: 1, alertDays: 7, shared: false },
    ],
    expenses: [
      { id: "e1", petId: buddy.id, kind: "insurance", label: "Healthy Paws insurance", amount: 52, date: isoDate(y, 1, 3), yearly: false, monthsSpan: 1 },
      { id: "e2", petId: buddy.id, kind: "food", label: "Chewy — Pro Plan bag", amount: 64, date: isoDate(y, prev, 6), yearly: false, monthsSpan: 1 },
      { id: "e3", petId: luna.id, kind: "food", label: "Chewy — Fancy Feast case", amount: 38, date: isoDate(y, prev, 6), yearly: false, monthsSpan: 1 },
      { id: "e4", petId: buddy.id, kind: "vet", label: "Banfield wellness visit", amount: 89, date: isoDate(y, prev, 14), yearly: false, monthsSpan: 1 },
      { id: "e5", petId: buddy.id, kind: "grooming", label: "Petco bath & brush", amount: 55, date: isoDate(y, prev, 22), yearly: false, monthsSpan: 1 },
      { id: "e6", petId: buddy.id, kind: "other", label: "Rover — weekend sitter", amount: 120, date: isoDate(y, prev, 26), yearly: false, monthsSpan: 1 },
      { id: "e7", petId: buddy.id, kind: "food", label: "Chewy autoship (Buddy)", amount: 64, date: isoDate(y, m, 2), yearly: false, monthsSpan: 1 },
      { id: "e8", petId: luna.id, kind: "hygiene", label: "Arm & Hammer litter", amount: 22, date: isoDate(y, m, 5), yearly: false, monthsSpan: 1 },
    ],
    sitters: [
      {
        id: "sit1",
        petId: buddy.id,
        level: "one_visit",
        sitterName: "Kayla Thompson",
        when: `${isoDate(y, m, Math.min(28, TODAY.day + 2))} 18:00`,
        checklist: "Dinner · fresh water · 20-min walk · wipe paws · lock backyard gate",
        notes: "Buddy pulls at the start — use the front-clip harness. Luna stays indoors.",
        done: false,
        report: "",
        paid: false,
        fee: 35,
      },
      {
        id: "sit2",
        petId: buddy.id,
        level: "daily",
        sitterName: "Emma Brooks",
        when: `${isoDate(y, m, Math.min(28, TODAY.day + 8))} 08:00`,
        checklist: "Breakfast both pets · litter scoop · mid-day walk for Buddy · refill water fountain",
        notes: "We’ll be in Dallas for a wedding — house key under the ceramic frog.",
        done: false,
        report: "",
        paid: true,
        fee: 75,
      },
    ],
    browseYear: y,
    browseMonth: m,
    suppliesTickDate: date,
  };
}

/** Demo starter — empty so buyers try the app themselves. */
export function seedEmpty(): State {
  const pet: Pet = {
    id: "pet-starter",
    name: "",
    species: "dog",
    breed: "",
    photo: "",
    color: PET_ACCENTS[0],
    birthYear: TODAY.year - 2,
    weightKg: 0,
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
  const date = todayIso();
  return {
    ownerName: "",
    night: false,
    language: "en",
    currency: "USD",
    colorway: "olive",
    pets: [pet],
    activePetId: pet.id,
    tasks: [],
    appointments: [],
    supplies: [],
    expenses: [],
    sitters: [],
    browseYear: TODAY.year,
    browseMonth: TODAY.month,
    suppliesTickDate: date,
  };
}

export type ComingItem = {
  id: string;
  label: string;
  detail: string;
  subKey: "buyMoreSoon" | "notMarked" | "plain";
  subPlain?: string;
  urgency: Urgency;
  petName: string;
  sortKey?: string;
};

export function comingUp(state: State): ComingItem[] {
  const items: ComingItem[] = [];
  const today = todayIso();
  for (const supply of state.supplies) {
    const left = daysLeft(supply);
    if (left <= supply.alertDays) {
      const pet = state.pets.find((p) => p.id === supply.petId);
      items.push({
        id: `sup-${supply.id}`,
        label: supply.name,
        detail: `~${left}`,
        subKey: "buyMoreSoon",
        urgency: left <= 3 ? "soon" : "later",
        petName: pet?.name ?? "Pet",
        sortKey: `sup-${String(left).padStart(3, "0")}`,
      });
    }
  }
  for (const appt of state.appointments) {
    const pet = state.pets.find((p) => p.id === appt.petId);
    const diff = Math.ceil((new Date(appt.date).getTime() - new Date(today).getTime()) / 86400000);
    if (diff >= 0 && diff <= 14) {
      items.push({
        id: `appt-${appt.id}`,
        label: appt.title,
        detail: formatDateTime(appt.date, appt.time),
        subKey: "plain",
        subPlain: appt.clinic || appt.reason,
        urgency: diff <= 3 ? "soon" : "later",
        petName: pet?.name ?? "Pet",
        sortKey: dateTimeSortKey(appt.date, appt.time),
      });
    }
  }
  const openTasks = state.tasks
    .filter((t) => t.date === today && !t.done && !t.skipped)
    .slice()
    .sort((a, b) => dateTimeSortKey(a.date, a.time).localeCompare(dateTimeSortKey(b.date, b.time)));
  for (const task of openTasks) {
    const pet = state.pets.find((p) => p.id === task.petId);
    const hour = Number(task.time.slice(0, 2));
    items.push({
      id: `task-${task.id}`,
      label: task.title,
      detail: formatDateTime(task.date, task.time),
      subKey: "notMarked",
      urgency: hour <= new Date().getHours() + 2 ? "soon" : "later",
      petName: pet?.name ?? "Pet",
      sortKey: dateTimeSortKey(task.date, task.time),
    });
  }
  return items.sort((a, b) => {
    if (a.urgency !== b.urgency) return a.urgency === "soon" ? -1 : 1;
    return (a.sortKey || "").localeCompare(b.sortKey || "");
  });
}

function emptyKindTotals(): Record<ExpenseKind, number> {
  return { food: 0, hygiene: 0, vet: 0, insurance: 0, grooming: 0, other: 0 };
}

/** This calendar month only — full amounts, resets when the next month starts. */
export function monthlyBudget(state: State, petId?: string, year = TODAY.year, month = TODAY.month) {
  const byKind = emptyKindTotals();
  const rows = state.expenses.filter((e) => {
    if (petId && e.petId !== petId) return false;
    const [y, m] = e.date.split("-").map(Number);
    return y === year && m === month;
  });
  for (const e of rows) byKind[e.kind] += e.amount;
  const total = Object.values(byKind).reduce((a, b) => a + b, 0);
  return { byKind, total };
}

export type MonthBreakdownLine = { id: string; label: string; kind: ExpenseKind; amount: number; date: string };

/** Details for one month — used when a yearly bar is clicked. */
export function monthExpenseBreakdown(state: State, year: number, month: number, petId?: string) {
  const byKind = emptyKindTotals();
  const lines: MonthBreakdownLine[] = [];
  for (const e of state.expenses) {
    if (petId && e.petId !== petId) continue;
    const [y, m] = e.date.split("-").map(Number);
    if (y !== year || m !== month) continue;
    byKind[e.kind] += e.amount;
    lines.push({ id: e.id, label: e.label, kind: e.kind, amount: e.amount, date: e.date });
  }
  const total = Object.values(byKind).reduce((a, b) => a + b, 0);
  return { byKind, lines, total };
}

/**
 * Bars for the year: each month’s real spend (full amount on its date).
 * Months after the current one stay empty until we reach them.
 * Closed months (before current) are “saved”; current month keeps growing, then resets next month.
 */
export function yearlyBudgetByMonth(state: State, year: number, petId?: string) {
  const months = Array.from({ length: 12 }, () => 0);
  const rows = state.expenses.filter((e) => !petId || e.petId === petId);
  for (const e of rows) {
    const [y, m] = e.date.split("-").map(Number);
    if (y === year && m >= 1 && m <= 12) months[m - 1] += e.amount;
  }
  const visibleThrough = year < TODAY.year ? 12 : year > TODAY.year ? 0 : TODAY.month;
  const total = months.slice(0, visibleThrough).reduce((a, b) => a + b, 0);
  const peak = Math.max(...months.slice(0, Math.max(visibleThrough, 1)), 1);
  return { months, total, peak, visibleThrough, currentMonth: TODAY.month };
}
