
"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

const liveMatches = [
  {
    tournament: "International Cricket",
    team1: "India",
    flag1: "🇮🇳",
    score1: "185/4",
    overs1: "18.2 overs",
    team2: "Australia",
    flag2: "🇦🇺",
    score2: "Yet to bat",
    status: "India batting",
    venue: "Demo match · Mumbai",
  },
  {
    tournament: "International Cricket",
    team1: "England",
    flag1: "🏴",
    score1: "142/6",
    overs1: "16.0 overs",
    team2: "South Africa",
    flag2: "🇿🇦",
    score2: "Yet to bat",
    status: "England batting",
    venue: "Demo match · London",
  },
];

const upcomingMatches = [
  { team1: "India", flag1: "🇮🇳", team2: "Pakistan", flag2: "🇵🇰", date: "Tomorrow · 7:00 PM", format: "T20 International" },
  { team1: "Australia", flag1: "🇦🇺", team2: "New Zealand", flag2: "🇳🇿", date: "Monday · 2:00 PM", format: "ODI" },
  { team1: "England", flag1: "🏴", team2: "West Indies", flag2: "🌴", date: "Tuesday · 6:30 PM", format: "Test Match" },
];

const recentResults = [
  { team1: "India", flag1: "🇮🇳", score1: "192/5", team2: "Sri Lanka", flag2: "🇱🇰", score2: "171/9", result: "India won by 21 runs" },
  { team1: "Australia", flag1: "🇦🇺", score1: "210/7", team2: "Pakistan", flag2: "🇵🇰", score2: "205/9", result: "Australia won by 5 runs" },
];

const commentary = [
  { over: "18.2", event: "FOUR!", detail: "Beautiful shot through the covers. Excellent timing.", type: "FOUR" },
  { over: "18.1", event: "1 run", detail: "Pushed towards mid-on. Quick single taken.", type: "RUN" },
  { over: "17.6", event: "SIX!", detail: "Massive hit over long-on. What a shot!", type: "SIX" },
];

const teams = [
  { position: 1, name: "India", flag: "🇮🇳", played: 8, won: 7, points: 14 },
  { position: 2, name: "Australia", flag: "🇦🇺", played: 8, won: 6, points: 12 },
  { position: 3, name: "England", flag: "🏴", played: 8, won: 5, points: 10 },
  { position: 4, name: "South Africa", flag: "🇿🇦", played: 8, won: 4, points: 8 },
];

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-xl font-bold text-white sm:text-2xl">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
    </div>
  );
}

