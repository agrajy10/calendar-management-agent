import cors from "cors";
import express from "express";
import { streamConversation } from "./conversation.js";
import { handleValidationError } from "./middleware/error-handler.js";
import { validateConversation } from "./validators/conversation.js";

const app = express();
app.use(cors({
  origin: "http://localhost:3001",
  exposedHeaders: ["X-Vercel-AI-UI-Message-Stream"],
}));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/conversation", validateConversation, streamConversation);

app.use(handleValidationError);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`Express listening on port ${port}`);
});
