import { getSupabaseClient } from "@/lib/supabase/client";

export const STORAGE_BUCKETS = {
  PRODUCTS: "product-images",
  BRANDS: "brand-assets",
  CATEGORIES: "category-images",
  BANNERS: "campaign-banners",
  STAFF_AVATARS: "staff-avatars",
};

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Validates an image File object before uploading to Supabase Storage.
 */
export function validateImageFile(file) {
  if (!file) {
    return "No image file selected.";
  }
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    return "Unsupported image type. Allowed formats: JPEG, PNG, WebP, AVIF.";
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image file size must be between 1 byte and 5 MB.";
  }
  return null;
}

/**
 * Sanitizes filename and builds a collision-free object path inside a bucket.
 */
export function buildStoragePath(folder, filename) {
  const safeFolder = String(folder || "uploads")
    .toLowerCase()
    .replace(/[^a-z0-9/_-]/g, "");
  const parts = String(filename || "image.png").split(".");
  const ext = parts.length > 1 ? parts.pop().toLowerCase().replace(/[^a-z0-9]/g, "") : "bin";
  const baseName = parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  const randomSuffix =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);

  return `${safeFolder}/${Date.now()}-${randomSuffix}-${baseName || "asset"}.${ext}`;
}

export async function uploadImageToBucket(bucket, folder, file) {
  const errorMessage = validateImageFile(file);
  if (errorMessage) {
    throw new Error(errorMessage);
  }

  const client = getSupabaseClient();
  const storagePath = buildStoragePath(folder, file.name);

  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(storagePath, file, {
      cacheControl: "3600",
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message || "Failed to upload image to Supabase Storage.");
  }

  const { data } = client.storage.from(bucket).getPublicUrl(storagePath);

  return {
    storagePath,
    publicUrl: data.publicUrl,
    mimeType: file.type,
    fileSizeBytes: file.size,
  };
}

export async function deleteImageFromBucket(bucket, storagePath) {
  if (!storagePath) return;
  const client = getSupabaseClient();
  const { error } = await client.storage.from(bucket).remove([storagePath]);
  if (error) {
    throw new Error(error.message || "Failed to delete image from Supabase Storage.");
  }
}
