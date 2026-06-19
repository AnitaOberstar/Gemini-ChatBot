require('dotenv').config();

const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');

const pool = require('./config');
const { askGemini } = require('./geminiHelper');

const app = express();
app.use(cors({
  origin: "https://gemini-chatbot-lvsv.onrender.com/"
}));
app.use(express.json());

// quick sanity check route
app.get('/', (req, res) => {
  res.send({ ok: true });
});

const server = http.createServer(app);

// ws server
const wss = new WebSocket.Server({ server });
console.log("ws server up (I think)");

wss.on('connection', (ws) => {
  console.log('client connected');

  ws.on('message', async (msg) => {
    let data;
    try {
      data = JSON.parse(msg.toString());
    } catch (e) {
      console.log("json broke:", msg);
      return;
    }

    if (!data || !data.type) return;

    if (data.type === 'QUESTION') {
      const q = data.payload?.question || "";
      const started = Date.now();

      let answer;
      try {
        answer = await askGemini(q);
      } catch (err) {
        console.log("Gemini blew up:", err);
        ws.send(JSON.stringify({ type: "ERROR", payload: { message: "AI error" }}));
        return;
      }

      const took = Date.now() - started;

      // db stuff
      let conn;
      try {
        conn = await pool.getConnection();
        await conn.beginTransaction();

        await conn.query(
          "INSERT INTO chat_logs (question, answer, duration_ms) VALUES (?, ?, ?)",
          [q, answer, took]
        );

        await conn.commit();
      } catch (err) {
        console.log("db err:", err);
        if (conn) await conn.rollback();
      } finally {
        if (conn) conn.release();
      }

      ws.send(JSON.stringify({
        type: "ANSWER",
        payload: { question: q, answer, durationMs: took }
      }));
    }
  });

  ws.on('close', () => {
    console.log('client left');
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log("backend running on", PORT);
});
