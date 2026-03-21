import { Router } from "express";
import { sendMessageController } from "../controllers/message.controller.js";
import { protect } from "../middlewares/authMiddleware.js";
import { upload } from "../utils/multer.js";

export function createMessageRoutes({ io }) {
  const router = Router();

  router.post("/api/messages/send", protect, upload.single("image"), sendMessageController(io));

  return router;
}
