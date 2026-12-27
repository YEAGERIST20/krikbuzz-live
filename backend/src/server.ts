
import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);

const PORT = Number(process.env.PORT) || 5000;

const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
  })
);

app.use(express.json());

// Health check route
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Krikbuzz Live backend is running!",
  });
});

// Test Cricket API
app.get("/api/cricket/test", async (_req, res) => {
  try {
    const apiKey = process.env.CRICKET_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        status: "error",
        message: "Cricket API key is missing.",
      });
    }

    const response = await fetch(
      `https://api.cricapi.com/v1/currentMatches?apikey=${encodeURIComponent(apiKey)}&offset=0`
    );

    const result = await response.json();

    if (!response.ok || result.status !== "success") {
      return res.status(502).json({
        status: "error",
        message: "Cricket API request failed.",
        details: result.reason || result.message || "Unknown API error",
      });
    }

    const matches = Array.isArray(result.data) ? result.data : [];

    res.json({
      status: "success",
      totalMatches: matches.length,
      matches: matches.slice(0, 3).map((match: any) => ({
        id: match.id,
        name: match.name,
        matchType: match.matchType,
        teams: match.teams,
        score: match.score,
        status: match.status,
        venue: match.venue,
        date: match.date,
        matchStarted: match.matchStarted,
        matchEnded: match.matchEnded,
      })),
    });
  } catch (error) {
    console.error("Cricket API error:", error);

    res.status(500).json({
      status: "error",
      message: "Unable to connect to Cricket API.",
    });
  }
});

// Test dedicated live cricket score API
app.get("/api/cricket/live-test", async (_req, res) => {
  try {
    const apiKey = process.env.CRICKET_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        status: "error",
        message: "Cricket API key is missing.",
      });
    }

    const response = await fetch(
      `https://api.cricapi.com/v1/cricScore?apikey=${encodeURIComponent(apiKey)}`
    );

    const result = await response.json();

    if (!response.ok || result.status !== "success") {
      return res.status(502).json({
        status: "error",
        message: "Live score API request failed.",
        details: result.reason || result.message || "Unknown API error",
      });
    }

    res.json({
      status: "success",
      data: result.data,
    });
  } catch (error) {
    console.error("Live score API error:", error);

    res.status(500).json({
      status: "error",
      message: "Unable to connect to live score API.",
    });
  }
});

// Socket.IO connection
io.on("connection", (socket) => {
  console.log(`Client connected: ${socket.id}`);

  socket.emit("welcome", {
    message: "Connected to Krikbuzz Live real-time server!",
  });

  socket.on("disconnect", () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});
// Demo live cricket score
// Demo live cricket score
let totalRuns = 185;
let wickets = 4;
let balls = 110; // 18.2 overs
let ballIndex = 0;

// Simulated ball-by-ball events
const deliverySequence = [
  {
    runs: 1,
    event: "1 RUN",
    commentary: "Pushed towards mid-on. Quick single taken.",
  },
  {
    runs: 0,
    event: "DOT BALL",
    commentary: "Good delivery! The batter defends it.",
  },
  {
    runs: 4,
    event: "FOUR!",
    commentary: "Beautiful shot through the covers!",
  },
  {
    runs: 0,
    wicket: true,
    event: "WICKET!",
    commentary: "OUT! The batter edges it and the keeper takes a catch!",
  },
  {
    runs: 2,
    event: "2 RUNS",
    commentary: "Excellent running between the wickets.",
  },
  {
    runs: 0,
    event: "DOT BALL",
    commentary: "A solid defensive shot.",
  },
  {
    runs: 6,
    event: "SIX!",
    commentary: "Massive hit! The ball goes over the boundary!",
  },
  {
    runs: 1,
    event: "1 RUN",
    commentary: "A single taken towards square leg.",
  },
  {
    runs: 1,
    event: "1 RUN",
    commentary: "Worked into the gap for one run.",
  },
  {
    runs: 0,
    event: "DOT BALL",
    commentary: "Beaten by the bowler!",
  },
];

// Broadcast score and commentary every 5 seconds
setInterval(() => {
  if (balls >= 120 || wickets >= 10) return;

  const delivery =
    deliverySequence[ballIndex % deliverySequence.length];

  const overLabel =
    `${Math.floor(balls / 6)}.${(balls % 6) + 1}`;

  totalRuns += delivery.runs;

  if (delivery.wicket) {
    wickets += 1;
  }

  balls += 1;
  ballIndex += 1;

  const completedOvers = Math.floor(balls / 6);
  const remainingBalls = balls % 6;

  const inningsComplete = balls >= 120 || wickets >= 10;

  const demoScore = {
    matchId: 1,
    tournament: "International Cricket",
    team1: "India",
    team2: "Australia",
    score: `${totalRuns}/${wickets}`,
    overs: `${completedOvers}.${remainingBalls}`,
    status: inningsComplete ? "Innings complete" : "India batting",
    isDemo: true,
  };

  const commentaryUpdate = {
    matchId: 1,
    over: overLabel,
    event: delivery.event,
    detail: delivery.commentary,
  };

  // Send score to frontend
  io.emit("scoreUpdate", demoScore);

  // Send commentary to frontend
  io.emit("commentaryUpdate", commentaryUpdate);

  console.log(
    `Score update: ${demoScore.score} (${demoScore.overs} overs)`
  );

  console.log(
    `Commentary: ${commentaryUpdate.over} - ${commentaryUpdate.event}`
  );
}, 5000);
// Start server
httpServer.listen(PORT, () => {
  console.log("--------------------------------");
  console.log("Krikbuzz Live Backend Started");
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`Health: http://localhost:${PORT}/api/health`);
  console.log("Socket.IO: Ready");
  console.log("--------------------------------");
});
