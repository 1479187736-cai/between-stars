"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { scenes, sceneKeys, sceneForTopic, sceneOrDefault, type Scene } from "@/lib/scenes";
import { getTopic, type Topic } from "@/lib/topics";
import { birthdayISO, displayBirthday, isRealDate, usesDayFirst } from "@/lib/birth-date";
import { track } from "@/lib/track";

type City = {
  id: string;
  city: string;
  country: string;
  province: string;
  latitude: number;
  longitude: number;
  timezone: string;
  label: string;
};

type PersonForm = {
  name: string;
  date: string;
  time: string;
  timeKnown: boolean;
  city: City | null;
};

const emptyPerson: PersonForm = {
  name: "",
  date: "",
  time: "",
  timeKnown: false,
  city: null,
};

const inputClass =
  "w-full border-0 border-b border-ink/20 bg-transparent px-0 py-3 font-sans text-base text-ink placeholder:text-muted/50 focus:border-wine focus:outline-none focus:ring-0";

// Keep ISO in saved drafts and API payloads. Incomplete edits stay in the input format.
function formatDateInput(raw: string, dayFirst: boolean) {
  const value = displayBirthday(raw, dayFirst);
  return birthdayISO(value, dayFirst) || value;
}

function CityField({
  id,
  label,
  value,
  onChange,
  invalid,
}: {
  id: string;
  label: string;
  value: City | null;
  onChange: (city: City | null) => void;
  invalid: boolean;
}) {
  const [query, setQuery] = useState(value?.label ?? "");
  const [results, setResults] = useState<City[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const justSelected = useRef(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value?.label) setQuery(value.label);
  }, [value?.label]);

  useEffect(() => {
    if (justSelected.current) {
      justSelected.current = false;
      return;
    }
    const q = query.trim();
    if (q.length < 2 || (value && q === value.label)) {
      setResults([]);
      setLoading(false);
      setSearchFailed(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("City lookup unavailable");
        const json = (await response.json()) as { cities?: City[] };
        if (controller.signal.aborted) return;
        setResults(json.cities ?? []);
        setHighlight(0);
      } catch {
        if (!controller.signal.aborted) {
          setResults([]);
          setSearchFailed(true);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, value]);

  useEffect(() => {
    function onDocumentClick(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocumentClick);
    return () => document.removeEventListener("mousedown", onDocumentClick);
  }, []);

  function select(city: City) {
    justSelected.current = true;
    onChange(city);
    setQuery(city.label);
    setResults([]);
    setLoading(false);
    setSearchFailed(false);
    setOpen(false);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((h) => Math.min(h + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (results[highlight]) select(results[highlight]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={boxRef} className="relative">
      <label htmlFor={id} className="text-sm font-medium text-muted">
        {label}
      </label>
      <input
        id={id}
        role="combobox"
        aria-invalid={invalid}
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-autocomplete="list"
        autoComplete="off"
        className={inputClass}
        placeholder="Start typing a city"
        value={query}
        onChange={(event) => {
          const next = event.target.value;
          setQuery(next);
          setResults([]);
          setSearchFailed(false);
          setLoading(next.trim().length >= 2);
          if (value) onChange(null);
          setOpen(true);
        }}
        onFocus={() => {
          if (query.trim().length >= 2 && !value) setOpen(true);
        }}
        onKeyDown={onKeyDown}
      />
      {value ? (
        <p className="mt-2 text-xs leading-5 text-muted" role="status">
          Local time zone · {value.timezone.replaceAll("_", " ")}
        </p>
      ) : null}

      {open && (loading || results.length > 0 || query.trim().length >= 2) ? (
        <div
          id={`${id}-listbox`}
          role="listbox"
          className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-auto border border-ink/15 bg-paper shadow-card"
        >
          {loading ? (
            <p className="px-4 py-3 text-sm text-muted">Searching…</p>
          ) : searchFailed ? (
            <p className="px-4 py-3 text-sm text-muted">City search is unavailable. Edit the city name to try again.</p>
          ) : results.length ? (
            results.map((city, index) => (
              <button
                key={city.id}
                type="button"
                role="option"
                aria-selected={index === highlight}
                onMouseEnter={() => setHighlight(index)}
                onClick={() => select(city)}
                className={clsx(
                  "block w-full px-4 py-3 text-left text-sm transition-colors",
                  index === highlight ? "bg-blush/60 text-ink" : "text-ink/80 hover:bg-blush/40",
                )}
              >
                <span className="block">{city.city}</span>
                <span className="block text-micro uppercase tracking-[0.18em] text-muted">
                  {[city.province, city.country].filter(Boolean).join(" · ")}
                </span>
              </button>
            ))
          ) : (
            <p className="px-4 py-3 text-sm text-muted">
              No match yet. Try “City, Country” or enter a nearby larger city.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}

function PersonFields({
  index,
  person,
  onChange,
  errors,
}: {
  index: 1 | 2;
  person: PersonForm;
  onChange: (person: PersonForm) => void;
  errors: Record<string, string>;
}) {
  const [dayFirst, setDayFirst] = useState(false);
  useEffect(() => setDayFirst(usesDayFirst(navigator.language)), []);
  const prefix = index === 1 ? "a" : "b";
  const label = index === 1 ? "You" : "Your person";

  return (
    <fieldset className="person-sheet min-w-0 rounded-2xl border border-ink/15 bg-paper p-5 sm:p-6 md:p-8">
      <legend className="px-2 text-micro uppercase tracking-[0.18em] text-wine">
        <span aria-hidden="true">{index === 1 ? "☼" : "☾"}</span> {label}
      </legend>

      <div className="space-y-3 sm:space-y-5">
        <div>
          <label htmlFor={`${prefix}-name`} className="text-sm font-medium text-muted">
            Nickname (optional)
          </label>
          <input
            id={`${prefix}-name`}
            className={inputClass}
            placeholder={index === 1 ? "Your nickname" : "Their nickname"}
            value={person.name}
            maxLength={40}
            onChange={(event) => onChange({ ...person, name: event.target.value })}
          />
        </div>

        <div className={clsx("grid gap-4 sm:gap-6 [&>div]:min-w-0", person.timeKnown && "min-[360px]:grid-cols-2")}>
          <div>
            <label htmlFor={`${prefix}-date`} className="text-sm font-medium text-muted">
              Birth date
            </label>
            <input
              id={`${prefix}-date`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder={dayFirst ? "DD/MM/YYYY" : "MM/DD/YYYY"}
              maxLength={10}
              className={inputClass}
              value={displayBirthday(person.date, dayFirst)}
              aria-invalid={Boolean(errors[`${prefix}Date`])}
              onChange={(event) => onChange({ ...person, date: formatDateInput(event.target.value, dayFirst) })}
            />
            {errors[`${prefix}Date`] ? <p className="mt-1.5 text-xs text-rose-800">{errors[`${prefix}Date`]}</p> : null}
          </div>

          {person.timeKnown ? (
            <div>
              <label htmlFor={`${prefix}-time`} className="text-sm font-medium text-muted">
                Birth time
              </label>
              <input
                id={`${prefix}-time`}
                type="time"
                aria-invalid={Boolean(errors[`${prefix}Time`])}
                className={inputClass}
                value={person.time}
                onChange={(event) => onChange({ ...person, time: event.target.value })}
              />
              {errors[`${prefix}Time`] ? <p className="mt-1.5 text-xs text-rose-800">{errors[`${prefix}Time`]}</p> : null}
            </div>
          ) : null}
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 shrink-0 accent-wine"
            checked={person.timeKnown}
            onChange={(event) => onChange({ ...person, timeKnown: event.target.checked })}
          />
          <span className="pt-1">I know the birth time (optional)</span>
        </label>

        <div>
          <CityField
            id={`${prefix}-city`}
            label="Birth city and country"
            value={person.city}
            invalid={Boolean(errors[`${prefix}City`])}
            onChange={(city) => onChange({ ...person, city })}
          />
          {errors[`${prefix}City`] ? <p className="mt-1.5 text-xs text-rose-800">{errors[`${prefix}City`]}</p> : null}
          {!person.city && !errors[`${prefix}City`] && (
            <p className="mt-2 text-xs leading-5 text-muted">Choose a city from the suggestions.</p>
          )}
        </div>
      </div>
    </fieldset>
  );
}

export function BirthForm() {
  const router = useRouter();
  const [a, setA] = useState<PersonForm>(emptyPerson);
  const [b, setB] = useState<PersonForm>(emptyPerson);
  const [permission, setPermission] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [navigating, startTransition] = useTransition();
  const busy = submitting || navigating;
  const [hydrated, setHydrated] = useState(false);
  const formStarted = useRef(false);
  const [scene, setScene] = useState<Scene>("curious");
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    try {
      const url = new URL(location.href);
      const params = url.searchParams;
      const linkedScene = params.has("scene") ? sceneOrDefault(params.get("scene")) : sceneForTopic(getTopic(params.get("topic")));
      setScene(linkedScene);
      const raw = sessionStorage.getItem("between-stars-form");
      const saved = raw ? JSON.parse(raw) as { a?: PersonForm; b?: PersonForm; scene?: Scene; topic?: Topic } : null;
      if (params.get("from") === "birthdays") {
        params.delete("from");
        window.history.replaceState(null, "", url);
        const quick = JSON.parse(sessionStorage.getItem("between-stars-birthdays") || "null");
        if (Array.isArray(quick?.dates) && quick.dates.length === 2 && quick.dates.every(isRealDate)) {
          const [first, second] = quick.dates as [string, string];
          if (!params.has("scene") && !params.has("topic")) setScene(sceneForTopic(getTopic(quick.topic)));
          setA(saved?.a?.date === first ? { ...emptyPerson, ...saved.a } : { ...emptyPerson, date: first });
          setB(saved?.b?.date === second ? { ...emptyPerson, ...saved.b } : { ...emptyPerson, date: second });
          return;
        }
      }
      if (saved) {
        if (!params.has("topic") && !params.has("scene")) setScene(saved.scene ? sceneOrDefault(saved.scene) : sceneForTopic(saved.topic));
        if (saved.a) setA({ ...emptyPerson, ...saved.a });
        if (saved.b) setB({ ...emptyPerson, ...saved.b });
      }
    } catch {
      // Ignore a malformed local draft.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem("between-stars-form", JSON.stringify({ a, b, scene }));
    } catch {
      // Storage can be unavailable in private mode.
    }
  }, [a, b, scene, hydrated]);

  function validationErrors() {
    const next: Record<string, string> = {};
    for (const [prefix, person] of [
      ["a", a],
      ["b", b],
    ] as const) {
      if (!person.date) next[`${prefix}Date`] = "Add a birth date.";
      else if (!isRealDate(person.date)) next[`${prefix}Date`] = "Use a real date between 1900 and today.";
      if (person.timeKnown && !person.time) next[`${prefix}Time`] = "Add a birth time or turn off the optional time field.";
      if (!person.city) next[`${prefix}City`] = "Select a birth city from the list.";
    }
    if (!permission) next.permission = "Confirm permission before sharing birth details.";
    return next;
  }

  const fieldErrors = validationErrors();
  const errors = showErrors ? fieldErrors : {};
  const message = Object.keys(errors).length ? "Check the highlighted fields and try again." : serverError;

  function payload(person: PersonForm, defaultName: string) {
    const city = person.city!;
    return {
      name: person.name.trim() || defaultName,
      date: person.date,
      time: person.timeKnown ? person.time : "12:00",
      timeKnown: person.timeKnown,
      city: city.city,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: city.timezone,
    };
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setServerError("");
    track("form_submit");
    const first = Object.keys(fieldErrors)[0];
    if (first) {
      setShowErrors(true);
      document.getElementById(first === "permission" ? first : `${first[0]}-${first.slice(1).toLowerCase()}`)?.focus();
      track("form_invalid");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          thirdPartyConsent: permission,
          scene, topic: scenes[scene].topic,
          personA: payload(a, "You"),
          personB: payload(b, "Your person"),
        }),
      });
      const json = (await response.json()) as {
        orderId?: string;
        accessToken?: string;
        error?: string;
      };
      if (!response.ok || !json.orderId || !json.accessToken) {
        track("form_error");
        setServerError(json.error || "Something went wrong. Please try again.");
        return;
      }
      startTransition(() => router.push(`/preview/${json.orderId}?token=${json.accessToken}`));
    } catch {
      track("form_error");
      setServerError("We could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      onChangeCapture={() => {
        setServerError("");
        if (!formStarted.current) {
          formStarted.current = true;
          track("form_start");
        }
      }}
      noValidate
    >
      <label className="scene-choice form-scene">Your situation
        <select value={scene} onChange={event => {
          const next = sceneOrDefault(event.target.value);
          setScene(next);
        }}>{sceneKeys.map(key => <option value={key} key={key}>{scenes[key].label}</option>)}</select>
      </label>
      <div className="grid gap-6 md:grid-cols-2 md:gap-8">
        <PersonFields index={1} person={a} onChange={setA} errors={errors} />
        <PersonFields index={2} person={b} onChange={setB} errors={errors} />
      </div>

      <label className="mt-6 flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-6">
        <input id="permission" type="checkbox" required checked={permission} className="mt-0.5 h-5 w-5 shrink-0 accent-wine"
          aria-invalid={Boolean(errors.permission)} onChange={event => setPermission(event.target.checked)} />
        <span>I have permission to use their birth details for this reading. Both sets of details go to Between Stars to calculate the charts.{" "}
          <a className="text-wine underline underline-offset-4" href="/privacy" target="_blank">Privacy policy</a>
        </span>
      </label>
      {errors.permission && <p className="text-sm text-rose-800">{errors.permission}</p>}
      {message ? (
        <div role="alert" className="mt-6 border border-wine/30 bg-blush/40 px-4 py-3 text-sm text-wine">
          {message}
        </div>
      ) : null}

      <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-6 text-muted">
          Free preview first. You only pay if you want the full report. No account required.
        </p>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center rounded-full bg-ink px-7 py-3.5 text-base font-semibold text-cream transition-colors hover:bg-wine disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {busy ? "Reading the charts…" : "See your free preview"}
        </button>
      </div>
    </form>
  );
}
