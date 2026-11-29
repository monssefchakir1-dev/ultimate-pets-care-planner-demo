import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  DEMO_ETSY_URL,
  DEMO_MAX_CHANGES,
  DEMO_STORAGE_KEY,
  loadDemoChangesLeft,
  saveDemoChangesLeft,
} from "./demo";
import {
  applyRealDateSync,
  nextPetColor,
  seedEmpty,
  todayIso,
  type Appointment,
  type CareTask,
  type Colorway,
  type Expense,
  type Pet,
  type SitterBrief,
  type State,
  type Supply,
} from "./model";

const KEY = DEMO_STORAGE_KEY;

type Store = {
  state: State;
  changesLeft: number;
  locked: boolean;
  etsyUrl: string;
  maxChanges: number;
  setOwnerName: (name: string) => void;
  setNight: (night: boolean) => void;
  setLanguage: (language: State["language"]) => void;
  setCurrency: (currency: string) => void;
  setColorway: (colorway: Colorway) => void;
  setActivePet: (id: string) => void;
  setBrowse: (year: number, month: number) => void;
  upsertPet: (pet: Pet) => void;
  addPet: () => void;
  removePet: (id: string) => void;
  markTask: (id: string, patch: Partial<Pick<CareTask, "done" | "skipped" | "note" | "doneAt" | "doneBy">>) => void;
  addTask: (task: Omit<CareTask, "id">) => void;
  updateTask: (id: string, patch: Partial<CareTask>) => void;
  removeTask: (id: string) => void;
  addAppointment: (appt: Omit<Appointment, "id">) => void;
  updateAppointment: (id: string, patch: Partial<Appointment>) => void;
  removeAppointment: (id: string) => void;
  updateSupply: (id: string, patch: Partial<Supply>) => void;
  addSupply: (supply: Omit<Supply, "id">) => void;
  removeSupply: (id: string) => void;
  addExpense: (expense: Omit<Expense, "id">) => void;
  updateExpense: (id: string, patch: Partial<Expense>) => void;
  removeExpense: (id: string) => void;
  updateSitter: (id: string, patch: Partial<SitterBrief>) => void;
  addSitter: (brief: Omit<SitterBrief, "id">) => void;
  removeSitter: (id: string) => void;
  restore: (next: State) => void;
  reset: () => void;
};

const Ctx = createContext<Store | null>(null);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seedEmpty();
    const saved = JSON.parse(raw) as Partial<State>;
    const base = seedEmpty();
    return {
      ...base,
      ...saved,
      colorway: saved.colorway ?? "olive",
      language: saved.language ?? "en",
      pets: Array.isArray(saved.pets) && saved.pets.length
        ? saved.pets.map((p, i) => ({
            ...p,
            color: typeof p.color === "string" && p.color ? p.color : nextPetColor(saved.pets!.slice(0, i)),
            photo: typeof p.photo === "string" && p.photo.length > 0 && p.photo.length < 400_000 ? p.photo : "",
          }))
        : base.pets,
      tasks: Array.isArray(saved.tasks) ? saved.tasks : base.tasks,
      appointments: Array.isArray(saved.appointments) ? saved.appointments : base.appointments,
      supplies: Array.isArray(saved.supplies) ? saved.supplies : base.supplies,
      expenses: Array.isArray(saved.expenses) ? saved.expenses : base.expenses,
      sitters: Array.isArray(saved.sitters)
        ? saved.sitters.map((s) => ({
            ...s,
            paid: Boolean((s as { paid?: boolean }).paid),
            fee: typeof (s as { fee?: number }).fee === "number" ? (s as { fee: number }).fee : 0,
          }))
        : base.sitters,
      activePetId: saved.activePetId ?? base.activePetId,
      suppliesTickDate: typeof (saved as { suppliesTickDate?: string }).suppliesTickDate === "string"
        ? (saved as { suppliesTickDate: string }).suppliesTickDate
        : "",
      browseYear: typeof saved.browseYear === "number" ? saved.browseYear : base.browseYear,
      browseMonth: typeof saved.browseMonth === "number" ? saved.browseMonth : base.browseMonth,
    };
  } catch {
    return seedEmpty();
  }
}

