import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FAQ — Tiwi",
  description: "How anonymous letters, ratings and blocking work on Tiwi.",
};

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "Is my letter really anonymous?",
    a: "To the person you write to, yes. Receivers never get your name, email or any sender detail. The only exception is the admin, who can see who wrote to whom so the site can stay safe. Letter content is only shown to the admin when a letter has been flagged Vulgar, so the flag can be checked.",
  },
  {
    q: "Who can use Tiwi?",
    a: "Only 2026 batch students (IIT, IEC, IIB, BDE, BDI and BDB) on the official batch list. You sign in with a one-time code sent to your roll-number @iiita.ac.in email. Other batches and other emails cannot join.",
  },
  {
    q: "Why a code and not a password?",
    a: "There is no password to remember or leak. Each code is sent to your college email and expires shortly after.",
  },
  {
    q: "How many letters can I send?",
    a: "You can write to at most 3 people a day, and one letter per person. The day resets at midnight IST.",
  },
  {
    q: "Why do I need a public name?",
    a: "People find each other by name in the directory. Your name comes from the official 2026 batch list and is locked, so nobody can use a nickname or pretend to be someone else. If the spelling is wrong, ask the admin to fix it. Your email is never shown.",
  },
  {
    q: "How does the leaderboard work?",
    a: "It is ranked only by Lovely letters, the highest rating a receiver can give. Letters received alone don't move you up.",
  },
  {
    q: "What are the ratings?",
    a: "Vulgar, Unsettling, Poor, Decent, Warm and Lovely. Anyone who reads a letter can rate or flag it.",
  },
  {
    q: "What if I get a letter I don't want?",
    a: "You can block the anonymous sender permanently. They won't be able to write to you again, and they won't know it was you who blocked them.",
  },
  {
    q: "What happens if I send something abusive?",
    a: "A person who collects more than 3 Vulgar flags is banned automatically. Banned accounts can't send, rate or rename. An admin can review and restore a ban if it was a mistake.",
  },
  {
    q: "Where do I read my letters?",
    a: (
      <>
        In your <Link href="/inbox" className="underline underline-offset-2 hover:text-neutral-900">Inbox</Link>.
        Letters you have sent are under My letters once you are signed in.
      </>
    ),
  },
];

export default function Faq() {
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Questions</h1>
      <p className="mt-2 max-w-xl leading-7 text-neutral-600">
        How Tiwi keeps letters anonymous, and the rules that keep it kind.
      </p>

      <div className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200">
        {faqs.map(({ q, a }) => (
          <details key={q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium marker:content-none [&::-webkit-details-marker]:hidden">
              {q}
              <span
                aria-hidden="true"
                className="text-xl leading-none text-neutral-400 transition-transform duration-200 group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="mt-3 max-w-xl leading-7 text-neutral-600">{a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
