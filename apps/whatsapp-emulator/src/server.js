import http from "node:http";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";

const DEFAULT_PORT = Number(process.env.PORT || 4020);
const DEFAULT_APP_SECRET = process.env.WHATSAPP_APP_SECRET || "local-dev-app-secret";
const DEFAULT_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID || "100000000000001";
const DEFAULT_TARGET_WEBHOOK_URL =
  process.env.TARGET_WEBHOOK_URL || "http://app:3001/api/webhooks/whatsapp";

export function signWebhookPayload(rawBody, appSecret) {
  const digest = crypto
    .createHmac("sha256", appSecret)
    .update(rawBody)
    .digest("hex");
  return `sha256=${digest}`;
}

export function buildInboundWebhookPayload({
  from,
  text,
  buttonId,
  buttonTitle,
  messageId,
  phoneNumberId = DEFAULT_PHONE_NUMBER_ID,
  timestamp = String(Math.floor(Date.now() / 1000)),
}) {
  const id = messageId || `wamid.emu.in.${crypto.randomUUID()}`;
  const message = buttonId
    ? {
        from,
        id,
        timestamp,
        type: "interactive",
        interactive: {
          type: "button_reply",
          button_reply: {
            id: buttonId,
            title: buttonTitle || buttonId,
          },
        },
      }
    : {
        from,
        id,
        timestamp,
        type: "text",
        text: {
          body: text || "",
        },
      };

  return {
    object: "whatsapp_business_account",
    entry: [
      {
        id: "emu-waba-001",
        changes: [
          {
            field: "messages",
            value: {
              messaging_product: "whatsapp",
              metadata: {
                display_phone_number: "5511000000000",
                phone_number_id: phoneNumberId,
              },
              contacts: [
                {
                  profile: { name: `Local Tester (${from})` },
                  wa_id: from,
                },
              ],
              messages: [message],
            },
          },
        ],
      },
    ],
  };
}

function summarizeOutboundPayload(payload) {
  const base = {
    to: payload.to || null,
    type: payload.type || "unknown",
  };
  if (payload.type === "text" && payload.text) {
    return { ...base, body: payload.text.body || "" };
  }
  if (payload.type === "interactive" && payload.interactive) {
    return {
      ...base,
      interactiveType: payload.interactive.type || null,
      body: payload.interactive.body?.text || "",
      action: payload.interactive.action || null,
    };
  }
  if (payload.type === "contacts" && Array.isArray(payload.contacts)) {
    return {
      ...base,
      contacts: payload.contacts.map((c) => ({
        name: c.name?.formatted_name || "",
        phones: (c.phones || []).map((p) => p.phone || p.wa_id || ""),
      })),
    };
  }
  return base;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("INVALID_JSON"));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, statusCode, body) {
  const encoded = JSON.stringify(body);
  res.writeHead(statusCode, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(encoded),
  });
  res.end(encoded);
}

