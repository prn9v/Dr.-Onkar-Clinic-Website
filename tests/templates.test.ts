import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { concerns } from "@/data/concerns";
import { renderTemplate, templates, type MessageKind } from "@/lib/booking/templates";

const documented = readFileSync("docs/MESSAGE_TEMPLATES.md", "utf8");

describe("message templates", () => {
  for (const kind of Object.keys(templates) as MessageKind[]) {
    it(`${kind}: same in the document, same values in each language, no health concern`, () => {
      const values = Object.values(templates[kind]).map((text) => [...text.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]).sort().join());
      expect(new Set(values).size).toBe(1);
      for (const text of Object.values(templates[kind])) {
        expect(documented).toContain(text);
        for (const { name } of concerns) for (const word of Object.values(name)) if (word) expect(text).not.toContain(word);
      }
    });
  }

  it("refuses to send a message with a gap", () => expect(() => renderTemplate("otp", "en", {})).toThrow());
});
