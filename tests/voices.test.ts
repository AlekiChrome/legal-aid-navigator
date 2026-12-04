import { describe, expect, it } from "vitest";
import { pickVoice, scoreVoice, speakableText, speechChunks } from "@/lib/i18n/voices";

const v = (name: string, lang: string, extra: object = {}) => ({ name, lang, ...extra });

describe("pickVoice", () => {
  it("prefers natural or premium voices over the basic default", () => {
    const voices = [
      v("Fred", "en-US", { default: true }),
      v("Samantha", "en-US"),
      v("Ava (Premium)", "en-US"),
    ];
    expect(pickVoice(voices, "en")?.name).toBe("Ava (Premium)");
  });

  it("picks Edge's online natural voices and Google voices when there", () => {
    const voices = [
      v("Microsoft David - English (United States)", "en-US"),
      v("Microsoft Aria Online (Natural) - English (United States)", "en-US"),
    ];
    expect(pickVoice(voices, "en")?.name).toContain("Aria Online");
    expect(pickVoice([v("Google español de Estados Unidos", "es-US"), v("Mónica", "es-ES")], "es")?.name).toBe(
      "Google español de Estados Unidos",
    );
  });

  it("matches the page language and prefers US Spanish", () => {
    const voices = [v("Samantha", "en-US"), v("Mónica", "es-ES"), v("Paulina", "es-MX"), v("Juan", "es_US")];
    expect(pickVoice(voices, "es")?.name).toBe("Juan");
    expect(pickVoice(voices, "en")?.name).toBe("Samantha");
  });

  it("never picks novelty voices and returns null when nothing fits", () => {
    expect(scoreVoice(v("Zarvox", "en-US"), "en")).toBe(0);
    expect(pickVoice([v("Zarvox", "en-US"), v("Thomas", "fr-FR")], "en")).toBeNull();
    expect(pickVoice([], "es")).toBeNull();
  });
});

describe("speechChunks", () => {
  it("splits on sentences and line breaks so the voice can pause", () => {
    expect(speechChunks("What to have ready. Your lease.\nAny court papers!  Call: 311")).toEqual([
      "What to have ready.",
      "Your lease.",
      "Any court papers!",
      "Call: 311",
    ]);
  });
});

describe("speakableText", () => {
  it("spells out day and time ranges so they sound natural", () => {
    expect(speakableText("Open now · closes 5pm. Hours: Mon–Fri 9am–5pm.", "en")).toBe(
      "Open now, closes 5 p.m. Hours: Monday to Friday 9 a.m. to 5 p.m.",
    );
    expect(speakableText("Horario: Lun–vie 9am–5pm", "es")).toBe("Horario: lunes a viernes 9 a.m. a 5 p.m.");
  });

  it("drops doubled periods and leaves ordinary words alone", () => {
    expect(speakableText("For tenants.. Call now", "en")).toBe("For tenants. Call now");
    expect(speakableText("Eviction defense in Housing Court", "en")).toBe("Eviction defense in Housing Court");
  });
});
