import cities from "all-the-cities";
import tzLookup from "tz-lookup";
import { DateTime } from "luxon";

type CityRow = {
  cityId: number;
  name: string;
  country: string;
  adminCode: string;
  population: number;
  loc: { coordinates: [number, number] };
};

export type CityResult = {
  id: string;
  city: string;
  country: string;
  province: string;
  latitude: number;
  longitude: number;
  timezone: string;
  label: string;
};

const rows = cities as CityRow[];
const regions = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string) {
  try {
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
}

export function searchCities(query: string, limit = 8): CityResult[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const [cityPart, regionPart] = q.split(",").map((part) => part.trim());
  const matches = rows
    .filter((row) => row.name.toLowerCase().includes(cityPart))
    .filter((row) => {
      if (!regionPart) return true;
      const country = countryName(row.country).toLowerCase();
      return country.includes(regionPart) || row.country.toLowerCase() === regionPart;
    })
    .map((row) => {
      const starts = row.name.toLowerCase().startsWith(cityPart) ? 2 : 1;
      return { row, score: starts };
    })
    .sort((a, b) => b.score - a.score || b.row.population - a.row.population)
    .slice(0, limit * 3);

  const seen = new Set<string>();
  const results: CityResult[] = [];
  for (const { row } of matches) {
    const [longitude, latitude] = row.loc.coordinates;
    let timezone = "UTC";
    try {
      timezone = tzLookup(latitude, longitude);
    } catch {
      // Keep UTC only as a last resort; the form will still show it.
    }
    const country = countryName(row.country);
    const id = `${row.cityId}-${row.country}-${latitude.toFixed(3)}-${longitude.toFixed(3)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    results.push({
      id,
      city: row.name,
      country,
      province: row.adminCode || "",
      latitude,
      longitude,
      timezone,
      label: [row.name, country].filter(Boolean).join(", "),
    });
    if (results.length >= limit) break;
  }

  return results;
}

export function birthMoment(date: string, time: string, timezone: string) {
  const dt = DateTime.fromISO(`${date}T${time || "12:00"}`, { zone: timezone });
  if (!dt.isValid) {
    throw new Error(`Could not resolve that date and time in ${timezone}.`);
  }
  return dt;
}

export function isValidTimezone(timezone: string) {
  return DateTime.local().setZone(timezone).isValid;
}
