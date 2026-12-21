"use client";

import type { Topic } from "@/lib/topics";
import Link from "next/link";
import type { ComponentProps } from "react";
import { track } from "@/lib/track";

export function CreateLink({ topic, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onClick"> & { topic?: Topic }) {
  return <Link {...props} href={topic ? `/create?topic=${topic}` : "/create"} onClick={() => {
    if (location.pathname !== "/create") track("create_click");
  }} />;
}
