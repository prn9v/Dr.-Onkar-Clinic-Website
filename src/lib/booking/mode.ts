/** Reads "?mode=video" from an availability request. */
export const modeOf = (request: Request) => (new URL(request.url).searchParams.get("mode") === "video" ? "video" : "clinic");
