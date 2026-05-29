// src/server.js
import "dotenv/config";
import express from "express";
import cors from "cors";
import categoriesRouter from "./routes/categories.js";
import transactionsRouter from "./routes/transactions.js";
import authRouter from "./routes/auth.js";
import { authMiddleware } from "./middlewares/authMiddleware.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ ok: true, name: "gestao-financeira-api" }));

// Rotas públicas (não exigem token)
app.use("/auth", authRouter);

// Rotas protegidas (exigem token JWT válido)
app.use("/categories", authMiddleware, categoriesRouter);
app.use("/transactions", authMiddleware, transactionsRouter);

app.use(errorHandler);

const port = process.env.PORT ?? 3000;
app.listen(port, () => {
  console.log(`API rodando em http://localhost:${port}`);
});