function renderConsoleHtml({ targetWebhookUrl, phoneNumberId }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>WhatsApp Cloud API Emulator</title>
  <style>
    :root {
      --bg: #F6F7F6;
      --surface: #FFFFFF;
      --primary: #2F7D5B;
      --primary-hover: #1F6B4A;
      --text: #1A2420;
      --muted: #4A5952;
      --border: #DDE3DF;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: Inter, system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--text);
    }
    .container { max-width: 900px; margin: 0 auto; display: grid; gap: 16px; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 16px 20px;
    }
    h1 { margin: 0 0 6px; font-size: 20px; }
    p { margin: 0; color: var(--muted); font-size: 13px; }
    form { display: grid; gap: 10px; margin-top: 12px; }
    .row { display: grid; grid-template-columns: 1fr 2fr; gap: 10px; }
    label { font-size: 12px; font-weight: 600; color: var(--muted); display: grid; gap: 4px; }
    input {
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 10px;
      font-size: 14px;
    }
    .actions { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    button {
      border: 0;
      border-radius: 10px;
      padding: 10px 14px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      background: var(--primary);
      color: #fff;
    }
    button:hover { background: var(--primary-hover); }
    button.secondary { background: #EEF2EF; color: var(--text); }
    #log { display: grid; gap: 10px; margin-top: 12px; max-height: 460px; overflow-y: auto; }
    .msg {
      padding: 10px 12px;
      border-radius: 12px;
      border: 1px solid var(--border);
      font-size: 13px;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .msg.inbound { background: #E6F2EC; }
    .msg.outbound { background: #FFFFFF; }
    .meta { font-size: 11px; color: var(--muted); margin-bottom: 4px; font-weight: 600; }
    #status { font-size: 12px; color: var(--muted); }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <h1>WhatsApp Cloud API Emulator</h1>
      <p>Phone Number ID: <code>${phoneNumberId}</code> · Target webhook: <code>${targetWebhookUrl}</code></p>
      <form id="simForm">
        <div class="row">
          <label>From (WhatsApp ID)
            <input id="from" value="5511988887777" required />
          </label>
          <label>Text message
            <input id="text" placeholder="oi" value="oi" />
          </label>
        </div>
        <div class="row">
          <label>Button ID (optional)
            <input id="buttonId" placeholder="menu_schedule" />
          </label>
          <label>Button Title (optional)
            <input id="buttonTitle" placeholder="Horarios" />
          </label>
        </div>
        <div class="actions">
          <button type="submit">Simulate Inbound</button>
          <button type="button" class="secondary" id="refreshBtn">Refresh</button>
          <button type="button" class="secondary" id="clearBtn">Clear Log</button>
          <span id="status"></span>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="actions" style="justify-content: space-between;">
        <strong>Conversation Log</strong>
        <span id="count">0 messages</span>
      </div>
      <div id="log"></div>
    </div>
  </div>

  <script>
    const logEl = document.getElementById("log");
    const countEl = document.getElementById("count");
    const statusEl = document.getElementById("status");

    async function loadMessages() {
      const res = await fetch("/emulator/messages");
      const data = await res.json();
      const items = data.messages || [];
      countEl.textContent = items.length + " messages";
      logEl.innerHTML = "";
      for (const item of items) {
        const div = document.createElement("div");
        div.className = "msg " + item.direction;
        const meta = document.createElement("div");
        meta.className = "meta";
        meta.textContent = item.direction.toUpperCase() + " · " + item.timestamp + " · " + (item.id || "");
        const pre = document.createElement("div");
        pre.textContent = JSON.stringify(item.summary || item.payload, null, 2);
        div.appendChild(meta);
        div.appendChild(pre);
        logEl.appendChild(div);
      }
    }

    document.getElementById("simForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      statusEl.textContent = "Dispatching...";
      const payload = {
        from: document.getElementById("from").value.trim(),
        text: document.getElementById("text").value,
        buttonId: document.getElementById("buttonId").value.trim() || undefined,
        buttonTitle: document.getElementById("buttonTitle").value.trim() || undefined,
      };
      const res = await fetch("/emulator/simulate-inbound", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      statusEl.textContent = res.ok
        ? "Webhook status: " + result.webhookStatus
        : "Error: " + (result.error || res.status);
      await loadMessages();
    });

    document.getElementById("refreshBtn").addEventListener("click", loadMessages);
    document.getElementById("clearBtn").addEventListener("click", async () => {
      await fetch("/emulator/messages", { method: "DELETE" });
      await loadMessages();
    });

    loadMessages();
    setInterval(loadMessages, 3000);
  </script>
</body>
</html>`;
}

export function createEmulatorServer({
  appSecret = DEFAULT_APP_SECRET,
  phoneNumberId = DEFAULT_PHONE_NUMBER_ID,
  targetWebhookUrl = DEFAULT_TARGET_WEBHOOK_URL,
} = {}) {
  const messages = [];

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = url.pathname;
    const method = req.method || "GET";

    if (method === "GET" && pathname === "/health") {
      sendJson(res, 200, { ok: true });
      return;
    }

    if (method === "GET" && pathname === "/") {
      const html = renderConsoleHtml({ targetWebhookUrl, phoneNumberId });
      res.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "content-length": Buffer.byteLength(html),
      });
      res.end(html);
      return;
    }

    const graphMatch = pathname.match(/^\/v21\.0\/([^/]+)\/messages$/);
    if (method === "POST" && graphMatch) {
      let payload;
      try {
        payload = await readJsonBody(req);
      } catch {
        sendJson(res, 400, { error: "Invalid JSON payload" });
        return;
      }

      const messageId = `wamid.emu.${crypto.randomUUID()}`;
      messages.push({
        id: messageId,
        direction: "outbound",
        phoneNumberId: graphMatch[1],
        timestamp: new Date().toISOString(),
        summary: summarizeOutboundPayload(payload),
        payload,
      });

      sendJson(res, 200, {
        messaging_product: "whatsapp",
        messages: [{ id: messageId }],
      });
      return;
    }

    if (method === "GET" && pathname === "/emulator/messages") {
      sendJson(res, 200, { messages });
      return;
    }

    if (method === "DELETE" && pathname === "/emulator/messages") {
      messages.length = 0;
      sendJson(res, 200, { ok: true, messages: [] });
      return;
    }

    if (method === "POST" && pathname === "/emulator/simulate-inbound") {
      let input;
      try {
        input = await readJsonBody(req);
      } catch {
        sendJson(res, 400, { error: "Invalid JSON payload" });
        return;
      }

      if (!input.from || typeof input.from !== "string") {
        sendJson(res, 400, { error: "Field 'from' is required" });
        return;
      }

      const webhookPayload = buildInboundWebhookPayload({
        from: input.from,
        text: input.text,
        buttonId: input.buttonId,
        buttonTitle: input.buttonTitle,
        messageId: input.messageId,
        phoneNumberId,
      });
      const rawBody = JSON.stringify(webhookPayload);
      const signature = signWebhookPayload(rawBody, appSecret);
      const inboundMessageId = webhookPayload.entry[0].changes[0].value.messages[0].id;

      const entry = {
        id: inboundMessageId,
        direction: "inbound",
        timestamp: new Date().toISOString(),
        summary: {
          from: input.from,
          text: input.text || undefined,
          buttonId: input.buttonId || undefined,
          buttonTitle: input.buttonTitle || undefined,
        },
        payload: webhookPayload,
        webhookStatus: null,
      };
      messages.push(entry);

      try {
        const dispatchResponse = await fetch(targetWebhookUrl, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-hub-signature-256": signature,
          },
          body: rawBody,
        });
        entry.webhookStatus = dispatchResponse.status;
        sendJson(res, 200, {
          ok: true,
          messageId: inboundMessageId,
          signature,
          webhookStatus: dispatchResponse.status,
        });
      } catch (err) {
        entry.webhookStatus = "unreachable";
        sendJson(res, 502, {
          ok: false,
          messageId: inboundMessageId,
          error: `Failed to reach target webhook: ${err instanceof Error ? err.message : String(err)}`,
        });
      }
      return;
    }

    sendJson(res, 404, { error: "Not found" });
  });

  return server;
}

const isMain =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isMain) {
  const server = createEmulatorServer();
  server.listen(DEFAULT_PORT, "0.0.0.0", () => {
    console.log(
      `WhatsApp emulator listening on http://localhost:${DEFAULT_PORT} (webhook -> ${DEFAULT_TARGET_WEBHOOK_URL})`,
    );
  });
}
