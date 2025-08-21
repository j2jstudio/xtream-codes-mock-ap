import { Hono, Context, Next } from "hono";
import { cors } from "hono/cors";

// Import mock data
import liveCategories from "./data/live_categories.json";
import liveStreams from "./data/live_streams.json";
import vodCategories from "./data/vod_categories.json";
import vodStreams from "./data/vod_streams.json";
import seriesCategories from "./data/series_categories.json";
import series from "./data/series.json";
import seriesInfo from "./data/series_info.json";

const app = new Hono();

// Enable CORS for all routes
app.use("*", cors());

// Middleware for authentication
const authMiddleware = async (c: Context, next: Next) => {
  const username = c.req.query("username") || c.req.param("username");
  const password = c.req.query("password") || c.req.param("password");

  if (username === "test_user" && password === "test_pass") {
    await next();
  } else {
    return c.json({ error: "Invalid credentials" }, 401);
  }
};

// Apply authentication middleware to all routes that need it
app.use("/player_api.php", authMiddleware);
app.use("/live/:username/:password/*", authMiddleware);
app.use("/movie/:username/:password/*", authMiddleware);
app.use("/series/:username/:password/*", authMiddleware);
app.use("/:username/:password/:stream_id", authMiddleware);

app.get("/player_api.php", (c) => {
  const { action, series_id, category_id } = c.req.query();

  switch (action) {
    case "get_live_categories":
      return c.json(liveCategories);

    case "get_live_streams":
      if (category_id) {
        const filteredStreams = liveStreams.filter(
          (stream) => stream.category_id == category_id
        );
        return c.json(filteredStreams);
      }
      return c.json(liveStreams);

    case "get_vod_categories":
      return c.json(vodCategories);

    case "get_vod_streams":
      if (category_id) {
        const filteredStreams = vodStreams.filter(
          (stream) => stream.category_id == category_id
        );
        return c.json(filteredStreams);
      }
      return c.json(vodStreams);

    case "get_series_categories":
      return c.json(seriesCategories);

    case "get_series":
      if (category_id) {
        const filteredSeries = series.filter(
          (s) => s.category_id == category_id
        );
        return c.json(filteredSeries);
      }
      return c.json(series);

    case "get_series_info":
      if (series_id) {
        const info = series.find((s) => s.series_id == Number(series_id));
        const seriesData = (seriesInfo as any)[series_id];
        if (seriesData) {
          return c.json({
            ...seriesData,
            info: info,
          });
        }
      }
      return c.json({ error: "Series not found" }, 404);

    default:
      return c.json({
        user_info: {
          username: "test_user",
          password: "test_pass",
          message: "Welcome to Mock Xtream API",
          auth: 1,
          status: "Active",
          exp_date: "1999999999",
          is_trial: "0",
          active_cons: "0",
          created_at: Math.floor(Date.now() / 1000).toString(),
          max_connections: "3",
          allowed_output_formats: ["m3u8", "ts", "rtmp"],
        },
        server_info: {
          url: c.req.url.split("/").slice(0, 3).join("/"),
          port:
            new URL(c.req.url).port ||
            (c.req.url.startsWith("https") ? "443" : "80"),
          https_port: "0",
          server_protocol: new URL(c.req.url).protocol.replace(":", ""),
          rtmp_port: "1935",
          timezone: "Europe/Istanbul",
          timestamp_now: Math.floor(Date.now() / 1000),
          time_now: new Date().toISOString().replace("T", " ").substring(0, 19),
        },
      });
  }
});

// Live stream endpoint
app.get("/live/:username/:password/:stream_id.m3u8", (c) => {
  const stream_id = c.req.param("stream_id");
  const stream = liveStreams.find((s) => s.stream_id == stream_id);

  if (stream && stream.stream_url) {
    return c.redirect(stream.stream_url);
  }
  return c.json({ error: "Stream not found" }, 404);
});

// VOD/Movie endpoint
app.get("/movie/:username/:password/:stream_id.mp4", (c) => {
  const stream_id = c.req.param("stream_id");
  const stream = vodStreams.find((s) => s.stream_id == stream_id);

  if (stream && stream.stream_url) {
    return c.redirect(stream.stream_url);
  }
  return c.json({ error: "Movie not found" }, 404);
});

// Series episode endpoint
app.get("/series/:username/:password/:stream_id.mp4", (c) => {
  const stream_id = c.req.param("stream_id");
  let episodeUrl = null;

  for (const seriesId in seriesInfo) {
    const series = (seriesInfo as any)[seriesId];
    if (series.episodes) {
      for (const seasonNum in series.episodes) {
        const episodes = series.episodes[seasonNum];
        const episode = episodes.find((ep: any) => ep.id == stream_id);
        if (episode && episode.stream_url) {
          episodeUrl = episode.stream_url;
          break;
        }
      }
    }
    if (episodeUrl) break;
  }

  if (episodeUrl) {
    return c.redirect(episodeUrl);
  }
  return c.json({ error: "Episode not found" }, 404);
});

// Generic stream endpoint
app.get("/:username/:password/:stream_id", (c) => {
  const stream_id = c.req.param("stream_id");

  // Try live streams first
  let stream = liveStreams.find((s) => s.stream_id == stream_id);
  if (stream && stream.stream_url) {
    return c.redirect(stream.stream_url);
  }

  // Try VOD streams
  stream = vodStreams.find((s) => s.stream_id == stream_id);
  if (stream && stream.stream_url) {
    return c.redirect(stream.stream_url);
  }

  // Try series episodes
  let episodeUrl = null;
  for (const seriesId in seriesInfo) {
    const series = (seriesInfo as any)[seriesId];
    if (series.episodes) {
      for (const seasonNum in series.episodes) {
        const episodes = series.episodes[seasonNum];
        const episode = episodes.find((ep: any) => ep.id == stream_id);
        if (episode && episode.stream_url) {
          episodeUrl = episode.stream_url;
          break;
        }
      }
    }
    if (episodeUrl) break;
  }

  if (episodeUrl) {
    return c.redirect(episodeUrl);
  }

  return c.json({ error: "Stream not found" }, 404);
});

export default app;
