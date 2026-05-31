import express from "express";
import { createAgencia } from "../src/main.js";

const app = express();
const PORT = process.env.PORT || 3001;

const agencia = createAgencia();

app.use(express.json());

app.get("/api/status", (_req, res) => {
  res.json({ status: "online", ...agencia.status() });
});

app.get("/api/jarvis/status", (_req, res) => {
  res.json(agencia.jarvis.getStatus());
});

app.post("/api/pipeline/run", async (_req, res) => {
  const result = await agencia.pipeline.executeFull();
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`[JARVIS] Agência Portal Matrix rodando na porta ${PORT}`);
});
