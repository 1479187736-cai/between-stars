"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { pairSlug, signs, symbols } from "@/lib/zodiac";
import { track } from "@/lib/track";

export function SignPicker() {
  const [first, setFirst] = useState<number>();
  const router = useRouter();

  function pick(index: number) {
    if (first === undefined) {
      setFirst(index);
      track("zodiac_start");
      return;
    }
    router.push("/compatibility/" + pairSlug(first, index));
  }

  return <div className="sign-picker">
    <p aria-live="polite">{first === undefined ? "Choose your sign" : <>
      <button onClick={() => setFirst(undefined)} aria-label="Change your sign">{signs[first][0]} ×</button> Choose their sign
    </>}</p>
    <div className="wheel-grid">
      {signs.map(([name], i) => (
        <button key={name} data-chosen={first === i} onClick={() => pick(i)}>
          <span aria-hidden="true">{symbols[i]}︎</span>{name}
        </button>
      ))}
    </div>
  </div>;
}
