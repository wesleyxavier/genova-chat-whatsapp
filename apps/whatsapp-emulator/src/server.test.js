import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createEmulatorServer, signWebhookPayload } from "./server.js";

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve(`http://127.0.0.1:${addr.port}`);
    });
  });
}

function close(server) {
  return new Promise((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
}

test("GET /health returns ok", async () => {
  const emulator = createEmulatorServer();
  const baseUrl = await listen(emulator);
  try {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  } finally {
    await close(emulator);
  }
});

test("captures outbound text, interactive, and contacts messages and clears log", async () => {
  const emulator = createEmulatorServer();
  const baseUrl = await listen(emulator);
  try {
    const payloads = [
      { messaging_product: "whatsapp", to: "5511988887777", type: "text", text: { body: "Hello" } },
      {
        messaging_product: "whatsapp",
        to: "5511988887777",
        type: "interactive",
        interactive: { type: "button", body: { text: "Choose" }, action: { buttons: [] } },
      },
      {
        messaging_product: "whatsapp",
        to: "5511988887777",
        type: "contacts",
        contacts: [{ name: { formatted_name: "Secretary" }, phones: [{ phone: "+5511999999999" }] }],
      },
    ];

    for (const payload of payloads) {
      const res = await fetch(`${baseUrl}/v21.0/100000000000001/messages`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.messaging_product, "whatsapp");
      assert.match(data.messages[0].id, /^wamid\.emu\./);
    }

    const logRes = await fetch(`${baseUrl}/emulator/messages`);
    const logData = await logRes.json();
    assert.equal(logData.messages.length, 3);
    assert.equal(logData.messages[0].summary.body, "Hello");
    assert.equal(logData.messages[1].summary.interactiveType, "button");
    assert.equal(logData.messages[2].summary.contacts[0].name, "Secretary");

    const delRes = await fetch(`${baseUrl}/emulator/messages`, { method: "DELETE" });
    assert.equal(delRes.status, 200);
    const afterDel = await (await fetch(`${baseUrl}/emulator/messages`)).json();
    assert.equal(afterDel.messages.length, 0);
  } finally {
    await close(emulator);
  }
});

test("signs and dispatches inbound webhook with HMAC-SHA256", async () => {
  const secret = "test-webhook-secret";
  let receivedRawBody = "";
  let receivedSignature = "";

  const mockWebhook = http.createServer((req, res) => {
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      receivedRawBody = Buffer.concat(chunks).toString("utf8");
      receivedSignature = req.headers["x-hub-signature-256"] || "";
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ received: true }));
    });
  });

  const webhookBaseUrl = await listen(mockWebhook);
  const emulator = createEmulatorServer({
    appSecret: secret,
    phoneNumberId: "100000000000001",
    targetWebhookUrl: `${webhookBaseUrl}/api/webhooks/whatsapp`,
  });
  const baseUrl = await listen(emulator);

  try {
    const res = await fetch(`${baseUrl}/emulator/simulate-inbound`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        from: "5511977776666",
        buttonId: "menu_schedule",
        buttonTitle: "Horarios",
        messageId: "wamid.emu.in.fixed-1",
      }),
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.equal(data.webhookStatus, 200);
    assert.equal(receivedSignature, signWebhookPayload(receivedRawBody, secret));

    const parsed = JSON.parse(receivedRawBody);
    assert.equal(parsed.object, "whatsapp_business_account");
    const msg = parsed.entry[0].changes[0].value.messages[0];
    assert.equal(msg.id, "wamid.emu.in.fixed-1");
    assert.equal(msg.from, "5511977776666");
    assert.equal(msg.type, "interactive");
    assert.equal(msg.interactive.button_reply.id, "menu_schedule");
  } finally {
    await close(emulator);
    await close(mockWebhook);
  }
});

test("rejects simulate-inbound without from field", async () => {
  const emulator = createEmulatorServer();
  const baseUrl = await listen(emulator);
  try {
    const res = await fetch(`${baseUrl}/emulator/simulate-inbound`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: "oi" }),
    });
    assert.equal(res.status, 400);
  } finally {
    await close(emulator);
  }
});
