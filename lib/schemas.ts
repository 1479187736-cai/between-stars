import { z } from "zod";

const BirthSchema = z.object({
  name: z.string().trim().min(1).max(40),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date")
    .refine((value) => {
      const year = Number(value.slice(0, 4));
      const time = new Date(`${value}T12:00:00Z`).getTime();
      return year >= 1900 && time <= Date.now();
    }, "Choose a birth date between 1900 and today"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Use a HH:MM time"),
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
