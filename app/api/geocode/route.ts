import { searchCities } from "@/lib/geo";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";
  const cities = searchCities(query);
  return Response.json(
    { cities },
    {
      headers: {
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
