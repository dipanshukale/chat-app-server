import Message from "../models/message.model.js";
import { uploadImage } from "../services/cloudinary.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function buildRoomId(senderId, receiverId) {
  return [String(senderId), String(receiverId)].sort().join("-");
}

export const sendMessageController = (io) =>
  asyncHandler(async (req, res) => {
    const senderId = req.user?.id || req.body.senderId;
    const { receiverId, text = "" } = req.body;

    if (!senderId || !receiverId) {
      const err = new Error("senderId and receiverId are required");
      err.statusCode = 400;
      throw err;
    }

    if (!text?.trim() && !req.file) {
      const err = new Error("Either text or image is required");
      err.statusCode = 400;
      throw err;
    }

    let image = null;
    if (req.file?.buffer) {
      image = await uploadImage(req.file.buffer);
    }

    const message = await Message.create({
      senderId,
      receiverId,
      text: text.trim(),
      image,
    });

    const messagePayload = message.toObject();
    io.to(buildRoomId(senderId, receiverId)).emit("receiveMessage", messagePayload);

    res.status(201).json({
      success: true,
      message: messagePayload,
    });
  });
