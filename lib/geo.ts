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
// The GeoNames dataset uses USPS codes for US subdivisions.
const US_STATES: Record<string, string> = {
  AL: "Alabama", AK: "Alaska", AZ: "Arizona", AR: "Arkansas", CA: "California",
  CO: "Colorado", CT: "Connecticut", DE: "Delaware", DC: "District of Columbia", FL: "Florida",
  GA: "Georgia", HI: "Hawaii", ID: "Idaho", IL: "Illinois", IN: "Indiana", IA: "Iowa",
  KS: "Kansas", KY: "Kentucky", LA: "Louisiana", ME: "Maine", MD: "Maryland",
  MA: "Massachusetts", MI: "Michigan", MN: "Minnesota", MS: "Mississippi", MO: "Missouri",
  MT: "Montana", NE: "Nebraska", NV: "Nevada", NH: "New Hampshire", NJ: "New Jersey",
  NM: "New Mexico", NY: "New York", NC: "North Carolina", ND: "North Dakota", OH: "Ohio",
  OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VT: "Vermont",
  VA: "Virginia", WA: "Washington", WV: "West Virginia", WI: "Wisconsin", WY: "Wyoming",
};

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

  const [cityPart, ...qualifiers] = q.split(",").map((part) => part.trim());
  if (!cityPart) return [];
  const regionParts = qualifiers.filter(Boolean);
  const matches = rows
    .filter((row) => row.name.toLowerCase().includes(cityPart))
    .filter((row) => {
      if (!regionParts.length) return true;
      const country = countryName(row.country).toLowerCase();
      const state = row.country === "US" ? US_STATES[row.adminCode]?.toLowerCase() : undefined;
      return regionParts.every((part) =>
        country.includes(part) || row.country.toLowerCase() === part ||
        row.adminCode?.toLowerCase() === part || state === part ||
        (row.country === "US" && part === "usa") || (row.country === "GB" && part === "uk"),
      );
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
    const province = (row.country === "US" ? US_STATES[row.adminCode] : row.adminCode) || "";
    const id = `${row.cityId}-${row.country}-${latitude.toFixed(3)}-${longitude.toFixed(3)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    results.push({
      id,
      city: row.name,
      country,
      province,
      latitude,
      longitude,
      timezone,
      label: [row.name, row.country === "US" ? province : "", country].filter(Boolean).join(", "),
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
