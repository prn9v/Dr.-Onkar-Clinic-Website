import { describe, expect, it } from "vitest";
import { concernDetails } from "@/data/concern-details";
import { concerns } from "@/data/concerns";
import { findClaims } from "@/lib/admin/claims";
import { asForm } from "./helpers";
import { adminDictionary } from "@/messages/admin";

describe("claim checker", () => {
  it.each([
    "This cures back pain", "Guaranteed result", "100% relief", "100 % safe", "A permanent solution", "It has no side effects", "Relief without surgery", "You can stop your medicines",
    "हा आजार कायमचा जातो", "१००% आराम", "हमखास गुण", "दुष्परिणाम नाहीत", "शस्त्रक्रियेशिवाय उपचार", "सांधेदुखी बरी होते", "औषधे बंद करा",
    "गारंटी के साथ", "हमेशा के लिए आराम", "जड़ से इलाज", "बिना ऑपरेशन इलाज", "कोई साइड इफेक्ट नहीं",
  ])("finds the promise in: %s", (text) => expect(findClaims([text])).not.toEqual([]));

  it("finds every held condition by the name on the flyer", () => {
    for (const { name } of concerns.filter((c) => c.legalStatus === "hold")) {
      for (const text of Object.values(name)) expect(findClaims([text]), text).not.toEqual([]);
    }
  });

  it.each(["Help for diabetes", "मधुमेहावर उपचार", "Thyroid care", "कैंसर के मरीज़"])("finds the held condition in: %s", (text) => expect(findClaims([text])).not.toEqual([]));

  it("accepts the safety advice not to stop medicines", () => {
    expect(findClaims(["Do not stop your medicines without asking your doctor.", "Pain and stiffness after rest"])).toEqual([]);
  });

  it("finds nothing in the concern pages that are already public", () => {
    for (const [slug, detail] of Object.entries(concernDetails)) expect(findClaims(asForm(detail)), slug).toEqual([]);
  });
});

describe("admin text", () => {
  it("is filled in for both languages", () => {
    for (const [group, entries] of Object.entries(adminDictionary)) for (const [key, pair] of Object.entries(entries)) expect(pair.every((text: string) => text.trim()), `${group}.${key}`).toBe(true);
  });
});
