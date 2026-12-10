"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

export function Track({ event }: { event: string }) {
  useEffect(() => {
    track(event);
  }, [event]);
  return null;
}
