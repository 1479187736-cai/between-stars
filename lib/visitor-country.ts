import { isIP } from "node:net";
import { open, type CountryResponse, type Reader } from "maxmind";

let countryDb: Promise<Reader<CountryResponse> | null> | undefined;

function countryCode(value: string | null | undefined) {
  return value && /^[A-Z]{2}$/.test(value) && value !== "XX" && value !== "ZZ" ? value : null;
}

export async function visitorCountry(headers: Headers) {
  const countryHeader = process.env.ANALYTICS_COUNTRY_HEADER;
  const fromProxy = countryCode(countryHeader ? headers.get(countryHeader)?.trim().toUpperCase() : null);
  if (fromProxy) return fromProxy;

  const databasePath = process.env.ANALYTICS_COUNTRY_DB;
  const ipHeader = process.env.ANALYTICS_CLIENT_IP_HEADER;
  if (!databasePath || !ipHeader) return null;
  const ip = headers.get(ipHeader)?.split(",").at(-1)?.trim();
  if (!ip || !isIP(ip)) return null;
  countryDb ??= open<CountryResponse>(databasePath).catch(() => null);
  const reader = await countryDb;
  const result = reader?.get(ip);
  return countryCode(result?.country?.iso_code ?? result?.registered_country?.iso_code);
}
