import express from "express";
import { handleValidationError } from "./middleware/error-handler.js";
import { validateConversation } from "./validators/conversation.js";

const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/conversation", validateConversation, (req, res) => {
  const userId = process.env.USER_ID;
  res.json({ userId, message: req.body.message });
});

app.use(handleValidationError);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  console.log(`Express listening on port ${port}`);
});
