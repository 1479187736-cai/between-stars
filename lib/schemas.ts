import { sceneKeys } from "./scenes";
import { topicKeys } from "./topics";
import { isRealDate } from "./birth-date";
import { z } from "zod";

const BirthSchema = z.object({
  name: z.string().trim().min(1).max(40),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a YYYY-MM-DD date")
    .refine(isRealDate, "Choose a real birth date between 1900 and today"),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a HH:MM time"),
  timeKnown: z.boolean(),
  city: z.string().trim().min(1).max(120),
  country: z.string().trim().min(1).max(120),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timezone: z.string().min(3).max(80),
});

export const CreateOrderSchema = z.object({
  thirdPartyConsent: z.literal(true),
  scene: z.enum(sceneKeys).optional(),
  topic: z.enum(topicKeys).optional(),
  personA: BirthSchema,
  personB: BirthSchema,
});

export const TokenSchema = z.string().min(16).max(120);

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
