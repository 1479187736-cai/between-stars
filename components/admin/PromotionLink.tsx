"use client";

import { useState } from "react";
import { topicKeys, topics } from "@/lib/topics";
import { CopyLinkButton } from "../CopyLinkButton";

export function PromotionLink({ url, label }: { url: string; label: string }) {
  const [destination, setDestination] = useState("/");
  const link = new URL(url);
  if (destination.startsWith("/")) link.pathname = destination;
  else link.searchParams.set("topic", destination);
  return <div className="flex flex-wrap items-center gap-2 [&_button]:rounded-md [&_button]:bg-wine [&_button]:px-3 [&_button]:py-2 [&_button]:text-sm [&_button]:tracking-normal [&_button]:text-white [&_button:hover]:bg-ink">
    <select aria-label="推广落地页" value={destination} onChange={event => setDestination(event.target.value)}
      className="rounded-md border border-ink/20 bg-cream px-3 py-2 text-sm">
      <option value="/">个人探索首页</option>
      <option value="/relationships">双人关系测试</option>
      <option value="/moon-match">月相配对</option>
      <option value="/love-quiz">爱情人格测试</option>
      <option value="/compatibility">星座配对</option>
      <option value="/create">详细合盘</option>
      <option value="/sample">样例报告</option>
      <optgroup label="生日解读主题">
        {topicKeys.map(key => <option value={key} key={key}>{topics[key].admin}</option>)}
      </optgroup>
    </select>
    <CopyLinkButton key={destination} url={link.toString()} label={label} copiedLabel="已复制" />
  </div>;
}
