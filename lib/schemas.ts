import { z } from "zod";

const BirthSchema = z.object({
  name: z.string().trim().min(1).max(40),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date")
    .refine((value) => {
      // `new Date("2024-02-30")` silently rolls over to 1 March, so compare the
      // parsed parts back to the input to reject impossible calendar dates.
      const [year, month, day] = value.split("-").map(Number);
      const parsed = new Date(Date.UTC(year, month - 1, day));
      const realDate =
        parsed.getUTCFullYear() === year &&
        parsed.getUTCMonth() === month - 1 &&
        parsed.getUTCDate() === day;
      return realDate && year >= 1900 && parsed.getTime() <= Date.now();
    }, "Choose a real birth date between 1900 and today"),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a HH:MM time"),
  timeKnown: z.boolean(),
  city: z.string().trim().min(1).max(120),
  country: z.string().trim().min(1).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().min(3).max(80),
});

export const CreateOrderSchema = z.object({
  personA: BirthSchema,
  personB: BirthSchema,
});

export const TokenSchema = z.string().min(16).max(120);

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
