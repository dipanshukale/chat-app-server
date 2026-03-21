import { v2 as cloudinary } from "cloudinary";

let configured = false;

export function configureCloudinary() {
  if (configured) return cloudinary;

  const cloudName = process.env.CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.API_KEY || process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.API_SECRET || process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    const err = new Error(
      "Missing Cloudinary env vars. Required: CLOUD_NAME, API_KEY, API_SECRET"
    );
    err.statusCode = 500;
    throw err;
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  configured = true;
  return cloudinary;
}

export { cloudinary };
