import { Readable } from "stream";
import { cloudinary, configureCloudinary } from "../config/cloudinary.config.js";

export function uploadImage(buffer) {
  return new Promise((resolve, reject) => {
    if (!buffer) {
      const err = new Error("Image buffer is required");
      err.statusCode = 400;
      reject(err);
      return;
    }

    configureCloudinary();

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "chat-messages",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          const err = new Error(`Cloudinary upload failed: ${error.message}`);
          err.statusCode = 502;
          reject(err);
          return;
        }

        if (!result?.secure_url) {
          const err = new Error("Cloudinary upload failed: missing secure URL");
          err.statusCode = 502;
          reject(err);
          return;
        }

        resolve(result.secure_url);
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });
}
