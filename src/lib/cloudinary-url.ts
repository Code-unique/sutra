/**
 * Build a Cloudinary delivery URL with transformations.
 * Falls back to the original URL if it's not a Cloudinary URL.
 */
export function cloudinaryThumb(url: string, w = 600): string {
  if (!url.includes("res.cloudinary.com")) return url;
  // insert /upload/w_600,q_auto,f_auto/ after /upload/
  return url.replace(
    /\/upload\/(v\d+\/)?/,
    `/upload/w_${w},q_auto,f_auto/`
  );
}

export function cloudinaryFull(url: string, w = 1400): string {
  if (!url.includes("res.cloudinary.com")) return url;
  return url.replace(
    /\/upload\/(v\d+\/)?/,
    `/upload/w_${w},q_auto,f_auto/`
  );
}