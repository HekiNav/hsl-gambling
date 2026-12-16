"use client"

import Link from "vinext/shims/link";
import Button from "./components/button";
import { Leaderboard } from "./ui/leaderboard";

export default function Home() {
  return (
    <main className="bg-white px-6 py-10 md:w-250 md:max-w-8/10 w-full mx-auto shadow-lg h-full overflow-y-scroll">
      <section className="flex flex-col gap-8 px-4 md:px-12">
          <h1 className="text-blue text-3xl font-round font-medium">HSL Gambling</h1>
          <p className="font-round">Bet virtual currency on public transport odds</p>
          <Link href="/play/"><Button className="w-40">Play</Button></Link>
      </section>
      <section className="flex flex-col gap-8 px-4 md:px-12 mt-16 w-full overflow-x-scroll text-nowrap">
          <h1 className="text-blue text-xl font-round font-medium">Leaderboard</h1>
          <Leaderboard timePeriod="all_time"></Leaderboard>
      </section>
    </main>
  );
}
