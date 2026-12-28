/** All texts inside a nested object. */
export const asForm = (value: unknown): string[] => (typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(asForm) : []);
