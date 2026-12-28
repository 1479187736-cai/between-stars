"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShareCard } from "./ConnectionCard";
import { track } from "@/lib/track";

const charms = [
  { id: "jade", name: "Jade ring", meaning: "Boundaries", prompts: [
    ["Keep a little room", "A quiet evening can be worth protecting, even if your calendar looks empty.", "What would you keep tonight just for yourself?"],
    ["Give it a minute", "You can care about someone and still take time to answer their invitation.", "What would you say if you had a whole day to decide?"],
    ["Leave a little unsaid", "A simple no can stand on its own. Try writing the short version first.", "Where could you let one sentence be enough?"],
    ["Find your own pace", "You can enjoy the spark and decide how fast to move one plan at a time.", "What pace would feel good to you this week?"],
    ["Protect a small joy", "Think of a ritual you loved before someone else became part of your routine.", "What would it take to bring that ritual back?"],
    ["Set a stopping point", "Replaying the same conversation can take up the whole evening. Give yourself a place to stop.", "What can wait until tomorrow?"],
    ["Make the circle smaller", "Everyone has an opinion. Take a minute to hear your own before asking around.", "Whose advice would you choose to set aside today?"],
  ] },
  { id: "knot", name: "Red knot", meaning: "Connection", prompts: [
    ["Notice the little things", "Think of the last time someone remembered a detail you barely recall sharing.", "What made you feel seen in that moment?"],
    ["Follow the thread", "Choose a person whose company makes ordinary errands feel like time well spent.", "What feels easy when you’re around them?"],
    ["Loosen one knot", "A missed message can leave room for a dozen stories. Try naming the part you know for sure.", "Which part did you fill in yourself?"],
    ["Let care come to you", "Remember a recent offer of help you almost accepted. Picture saying yes to one small part.", "What kind of help would feel welcome?"],
    ["Listen for the echo", "Look back on a conversation where you both kept asking one more question.", "How did you know the curiosity went both ways?"],
    ["Name the good part", "Bring to mind a tiny gesture you would love to see again. Put it in your own words.", "What do you wish people knew you appreciated?"],
    ["Unpick the promise", "Two people can hear different things in the words ‘see you soon.’ Recall the exact words you heard.", "What did you take for granted?"],
  ] },
  { id: "lotus", name: "Lotus", meaning: "Renewal", prompts: [
    ["Open slowly", "Something new can stay small for a while. Let today be about a single moment you enjoyed.", "What would you like to experience a second time?"],
    ["Keep the lesson", "You can carry a good memory into your next chapter and leave the rest where it was.", "Which part of yourself would you like to meet again?"],
    ["Turn the page", "Imagine a day with one less check of your phone. Choose a small pleasure to fill that gap.", "What deserves the first ten minutes of your morning?"],
    ["Try a softer start", "Read the last thing you told yourself as if it were a message from a friend.", "What would you write back to them?"],
    ["Change the view", "Pick a familiar walk and take a different turn. Give yourself one new detail to notice.", "What did you see when you slowed down?"],
    ["Make space for a first", "Think of a place you’ve been saving for the perfect occasion. Picture going on an ordinary day.", "What small plan could you make for yourself?"],
    ["See what has shifted", "Think back to a moment you handled differently this time, even if it only lasted a second.", "What would you like to give yourself credit for?"],
  ] },
] as const;

type Draw = { date: string; charm: number; prompt: number };
const storageKey = "between-stars-oracle";

function dayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function readDraw(): Draw | null {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (saved?.date === dayKey() && Number.isInteger(saved.charm) && Number.isInteger(saved.prompt)
      && charms[saved.charm]?.prompts[saved.prompt]) return saved;
  } catch { /* Storage can be unavailable in private browsing. */ }
  return null;
}

export function DailyOracle() {
  const [draw, setDraw] = useState<Draw | null>();
  const [saved, setSaved] = useState(true);
  useEffect(() => {
    let timer: number;
    function sync() {
      const today = dayKey();
      const stored = readDraw();
      setDraw(current => stored ?? (current?.date === today ? current : null));
      const midnight = new Date();
      midnight.setHours(24, 0, 0, 0);
      window.clearTimeout(timer);
      timer = window.setTimeout(sync, midnight.getTime() - Date.now());
    }
    sync();
    window.addEventListener("focus", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  function choose(charm: number) {
    const existing = readDraw();
    if (existing) return setDraw(existing);
    const prompt = Math.floor(Math.random() * charms[charm].prompts.length);
    const next = { date: dayKey(), charm, prompt };
    setDraw(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSaved(true);
    } catch { setSaved(false); }
    track("oracle_draw");
  }

  const charm = draw && charms[draw.charm];
  const reading = draw && charm?.prompts[draw.prompt];
  return (
    <section id="oracle" className="oracle" aria-labelledby="oracle-title">
      <div className="oracle-copy" aria-live="polite">
        <p className="eyebrow">Daily oracle{charm && ` · ${charm.name}`}</p>
        <h2 id="oracle-title">{reading ? reading[0] : "Pick a charm for today"}</h2>
        {reading && charm ? <>
          <p>{reading[1]}</p>
          <p className="oracle-question">{reading[2]}</p>
          <div className="oracle-actions">
            <ShareCard kind="oracle" charm={charm.id} title={reading[0]} subtitle={`Daily oracle · ${charm.name}`} message={reading[2]} />
            <Link href="/myself">Explore my love style →</Link>
          </div>
          <small>{saved ? "Saved here for today. Come back tomorrow for a new draw." : "Storage is unavailable. Keep this page open or save your card."} A random reflection on {charm.meaning.toLowerCase()}.</small>
        </> : <>
          <p>Choose a symbol for a moment to yourself. Each one holds a question about love.</p>
          <small>One random prompt a day, saved in this browser. No birth chart or prediction involved.</small>
        </>}
      </div>
      <div className="oracle-deck" data-drawn={Boolean(draw)}>
        {charms.map((item, index) => (
          <button type="button" key={item.id} className={`charm ${item.id}`} disabled={draw !== null}
            data-picked={draw?.charm === index} onClick={() => choose(index)}>
            <img loading="lazy" src={`/oracle-${item.id}.webp`} alt="" width="768" height="768" />
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