export function PetProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => applyRealDateSync(load()));
  const [changesLeft, setChangesLeft] = useState(loadDemoChangesLeft);
  const fieldTimers = useRef<Record<string, number>>({});
  const changesRef = useRef(changesLeft);
  changesRef.current = changesLeft;

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      try {
        const slim = {
          ...state,
          pets: state.pets.map((p) => ({ ...p, photo: p.photo && p.photo.length > 200_000 ? "" : p.photo })),
        };
        localStorage.setItem(KEY, JSON.stringify(slim));
      } catch {
        /* keep in-memory */
      }
    }
  }, [state]);

  useEffect(() => {
    const sync = () => setState((s) => applyRealDateSync(s));
    sync();
    const id = window.setInterval(sync, 60_000);
    const onFocus = () => sync();
    const onVis = () => {
      if (!document.hidden) sync();
    };
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const locked = changesLeft <= 0;

  const burnInstant = useCallback(() => {
    if (changesRef.current <= 0) return false;
    setChangesLeft((current) => {
      if (current <= 0) return 0;
      const next = current - 1;
      saveDemoChangesLeft(next);
      return next;
    });
    return true;
  }, []);

  const burnField = useCallback((field: string) => {
    if (changesRef.current <= 0) return false;
    window.clearTimeout(fieldTimers.current[field]);
    fieldTimers.current[field] = window.setTimeout(() => {
      setChangesLeft((current) => {
        if (current <= 0) return 0;
        const next = current - 1;
        saveDemoChangesLeft(next);
        return next;
      });
    }, 500);
    return true;
  }, []);

  const run = (fn: () => void) => {
    if (!burnInstant()) return;
    fn();
  };

  const runField = (field: string, fn: () => void) => {
    if (changesRef.current <= 0) return;
    burnField(field);
    fn();
  };

  const store: Store = {
    state,
    changesLeft,
    locked,
    etsyUrl: DEMO_ETSY_URL,
    maxChanges: DEMO_MAX_CHANGES,

    setOwnerName: (ownerName) => runField("ownerName", () => setState((s) => ({ ...s, ownerName }))),
    setNight: (night) => run(() => setState((s) => ({ ...s, night }))),
    setLanguage: (language) => run(() => setState((s) => ({ ...s, language }))),
    setCurrency: (currency) => runField("currency", () => setState((s) => ({ ...s, currency }))),
    setColorway: (colorway) => run(() => setState((s) => ({ ...s, colorway }))),
    setActivePet: (activePetId) => setState((s) => ({ ...s, activePetId })),
    setBrowse: (browseYear, browseMonth) => setState((s) => ({ ...s, browseYear, browseMonth })),
    upsertPet: (pet) =>
      run(() =>
        setState((s) => {
          const exists = s.pets.some((p) => p.id === pet.id);
          return {
            ...s,
            pets: exists ? s.pets.map((p) => (p.id === pet.id ? pet : p)) : [...s.pets, pet],
            activePetId: pet.id,
          };
        }),
      ),
    addPet: () =>
      run(() =>
        setState((s) => {
          const color = nextPetColor(s.pets);
          const pet: Pet = {
            id: crypto.randomUUID(),
            name: `Pet ${s.pets.length + 1}`,
            species: "dog",
            breed: "",
            photo: "",
            color,
            birthYear: new Date().getFullYear() - 2,
            weightKg: 10,
            sex: "",
            microchip: "",
            healthIssues: "",
            allergies: "",
            medications: "",
            vetName: "",
            vetPhone: "",
            vetAddress: "",
            ownerName: s.ownerName,
            ownerPhone: "",
            emergencyName: "",
            emergencyPhone: "",
            avoid: "",
            ifChanges: "",
            gearNotes: "",
            habits: "",
          };
          return { ...s, pets: [...s.pets, pet], activePetId: pet.id };
        }),
      ),
    removePet: (id) =>
      run(() =>
        setState((s) => {
          const pets = s.pets.filter((p) => p.id !== id);
          return {
            ...s,
            pets,
            activePetId: pets[0]?.id ?? "",
            tasks: s.tasks.filter((t) => t.petId !== id),
            appointments: s.appointments.filter((a) => a.petId !== id),
            supplies: s.supplies.filter((x) => x.petId !== id),
            expenses: s.expenses.filter((e) => e.petId !== id),
            sitters: s.sitters.filter((x) => x.petId !== id),
          };
        }),
      ),
    markTask: (id, patch) =>
      run(() =>
        setState((s) => ({
          ...s,
          tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),
      ),
    addTask: (task) => run(() => setState((s) => ({ ...s, tasks: [...s.tasks, { ...task, id: crypto.randomUUID() }] }))),
    updateTask: (id, patch) =>
      run(() => setState((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) }))),
    removeTask: (id) => run(() => setState((s) => ({ ...s, tasks: s.tasks.filter((t) => t.id !== id) }))),
    addAppointment: (appt) =>
      run(() => setState((s) => ({ ...s, appointments: [...s.appointments, { ...appt, id: crypto.randomUUID() }] }))),
    updateAppointment: (id, patch) =>
      run(() =>
        setState((s) => ({
          ...s,
          appointments: s.appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        })),
      ),
    removeAppointment: (id) =>
      run(() => setState((s) => ({ ...s, appointments: s.appointments.filter((a) => a.id !== id) }))),
    updateSupply: (id, patch) =>
      run(() =>
        setState((s) => ({
          ...s,
          supplies: s.supplies.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),
      ),
    addSupply: (supply) =>
      run(() => setState((s) => ({ ...s, supplies: [...s.supplies, { ...supply, id: crypto.randomUUID() }] }))),
    removeSupply: (id) => run(() => setState((s) => ({ ...s, supplies: s.supplies.filter((x) => x.id !== id) }))),
    addExpense: (expense) =>
      run(() => setState((s) => ({ ...s, expenses: [...s.expenses, { ...expense, id: crypto.randomUUID() }] }))),
    updateExpense: (id, patch) =>
      run(() =>
        setState((s) => ({
          ...s,
          expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        })),
      ),
    removeExpense: (id) => run(() => setState((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) }))),
    updateSitter: (id, patch) =>
      run(() =>
        setState((s) => ({
          ...s,
          sitters: s.sitters.map((x) => (x.id === id ? { ...x, ...patch } : x)),
        })),
      ),
    addSitter: (brief) =>
      run(() => setState((s) => ({ ...s, sitters: [...s.sitters, { ...brief, id: crypto.randomUUID() }] }))),
    removeSitter: (id) => run(() => setState((s) => ({ ...s, sitters: s.sitters.filter((x) => x.id !== id) }))),
    restore: (next) => run(() => setState({ ...seedEmpty(), ...next, colorway: next.colorway ?? "olive" })),
    reset: () => run(() => setState(seedEmpty())),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function usePets() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePets outside provider");
  return ctx;
}

export function ensureTodayTasks(state: State): CareTask[] {
  const date = todayIso();
  return state.tasks.filter((t) => t.date === date);
}
