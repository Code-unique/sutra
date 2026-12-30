import crypto from "node:crypto";

/**
 * Deletes an image from Cloudinary using the Admin API (signed).
 * Fire-and-forget: never throw, returns {ok, error}.
 */
export async function deleteFromCloudinary(publicId: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const cloud = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloud || !apiKey || !apiSecret) {
      return { ok: false, error: "Cloudinary admin not configured" };
    }

    const timestamp = Math.round(Date.now() / 1000);

    // Cloudinary signed params — must be sorted alphabetically by key
    const paramsToSign = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash("sha1").update(paramsToSign).digest("hex");

    const form = new URLSearchParams();
    form.append("public_id", publicId);
    form.append("timestamp", String(timestamp));
    form.append("api_key", apiKey);
    form.append("signature", signature);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/destroy`, {
      method: "POST",
      body: form,
    });

    const data = await res.json();
    if (!res.ok || (data.result !== "ok" && data.result !== "not found")) {
      return { ok: false, error: data?.error?.message || `Cloudinary destroy failed (${data.result})` };
    }
    return { ok: true };
  } catch (e: any) {
    return { ok: false, error: e?.message || "Unknown error" };
  }
}