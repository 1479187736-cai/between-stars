import { existsSync } from "node:fs";
import { syncSocial } from "../lib/social-sync.ts";

const envFile = [".env.local", ".env"].find((file) => existsSync(file));
if (envFile) process.loadEnvFile(envFile);

const result = await syncSocial();
for (const entry of result) console.log(JSON.stringify(entry));
if (result.some((entry) => entry.status === "failed" || entry.status === "partial")) process.exitCode = 1;
