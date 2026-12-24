"use client";

import type { Topic } from "@/lib/topics";
import Link from "next/link";
import type { ComponentProps } from "react";
import { track } from "@/lib/track";

export function CreateLink({ topic, fromBirthdays, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onClick"> & {
  topic?: Topic;
  fromBirthdays?: boolean;
}) {
  const query = { ...(topic && { topic }), ...(fromBirthdays && { from: "birthdays" }) };
  return <Link {...props} href={{ pathname: "/create", query }} onClick={() => {
    if (location.pathname !== "/create") track("create_click");
  }} />;
}
