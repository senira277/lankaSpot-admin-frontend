export function getSafeRedirectPath(destination: string | null | undefined, fallback = "/admin") {
  if (!destination || !destination.startsWith("/") || destination.startsWith("//") || destination.includes("\\")) {
    return fallback;
  }
  return destination;
}
