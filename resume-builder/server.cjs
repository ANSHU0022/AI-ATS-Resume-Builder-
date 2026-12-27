// ── Groq Proxy Server ─────────────────────────────────────────────────────────
// Solves CORS: browser → this server → Groq API
// Run: node server.js
// Requires: npm install express cors node-fetch dotenv
const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");

const app = express();
const PORT = process.env.PORT || 3001;
const ENV_FILE = path.join(__dirname, ".env");

// ── Model Fallback Chain ──────────────────────────────────────────────────────
// If the primary model hits a rate limit, we try the next one automatically.
const MODEL_FALLBACK_CHAIN = [
  "openai/gpt-oss-120b",        // Primary: best quality
  "openai/gpt-oss-20b",         // Fallback 1: faster, separate rate limit
  "qwen/qwen3.8-27b",           // Fallback 2: separate rate limit
];

function buildSafeGroqError(status) {
  if (status === 429) {
    return { error: { message: "AI is busy right now. Please try again in a few minutes.", code: "AI_RATE_LIMITED" } };
  }
  if (status >= 500) {
    return { error: { message: "AI is temporarily unavailable. Please try again in a few minutes.", code: "AI_UNAVAILABLE" } };
  }
  return { error: { message: "We could not complete that AI request. Please try again in a few minutes.", code: "AI_REQUEST_FAILED" } };
}

function getGroqApiKey() {
  const runtimeKey = (process.env.GROQ_API_KEY || "").trim();
  if (runtimeKey) {
    return runtimeKey;
  }

  // Local development fallback: read from app-local .env when present.
  const result = dotenv.config({ path: ENV_FILE, quiet: true });
  if (result.error) {
    return "";
  }

  return (process.env.GROQ_API_KEY || "").trim();
}

const initialGroqApiKey = getGroqApiKey();
console.log(
  "GROQ_API_KEY status:",
  initialGroqApiKey
    ? (process.env.GROQ_API_KEY || "").trim()
      ? "Loaded from runtime environment"
      : `Loaded from ${ENV_FILE}`
    : `Missing from runtime environment and ${ENV_FILE}`
);

app.use(cors()); // Allow all origins — browser can now call this server
app.use(express.json({ limit: "25mb" })); // Allow large resume/PDF payloads
app.use(express.urlencoded({ limit: "25mb", extended: true }));

// Serve the built React app (if using Vite/CRA build output)
app.use(express.static(path.join(__dirname, "dist"), { redirect: false }));

// ── Retry with exponential backoff ────────────────────────────────────────────
async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGroqWithRetry(fetch, apiKey, body, maxRetries = 2) {
  const models = body.model
    ? [body.model, ...MODEL_FALLBACK_CHAIN.filter((m) => m !== body.model)]
    : MODEL_FALLBACK_CHAIN;

  let lastError = null;
  let lastStatus = 500;
  let lastData = null;

  for (const model of models) {
    const requestBody = { ...body, model };
    // Only the gpt-oss models are sent this option.
    if (!model.startsWith("openai/gpt-oss")) delete requestBody.reasoning_effort;
    let attempt = 0;

    while (attempt <= maxRetries) {
      try {
        const groqResp = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
          },
          body: JSON.stringify(requestBody),
        });

        const data = await groqResp.json();

        if (groqResp.ok) {
          console.log(`✅ Groq success — model: ${model}`);
          return { ok: true, status: 200, data };
        }

        lastStatus = groqResp.status;
        lastData = data;

        if (groqResp.status === 429) {
          // Rate limited — wait and retry (or try next model after retries)
          const retryAfter = parseInt(groqResp.headers.get("retry-after") || "0", 10);
          // A long wait means a daily limit: use the next model instead of hanging.
          if (retryAfter > 8) break;
          const waitMs = retryAfter > 0 ? retryAfter * 1000 : Math.pow(2, attempt) * 1500;
          console.warn(`⚠️  Rate limited (429) on model "${model}" attempt ${attempt + 1}. Waiting ${waitMs}ms…`);
          await sleep(waitMs);
          attempt++;
          continue; // retry same model
        }

        // Non-429 error — don't retry this model, break to next
        lastError = data?.error?.message || JSON.stringify(data);
        console.error(`❌ Groq error ${groqResp.status} on model "${model}": ${lastError}`);
        break;
      } catch (err) {
        lastError = err.message;
        console.error(`❌ Network error on model "${model}": ${err.message}`);
        break;
      }
    }

    if (lastStatus === 429 || lastStatus === 404) {
      // Retries exhausted, or the model was retired → try next model
      console.warn(`🔄 Fallback: switching from "${model}" to next model in chain…`);
      continue;
    }

    // Any other error type — break the whole chain, return error
    break;
  }

  // All models exhausted
  return {
    ok: false,
    status: lastStatus,
    data: lastData || {
      error: {
        message:
          lastStatus === 429
            ? "All Groq models are currently rate limited. Please wait 30–60 seconds and try again. Consider upgrading to a Groq paid plan for higher limits."
            : lastError || "Groq API request failed.",
      },
    },
  };
}

// ── Proxy endpoint: /api/groq ─────────────────────────────────────────────────
app.post("/api/groq", async (req, res) => {
  try {
    const GROQ_API_KEY = getGroqApiKey();
    if (!GROQ_API_KEY) {
      return res.status(500).json({ error: { message: "GROQ_API_KEY not set in environment variables" } });
    }

    const fetch = (await import('node-fetch')).default;
    const result = await callGroqWithRetry(fetch, GROQ_API_KEY, req.body);

    return res.status(result.status).json(result.ok ? result.data : buildSafeGroqError(result.status));
  } catch (err) {
    console.error("Groq proxy error:", err.message);
    res.status(500).json(buildSafeGroqError(500));
  }
});


// ── New endpoint: /api/latex ──────────────────────────────────────────────────
const latexRoutes = require('./backend/latex-editor/routes/latexRoutes.cjs');
app.use('/api/latex', latexRoutes);

// PDF render endpoint
const pdfRoutes = require('./backend/pdf/routes/pdfRoutes.cjs');
app.use('/api/pdf', pdfRoutes);

// Health check
app.get("/api/health", (_, res) => res.json({ status: "ok", service: "Groq Proxy", models: MODEL_FALLBACK_CHAIN }));

// Old addresses
app.get("/builder", (_, res) => res.redirect(301, "/ats-resume-builder"));
app.get("/networking", (_, res) => res.redirect(301, "/network-outreach"));

// Fallback: serve React app for all other routes (SPA routing)
app.get(/(.*)/, (req, res) => {
  // Each page has its own prebuilt HTML (title, description); others use the main one.
  res.sendFile(path.posix.join(req.path, "index.html"), { root: path.join(__dirname, "dist") }, (err) => {
    if (!err || res.headersSent) return;
    // Sign-in belongs to the app; any other unknown address is a real "not found".
    const isApp = /^\/auth(\/|$)/.test(req.path);
    if (!isApp) res.status(404);
    res.sendFile(isApp ? "index.html" : "404.html", { root: path.join(__dirname, "dist") });
  });
});

app.listen(PORT, () => {
  console.log(`✅ Groq proxy running at http://localhost:${PORT}`);
  console.log(`   POST http://localhost:${PORT}/api/groq  →  Groq API`);
  console.log(`   Model fallback chain: ${MODEL_FALLBACK_CHAIN.join(" → ")}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`⚠️ Port ${PORT} is already in use by another instance. Using existing proxy.`);
  } else {
    console.error(`❌ Server error:`, err);
  }
});

process.on('uncaughtException', (err) => console.error('Uncaught exception:', err));
process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));
