"use client";

import { useState } from "react";
import { topicKeys, topics } from "@/lib/topics";
import { CopyLinkButton } from "../CopyLinkButton";

export function PromotionLink({ url, label }: { url: string; label: string }) {
  const [topic, setTopic] = useState("");
  const link = new URL(url);
  if (topic) link.searchParams.set("topic", topic);
  return <div className="flex flex-wrap items-center gap-2 lg:max-w-48">
    <select aria-label="落地页主题" value={topic} onChange={event => setTopic(event.target.value)}
      className="rounded-md border border-ink/20 bg-cream px-3 py-2 text-sm">
      <option value="">默认首页</option>
      {topicKeys.map(key => <option value={key} key={key}>{topics[key].admin}</option>)}
    </select>
    <CopyLinkButton key={topic} url={link.toString()} label={label} copiedLabel="已复制" />
  </div>;
}
