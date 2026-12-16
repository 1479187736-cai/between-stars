"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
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
  time: "12:00",
  timeKnown: true,
  city: null,
};

const inputClass =
  "w-full border-0 border-b border-ink/20 bg-transparent px-0 py-3 font-sans text-base text-ink placeholder:text-muted/50 focus:border-wine focus:outline-none focus:ring-0";

// A plain text field keeps the placeholder in English on every browser: a
// native date input renders "年/月/日" for visitors whose browser is Chinese.
function formatDateInput(raw: string) {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)].filter(Boolean).join("-");
}

function isRealDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day &&
    year >= 1900 &&
    parsed.getTime() <= Date.now()
  );
}

function CityField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: City | null;
  onChange: (city: City | null) => void;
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
      <label htmlFor={id} className="text-micro uppercase tracking-[0.18em] text-muted">
        {label}
      </label>
      <input
        id={id}
        role="combobox"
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
        <p className="mt-2 text-micro uppercase tracking-[0.18em] text-wine">
          {value.timezone.replace("_", " ")}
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
              No match yet. Try “City, Country” or the nearest larger city.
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
  const prefix = index === 1 ? "a" : "b";
  const label = index === 1 ? "First person" : "Second person";

  return (
    <fieldset className="min-w-0 border border-ink/15 bg-paper p-4 sm:p-6 md:p-8">
      <legend className="px-2 text-micro uppercase tracking-[0.18em] text-wine">
        0{index} · {label}
      </legend>

      <div className="space-y-4 sm:space-y-6">
        <div>
          <label htmlFor={`${prefix}-name`} className="text-micro uppercase tracking-[0.18em] text-muted">
            Name or nickname
          </label>
          <input
            id={`${prefix}-name`}
            className={inputClass}
            placeholder="How should we call them?"
            value={person.name}
            maxLength={40}
            aria-invalid={Boolean(errors[`${prefix}Name`])}
            onChange={(event) => onChange({ ...person, name: event.target.value })}
          />
          {errors[`${prefix}Name`] ? <p className="mt-1.5 text-xs text-wine">{errors[`${prefix}Name`]}</p> : null}
        </div>

        <div className="grid gap-4 min-[360px]:grid-cols-2 sm:gap-6 [&>div]:min-w-0">
          <div>
            <label htmlFor={`${prefix}-date`} className="text-micro uppercase tracking-[0.18em] text-muted">
              Birth date
            </label>
            <input
              id={`${prefix}-date`}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="YYYY-MM-DD"
              maxLength={10}
              className={inputClass}
              value={person.date}
              aria-invalid={Boolean(errors[`${prefix}Date`])}
              onChange={(event) => onChange({ ...person, date: formatDateInput(event.target.value) })}
            />
            {errors[`${prefix}Date`] ? <p className="mt-1.5 text-xs text-wine">{errors[`${prefix}Date`]}</p> : null}
          </div>

          <div>
            <label htmlFor={`${prefix}-time`} className="text-micro uppercase tracking-[0.18em] text-muted">
              Birth time
            </label>
            <input
              id={`${prefix}-time`}
              type="time"
              className={clsx(inputClass, !person.timeKnown && "text-muted/40")}
              value={person.timeKnown ? person.time : "12:00"}
              disabled={!person.timeKnown}
              onChange={(event) => onChange({ ...person, time: event.target.value })}
            />
            {errors[`${prefix}Time`] ? <p className="mt-1.5 text-xs text-wine">{errors[`${prefix}Time`]}</p> : null}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 shrink-0 accent-wine"
            checked={!person.timeKnown}
            onChange={(event) => onChange({ ...person, timeKnown: !event.target.checked })}
          />
          <span>
            I don&apos;t know the birth time
            <span className="mt-1 block text-xs leading-5 text-muted/80">
              We&apos;ll use noon as a neutral placeholder and check the full day. Rising signs and other
              time-sensitive details will be clearly limited.
            </span>
          </span>
        </label>

        <div>
          <CityField
            id={`${prefix}-city`}
            label="Birth city and country"
            value={person.city}
            onChange={(city) => onChange({ ...person, city })}
          />
          {errors[`${prefix}City`] ? <p className="mt-1.5 text-xs text-wine">{errors[`${prefix}City`]}</p> : null}
          <p className="mt-2 text-micro leading-5 text-muted/80">
            Search and select a city. We calculate the coordinates and the historical time zone for you.
          </p>
        </div>
      </div>
    </fieldset>
  );
}

export function BirthForm() {
  const router = useRouter();
  const [a, setA] = useState<PersonForm>(emptyPerson);
  const [b, setB] = useState<PersonForm>(emptyPerson);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const formStarted = useRef(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("between-stars-form");
      if (raw) {
        const saved = JSON.parse(raw) as { a?: PersonForm; b?: PersonForm };
        if (saved.a) setA(saved.a);
        if (saved.b) setB(saved.b);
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
      sessionStorage.setItem("between-stars-form", JSON.stringify({ a, b }));
    } catch {
      // Storage can be unavailable in private mode.
    }
  }, [a, b, hydrated]);

  function validate() {
    const next: Record<string, string> = {};
    for (const [prefix, person] of [
      ["a", a],
      ["b", b],
    ] as const) {
      if (!person.name.trim()) next[`${prefix}Name`] = "Add a name or nickname.";
      if (!person.date) next[`${prefix}Date`] = "Add a birth date.";
      else if (!isRealDate(person.date)) next[`${prefix}Date`] = "Use a real date between 1900 and today.";
      if (person.timeKnown && !person.time) next[`${prefix}Time`] = "Add a birth time, or check the box below.";
      if (!person.city) next[`${prefix}City`] = "Select a birth city from the list.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function payload(person: PersonForm) {
    const city = person.city!;
    return {
      name: person.name.trim(),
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
    setServerError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          personA: payload(a),
          personB: payload(b),
        }),
      });
      const json = (await response.json()) as {
        orderId?: string;
        accessToken?: string;
        error?: string;
      };
      if (!response.ok || !json.orderId || !json.accessToken) {
        setServerError(json.error || "Something went wrong. Please try again.");
        return;
      }
      router.push(`/preview/${json.orderId}?token=${json.accessToken}`);
    } catch {
      setServerError("We could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      onFocusCapture={() => {
        if (!formStarted.current) {
          formStarted.current = true;
          track("form_start");
        }
      }}
      noValidate
    >
      <div className="grid gap-6 md:grid-cols-2 md:gap-8">
        <PersonFields index={1} person={a} onChange={setA} errors={errors} />
        <PersonFields index={2} person={b} onChange={setB} errors={errors} />
      </div>

      {serverError ? (
        <div role="alert" className="mt-6 border border-wine/30 bg-blush/40 px-4 py-3 text-sm text-wine">
          {serverError}
        </div>
      ) : null}

      <div className="mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-md text-xs leading-6 text-muted">
          Free preview first. You only pay if you want the full report. No account required.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center rounded-full bg-ink px-7 py-3.5 text-micro uppercase tracking-[0.18em] text-cream transition-colors hover:bg-wine disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {submitting ? "Reading the charts…" : "See your free preview"}
        </button>
      </div>
    </form>
  );
}
