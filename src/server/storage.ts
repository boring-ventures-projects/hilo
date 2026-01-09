// Storage utilities for client-side uploads
// Note: File uploads happen directly from the client using Supabase client
// These utilities help generate paths and get public URLs

import { getSupabaseClient } from "@/lib/supabase/client";

// Upload multiple images to Supabase Storage (client-side)
export async function uploadItemImages(
  files: File[],
  userId: string
): Promise<string[]> {
  const supabase = getSupabaseClient();
  const uploadedUrls: string[] = [];

  for (const file of files) {
    // Generate a unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 8);
    const extension = file.name.split(".").pop() || "jpg";
    const filename = `${userId}/${timestamp}-${randomString}.${extension}`;

    // Upload to Supabase Storage
    const { data: uploadData, error } = await supabase.storage
      .from("item-images")
      .upload(filename, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (error) {
      console.error("Upload error:", error);
      throw new Error(`Failed to upload image: ${error.message}`);
    }

    // Get the public URL
    const { data: urlData } = supabase.storage
      .from("item-images")
      .getPublicUrl(uploadData.path);

    uploadedUrls.push(urlData.publicUrl);
  }

  return uploadedUrls;
}

// Delete an image from Supabase Storage (client-side)
export async function deleteItemImage(imageUrl: string): Promise<void> {
  const supabase = getSupabaseClient();

  // Extract the path from the URL
  const urlParts = imageUrl.split("/item-images/");
  if (urlParts.length !== 2) {
    throw new Error("Invalid image URL");
  }

  const path = decodeURIComponent(urlParts[1]);

  const { error } = await supabase.storage.from("item-images").remove([path]);

  if (error) {
    console.error("Delete error:", error);
    throw new Error(`Failed to delete image: ${error.message}`);
  }
}

// Upload avatar image (client-side)
export async function uploadAvatarImage(
  file: File,
  userId: string
): Promise<string> {
  const supabase = getSupabaseClient();

  // Generate filename
  const extension = file.name.split(".").pop() || "jpg";
  const filename = `${userId}/avatar.${extension}`;

  // Upload to Supabase Storage (upsert to replace existing)
  const { data: uploadData, error } = await supabase.storage
    .from("avatars")
    .upload(filename, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (error) {
    console.error("Avatar upload error:", error);
    throw new Error(`Failed to upload avatar: ${error.message}`);
  }

  // Get the public URL
  const { data: urlData } = supabase.storage
    .from("avatars")
    .getPublicUrl(uploadData.path);

  return urlData.publicUrl;
}

// Upload payment proof image (client-side)
export async function uploadPaymentProofImage(
  file: File,
  orderId: string,
  userId: string
): Promise<string> {
  const supabase = getSupabaseClient();

  // Generate filename
  const timestamp = Date.now();
  const extension = file.name.split(".").pop() || "jpg";
  const filename = `${userId}/${orderId}-${timestamp}.${extension}`;

  // Upload to Supabase Storage
  const { data: uploadData, error } = await supabase.storage
    .from("payment-proofs")
    .upload(filename, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    console.error("Payment proof upload error:", error);
    throw new Error(`Failed to upload payment proof: ${error.message}`);
  }

  // Get the public URL
  const { data: urlData } = supabase.storage
    .from("payment-proofs")
    .getPublicUrl(uploadData.path);

  return urlData.publicUrl;
}
