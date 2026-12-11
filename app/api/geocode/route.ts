import { searchCities } from "@/lib/geo";

// Small process-local cache: city search walks the full GeoNames dataset.
const cache = new Map<string, ReturnType<typeof searchCities>>();
const MAX_CACHE = 300;

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("q") ?? "";
  const query = raw.slice(0, 80).trim();
  if (query.length < 2) {
    return Response.json({ cities: [] }, { headers: { "Cache-Control": "public, max-age=3600" } });
  }

  const key = query.toLowerCase();
  let cities = cache.get(key);
  if (!cities) {
    cities = searchCities(query);
    if (cache.size >= MAX_CACHE) {
      const oldest = cache.keys().next().value;
      if (oldest) cache.delete(oldest);
    }
    cache.set(key, cities);
  }

  return Response.json(
    { cities },
    {
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
