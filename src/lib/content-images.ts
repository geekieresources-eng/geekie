import { supabase } from "@/integrations/supabase/client";

export type ContentBucket = "blog-images" | "gallery" | "testimonials" | "programme-flyers";

/** Public images are served through a live permission check, never a persistent bearer URL. */
export function contentImageUrl(bucket: ContentBucket, value: string | null | undefined): string | null {
  if (!value) return null;
  const marker = `/object/sign/${bucket}/`;
  const path = value.includes(marker) ? value.split(marker)[1]?.split("?")[0] : value;
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return `/api/public/content-image?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(path)}`;
}

/** Staff previews use a fresh authorised download and an in-memory object URL. */
export async function privateContentImageUrl(bucket: ContentBucket, value: string | null | undefined): Promise<string | null> {
  if (!value) return null;
  if (/^https?:\/\//.test(value) && !value.includes(`/object/sign/${bucket}/`)) return value;
  const marker = `/object/sign/${bucket}/`;
  const path = value.includes(marker) ? value.split(marker)[1]?.split("?")[0] : value;
  if (!path) return null;
  const { data, error } = await supabase.storage.from(bucket).download(path);
  if (error) throw error;
  return URL.createObjectURL(data);
}
