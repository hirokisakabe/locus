const MICROLINK_ENDPOINT = "https://api.microlink.io/";

type MicrolinkResponse = {
  status?: unknown;
  data?: {
    title?: unknown;
    image?: {
      url?: unknown;
    } | null;
  };
};

export type LinkPreview = {
  title: string | null;
  image: string | null;
};

function nonEmptyString(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function httpUrl(value: unknown) {
  const candidate = nonEmptyString(value);
  if (!candidate) return null;

  try {
    const parsed = new URL(candidate);
    return /^https?:$/.test(parsed.protocol) ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export async function fetchLinkPreview(url: string): Promise<LinkPreview> {
  const endpoint = new URL(MICROLINK_ENDPOINT);
  endpoint.searchParams.set("url", url);
  endpoint.searchParams.set("meta", "true");

  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`Metadata request failed: ${response.status}`);

  const payload = (await response.json()) as MicrolinkResponse;
  if (payload.status !== "success") throw new Error("Metadata request was unsuccessful");

  return {
    title: nonEmptyString(payload.data?.title),
    image: httpUrl(payload.data?.image?.url),
  };
}