export default function Home() {
  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [socketStatus, setSocketStatus] = useState("Connecting...");
  const [liveScore, setLiveScore] = useState<any>(null);
  const [liveCommentary, setLiveCommentary] = useState<
  { over: string; event: string; detail: string; type: string }[]
  >(commentary);
  const [cricketMatches, setCricketMatches] = useState<any[]>([]);
  const [cricketApiStatus, setCricketApiStatus] = useState("Loading...");
  useEffect(() => {
    console.log("Cricket API matches:", cricketMatches);
  }, [cricketMatches]);
  const displayedMatches = cricketMatches
    .filter((match: any) => {
      if (match.ms !== "live") return false;

      const status = (match.status || "").toLowerCase();

      // Exclude matches that have not started yet
      if (status.includes("match starts at")) return false;

      // Exclude matches showing only the toss decision
      if (
        status.includes("opt to bat") ||
        status.includes("opt to bowl")
      ) {
        return false;
      }

      return true;
    })
    .map((match: any) => ({
      id: match.id,
      tournament: match.series || "Cricket",
      team1: (match.t1 || "Team 1").replace(/\s*\[[^\]]+\]$/, ""),
      flag1: "",
      score1: match.t1s || "Yet to bat",
      overs1: "",
      team2: (match.t2 || "Team 2").replace(/\s*\[[^\]]+\]$/, ""),
      flag2: "",
      score2: match.t2s || "Yet to bat",
      status: match.status || "Live match",
      venue: match.matchType
        ? match.matchType.toUpperCase()
        : "Live cricket match",
     }));
    const displayedUpcomingMatches = cricketMatches
  .filter((match: any) => match.ms === "fixture")
  .map((match: any) => ({
    id: match.id,
    team1: (match.t1 || "Team 1").replace(/\s*\[[^\]]+\]$/, ""),
    flag1: "",
    team2: (match.t2 || "Team 2").replace(/\s*\[[^\]]+\]$/, ""),
    flag2: "",
    series: match.series || "Cricket",
    format: match.matchType
      ? match.matchType.toUpperCase()
      : "Cricket",
    date: match.dateTimeGMT
      ? new Date(match.dateTimeGMT + "Z").toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        }) + " IST"
      : match.status || "Date to be announced",
  }));

  const displayedRecentResults = cricketMatches
    .filter((match: any) => match.ms === "result")
    .map((match: any) => ({
      id : match.id,
      team1: (match.t1 || "Team 1").replace(/\s*\[[^\]]+\]$/, ""),
      flag1: "",
      team2: (match.t2 || "Team 2").replace(/\s*\[[^\]]+\]$/, ""),
      flag2: "",
      score1: match.t1s || "Score unavailable",
      score2: match.t2s || "Score unavailable",
      result: match.status || "Match completed",
    }));

  useEffect(() => {
    async function checkBackend() {
      try {
        const response = await fetch(`${BACKEND_URL}/api/health`);
        if (!response.ok) throw new Error("Backend unavailable");
        const data = await response.json();

        setBackendStatus(data.status === "ok" ? "Connected" : "Disconnected");
      } catch {
        setBackendStatus("Disconnected");
      }
    }

    checkBackend();
  }, []);

  useEffect(() => {
    async function fetchCricketMatches() {
      try {
        const response = await fetch(
          `${BACKEND_URL}/api/cricket/live-test`
        );

        if (!response.ok) {
          throw new Error("Cricket API request failed");
        }

        const result = await response.json();

        if (result.status === "success" && Array.isArray(result.data)) {
          setCricketMatches(result.data);
          setCricketApiStatus("Connected");
        } else {
          setCricketApiStatus("No match data available");
        }
      } catch (error) {
        console.error("Cricket API error:", error);
        setCricketApiStatus("Disconnected");
      }
    }

    fetchCricketMatches();

    const interval = setInterval(fetchCricketMatches, 60000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
  const socket = io(BACKEND_URL);

  socket.on("connect", () => {
    setSocketStatus("Connected");
  });

  socket.on("welcome", (data) => {
    console.log("Socket.IO message:", data.message);
  });

  socket.on("scoreUpdate", (data) => {
  setLiveScore(data);
 });
 socket.on("commentaryUpdate", (data) => {
    const type = data.event.includes("WICKET")
      ? "WICKET"
      : data.event.includes("FOUR")
        ? "FOUR"
          : data.event.includes("SIX")
            ? "SIX"
            : "RUN";

    setLiveCommentary((current) => [
      {
        over: data.over,
        event: data.event,
        detail: data.detail,
        type,
      },
      ...current,
    ].slice(0, 6));
  });

  socket.on("disconnect", () => {
    setSocketStatus("Disconnected");
  });

  socket.on("connect_error", () => {
    setSocketStatus("Disconnected");
  });

  return () => {
    socket.disconnect();
  };
}, []);

  return (
    <main className="min-h-screen bg-[#090D12] text-white">
      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#090D12]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#home" className="text-2xl font-black tracking-tight">
            <span className="text-green-400">Krik</span>buzz
            <span className="ml-1 text-xs font-medium text-zinc-500">LIVE</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
            <a href="#home" className="text-green-400">Home</a>
            <a href="#live" className="hover:text-white">Live Scores</a>
            <a href="#upcoming" className="hover:text-white">Schedule</a>
            <a href="#commentary" className="hover:text-white">Commentary</a>
            <a href="#points" className="hover:text-white">Points Table</a>
          </nav>

          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs">
            <span className={`h-2 w-2 rounded-full ${
              backendStatus === "Connected" ? "bg-green-400" :
              backendStatus === "Checking..." ? "bg-yellow-400" : "bg-red-400"
            }`} />
            <div className="flex flex-col">
              <span className="text-zinc-300">{backendStatus}</span>
              <span className="text-[10px] text-green-400">
              Socket: {socketStatus}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div id="home" className="mx-auto max-w-7xl px-5 py-8 lg:px-8">

        {/* Hero */}
        <section className="mb-10 overflow-hidden rounded-2xl border border-green-500/20 bg-gradient-to-br from-[#123225] via-[#10241D] to-[#111820] p-7 sm:p-10">
          <div className="max-w-2xl">
            <span className="rounded-full border border-green-400/30 bg-green-400/10 px-3 py-1 text-xs font-semibold tracking-wider text-green-400">
              THE GAME NEVER STOPS
            </span>
            <h1 className="mt-5 text-4xl font-black leading-tight sm:text-5xl">
              Every ball.
              <br />
              Every run.
              <br />
              <span className="text-green-400">Every moment.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-zinc-400 sm:text-base">
              Your cricket destination for live scores, match updates,
              ball-by-ball commentary and tournament standings.
            </p>
            <a href="#live" className="mt-7 inline-block rounded-lg bg-green-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-green-400">
              Explore Live Matches →
            </a>
          </div>
        </section>

        {/* Real-time Backend Score */}
        {liveScore && (
          <section className="mb-8 rounded-xl border border-green-500/30 bg-[#111820] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Real-Time Score
              </h2>
              <span className="flex items-center gap-2 text-xs font-bold text-green-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
                LIVE DEMO
              </span>
            </div>

            <p className="mt-5 text-sm text-zinc-300">
              🇮🇳 {liveScore.team1} vs 🇦🇺 {liveScore.team2}
            </p>

            <p className="mt-2 text-3xl font-black text-white">
              {liveScore.score}
            </p>

            <p className="mt-1 text-sm text-zinc-400">
              Overs: {liveScore.overs}
            </p>

            <p className="mt-3 text-sm font-semibold text-green-400">
              {liveScore.status}
            </p>

            <p className="mt-2 text-xs text-zinc-500">
              Automatically updated from your backend.
            </p>
          </section>
        )}

        {/* Live Matches */}   
        <section id="live" className="mb-12 scroll-mt-24">
          <SectionTitle title="Live Matches" subtitle="Follow the action from the cricket world." />

          <div className="grid gap-5 md:grid-cols-2">
            {displayedMatches.map((match) => (
              <article key={match.id} className="rounded-xl border border-white/10 bg-[#111820] p-5 transition hover:border-green-500/40">
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <span className="text-xs text-zinc-500">{match.tournament}</span>
                  <span
                    className={`flex items-center gap-2 text-xs font-bold ${
                      match.status.toLowerCase().includes("stumps")
                        ? "text-yellow-400"
                        : "text-red-400"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        match.status.toLowerCase().includes("stumps")
                          ? "bg-yellow-400"
                          : "animate-pulse bg-red-500"
                      }`}
                    />
                    {match.status.toLowerCase().includes("stumps")
                      ? "STUMPS · CRICKETDATA"
                      : "LIVE · CRICKETDATA"}
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-zinc-300">{match.flag1} {match.team1}</p>
                    <p className="mt-2 text-3xl font-black">{match.score1}</p>
                    <p className="mt-1 text-xs text-zinc-500">{match.overs1}</p>
                  </div>
                  <div>
                    <p className="text-sm text-zinc-300">{match.flag2} {match.team2}</p>
                    <p className="mt-2 text-xl font-bold text-zinc-400">{match.score2}</p>
                  </div>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <p className="text-sm font-semibold text-green-400">{match.status}</p>
                  <p className="mt-1 text-xs text-zinc-500">{match.venue}</p>
                </div>
              </article>
            ))}
          </div>
          {displayedMatches.length === 0 && (
            <p className="mt-5 rounded-xl border border-white/10 bg-[#111820] p-6 text-center text-sm text-zinc-400">
              {cricketApiStatus === "Connected"
                ? "No live matches at the moment."
                : "Loading live cricket matches..."}
            </p>
          )}
        </section>

        {/* Upcoming Matches */}
        <section id="upcoming" className="mb-12 scroll-mt-24">
          <SectionTitle title="Upcoming Matches" subtitle="Mark your calendar for the next big game." />

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111820]">
            {displayedUpcomingMatches.map((match, index) => (
              <div key={match.id} className={`flex flex-wrap items-center justify-between gap-4 p-5 ${index !== 0 ? "border-t border-white/10" : ""}`}>
                <div>
                  <p className="text-sm font-bold">{match.flag1} {match.team1} <span className="text-zinc-500">vs</span> {match.flag2} {match.team2}</p>
                  <p className="mt-1 text-xs text-zinc-500">{match.series} · {match.format}</p>
                </div>
                <span className="rounded-lg bg-white/5 px-3 py-2 text-xs text-zinc-300">{match.date}</span>
              </div>
            ))}
          </div>
          {displayedUpcomingMatches.length === 0 && (
            <p className="p-5 text-center text-sm text-zinc-400">
              No upcoming fixtures available.
            </p>
          )}
        </section>

        {/* Recent Results */}
        <section id="results" className="mb-12">
          <SectionTitle title="Recent Results" subtitle="A look at completed matches." />

          <div className="grid gap-4 md:grid-cols-2">
            {displayedRecentResults.map((match) => (
              <article key={match.id} className="rounded-xl border border-white/10 bg-[#111820] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">MATCH COMPLETED · CRICKETDATA</span>
                  <span className="text-xs text-green-400">● Result</span>
                </div>
                <div className="mt-5 flex items-center justify-between text-sm">
                  <span>{match.flag1} {match.team1}</span>
                  <strong>{match.score1}</strong>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span>{match.flag2} {match.team2}</span>
                  <strong>{match.score2}</strong>
                </div>
                <p className="mt-5 border-t border-white/10 pt-4 text-sm font-semibold text-green-400">{match.result}</p>
              </article>
            ))}
          </div>
          {displayedRecentResults.length === 0 && (
            <p className="p-5 text-center text-sm text-zinc-400">
              No recent results available.
            </p>
          )}
        </section>

        {/* Commentary and Points Table */}
        <div className="grid gap-8 lg:grid-cols-2">
          <section id="commentary" className="scroll-mt-24">
            <SectionTitle title="Live Commentary" subtitle="Ball-by-ball updates · Demonstration feed" />

            <div className="rounded-xl border border-white/10 bg-[#111820] p-5">
              {liveCommentary.map((item, index) => (
                <div key={item.over} className={`flex gap-4 py-4 ${index !== 0 ? "border-t border-white/10" : ""}`}>
                  <span className="h-fit rounded-md bg-white/5 px-3 py-2 text-xs font-bold text-zinc-300">{item.over}</span>
                  <div>
                    <p className={`text-sm font-bold ${item.type === "SIX" || item.type === "FOUR" ? "text-green-400" : "text-white"}`}>
                      {item.event}
                    </p>
                    <p className="mt-1 text-xs leading-5 text-zinc-500">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="points" className="scroll-mt-24">
            <SectionTitle title="Points Table" subtitle="Tournament standings · Demonstration data" />

            <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#111820]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-white/10 text-xs text-zinc-500">
                  <tr>
                    <th className="p-4">#</th>
                    <th className="p-4">Team</th>
                    <th className="p-4">P</th>
                    <th className="p-4">W</th>
                    <th className="p-4">Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {teams.map((team) => (
                    <tr key={team.position} className="border-b border-white/5 last:border-0">
                      <td className="p-4 text-zinc-500">{team.position}</td>
                      <td className="p-4 font-semibold">{team.flag} {team.name}</td>
                      <td className="p-4 text-zinc-400">{team.played}</td>
                      <td className="p-4 text-zinc-400">{team.won}</td>
                      <td className="p-4 font-bold text-green-400">{team.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-12 border-t border-white/10 px-5 py-8 text-center">
        <p className="text-lg font-black">
          <span className="text-green-400">Krik</span>buzz Live
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          Built for cricket fans. © 2026 Krikbuzz Live.
        </p>
      </footer>
    </main>
  );
}
