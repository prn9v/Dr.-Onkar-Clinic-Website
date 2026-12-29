import { afterEach, describe, expect, it, vi } from "vitest";
import { contentSecurityPolicy } from "@/lib/csp";
import { getGoogleReviews } from "@/lib/reviews";

const review = (text: string, over: object = {}) => ({
  rating: 5, relativePublishTimeDescription: "a month ago", text: { text, languageCode: "en" }, originalText: { text, languageCode: "en" },
  googleMapsUri: "https://maps.google.com/r", authorAttribution: { displayName: "Test Reviewer", uri: "https://maps.google.com/u", photoUri: "https://lh3.googleusercontent.com/a" }, ...over,
});
const google = (body: object, status = 200) => vi.stubGlobal("fetch", vi.fn(async () => Response.json(body, { status })));
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe("Google reviews", () => {
  it("are fetched each time with the key in a header, and never cached", async () => {
    vi.stubEnv("GOOGLE_PLACES_API_KEY", "test-key");
    google({ reviews: [review("Clean clinic and clear advice")] });
    expect(await getGoogleReviews("ChIJtest", "hi")).toEqual([{
      author: "Test Reviewer", authorUrl: "https://maps.google.com/u", photo: "https://lh3.googleusercontent.com/a", rating: 5,
      text: "Clean clinic and clear advice", when: "a month ago", url: "https://maps.google.com/r", translated: false,
    }]);
    const [url, options] = vi.mocked(fetch).mock.calls[0]!;
    expect(url).toBe("https://places.googleapis.com/v1/places/ChIJtest?languageCode=hi");
    expect(options).toMatchObject({ cache: "no-store", headers: { "X-Goog-Api-Key": "test-key" } });
  });

  it("leave out held conditions and promises, also when only the original has them", async () => {
    google({ reviews: [review("Cured my diabetes"), review("Guaranteed relief"), review("Kind doctor", { originalText: { text: "मधुमेह बरा झाला", languageCode: "mr" } }), review("Kind doctor")] });
    expect(await getGoogleReviews("x", "en")).toHaveLength(1);
  });

  it("need an author and a link to the original, and no unsafe addresses", async () => {
    google({ reviews: [review("a", { googleMapsUri: undefined }), review("b", { authorAttribution: {} }), review("c", { googleMapsUri: "javascript:alert(1)" }), review("d", { authorAttribution: { displayName: "X", uri: "javascript:alert(1)" } })] });
    expect(await getGoogleReviews("x", "en")).toMatchObject([{ text: "d", authorUrl: undefined }]);
  });

  it("fail loudly, and an empty answer is an empty list", async () => {
    google({}, 403);
    await expect(getGoogleReviews("x", "en")).rejects.toThrow("403");
    google({});
    expect(await getGoogleReviews("x", "en")).toEqual([]);
  });
});

describe("content security policy", () => {
  it("allows inline scripts only on pages without a nonce, and never eval", () => {
    const script = (policy: string) => policy.split("; ").find((part) => part.startsWith("script-src"));
    expect(script(contentSecurityPolicy("abc", false))).toBe("script-src 'self' 'nonce-abc' 'strict-dynamic'");
    expect(script(contentSecurityPolicy(undefined, false))).toBe("script-src 'self' 'unsafe-inline'");
  });
});
