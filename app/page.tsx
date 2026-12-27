import { connection } from "next/server";
import { HomeReading } from "@/components/HomeReading";

export default async function HomePage() {
  await connection();
  return <HomeReading />;
}
