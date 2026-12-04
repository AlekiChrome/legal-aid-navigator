import { describe, expect, it } from "vitest";
import { quickReplies, splitReply, webText } from "@/lib/chat/parse";
import { classifyIssue } from "@/lib/conversation/classify";
import { INITIAL_STATE, respond, type State } from "@/lib/conversation/engine";
import { needsUnderstanding } from "@/lib/conversation/handle";
import { detectUrgency, guessLanguage, isNoAnswer } from "@/lib/conversation/safety";
import { describeOpenStatus } from "@/lib/directory/openNow";
import { formatDate, LANGS, MESSAGES } from "@/lib/i18n/messages";
import { PREPARE } from "@/lib/i18n/prepare";
import { UI } from "@/lib/i18n/ui";
import { pickVoice, speechChunks } from "@/lib/i18n/voices";
import { listing, NOW } from "./fixtures";
import listingsJson from "../data/listings.json";

const listings = [listing({ id: "a", name: "Alpha Housing Law" }), listing({ id: "i", name: "Immigration Help", issueAreas: ["immigration"] })];

function run(messages: string[], start: State = INITIAL_STATE) {
  let state = start;
  const all: string[][] = [];
  for (const msg of messages) {
    const turn = respond(state, msg, { listings, now: NOW });
    state = turn.state;
    all.push(turn.replies);
  }
  return { state, all, last: all.at(-1)!.join("\n") };
}

describe("Chinese by text message", () => {
  it("offers Chinese on the language menu and switches with 3 or 你好", () => {
    expect(run(["hi"]).last).toContain("中文请回复 3");
    expect(run(["hi", "3"]).state.lang).toBe("zh");
    expect(run(["你好"]).state.lang).toBe("zh");
  });

  it("goes from the safety question to results in Chinese", () => {
    const { state, all, last } = run(["你好", "没有", "1", "11226"]);
    expect(all[1].join("\n")).toContain("您需要哪方面的帮助");
    expect(state.step).toBe("results");
    expect(last).toContain("Alpha Housing Law");
    expect(last).toContain("可帮助");
  });

  it("understands a problem described in Chinese, even with the AI off", () => {
    const { state, last } = run(["我的房东要把我赶出去"]);
    expect(state.lang).toBe("zh");
    expect(state.issue).toBe("housing");
    expect(last).toContain("有人有危险");
  });

  it("honors Chinese keywords: 停止, 菜单, 更多, 电话", () => {
    expect(run(["你好", "停止"]).state.step).toBe("stopped");
    expect(run(["你好", "没有", "菜单"]).last).toContain("您需要哪方面的帮助");
    const { last } = run(["你好", "没有", "5", "跳过", "电话"]);
    expect(last).toContain("请直接打给他们");
  });

  it("short Chinese keywords skip the AI; sentences use it", () => {
    expect(needsUnderstanding("菜单")).toBe(false);
    expect(needsUnderstanding("停止")).toBe(false);
    expect(needsUnderstanding("我的老板三个星期没给我发工资")).toBe(true);
  });
});

describe("Chinese keyword rules and safety", () => {
  it("sorts Chinese problems into the right area", () => {
    expect(classifyIssue("房东不修暖气")).toBe("housing");
    expect(classifyIssue("老板欠我工资")).toBe("work");
    expect(classifyIssue("讨债公司一直打电话")).toBe("debt");
    expect(classifyIssue("我的绿卡申请")).toBe("immigration");
    expect(classifyIssue("我怕被驱逐出境")).toBe("immigration");
    expect(classifyIssue("食品券被停了")).toBe("benefits");
  });

  it("catches danger and court dates written in Chinese", () => {
    expect(detectUrgency("他威胁要打我")).toBe("danger");
    expect(detectUrgency("我明天要去住房法庭")).toBe("court_soon");
    expect(detectUrgency("房东不修暖气")).toBeUndefined();
    expect(isNoAnswer("没有。")).toBe(true);
    expect(guessLanguage("我需要帮助")).toBe("zh");
  });
});

describe("Chinese text everywhere", () => {
  it("has every message, web label, checklist and listing in Chinese", () => {
    expect(LANGS).toContain("zh");
    expect(Object.keys(MESSAGES.zh)).toEqual(Object.keys(MESSAGES.en));
    expect(Object.keys(UI.zh)).toEqual(Object.keys(UI.en));
    for (const prep of Object.values(PREPARE)) expect(prep.items.zh).toHaveLength(prep.items.en.length);
    for (const l of listingsJson) {
      expect(l.summary.zh, l.id).toBeTruthy();
      expect(l.helpsWith.zh, l.id).toHaveLength(l.helpsWith.en.length);
    }
  });

  it("writes dates and hours the Chinese way", () => {
    expect(formatDate("2026-12-03", "zh")).toBe("2026年12月3日");
    expect(describeOpenStatus({ state: "open", closesAt: "17:00" }, "zh")).toBe("营业中 · 下午5点关门");
    expect(describeOpenStatus({ state: "closed", today: false, opensDay: 1, opensAt: "09:30" }, "zh")).toBe("已关门 · 星期一上午9:30开门");
  });

  it("reads Chinese aloud with a Mandarin voice and pauses after each sentence", () => {
    const voices = [
      { name: "Samantha", lang: "en-US" },
      { name: "Sinji", lang: "zh-HK" },
      { name: "Tingting", lang: "zh-CN" },
    ];
    expect(pickVoice(voices, "zh")?.name).toBe("Tingting");
    expect(speechChunks("打电话前请准备：带照片的身份证件。您的租约。", "zh")).toEqual(["打电话前请准备：带照片的身份证件。", "您的租约。"]);
  });

  it("turns Chinese texting instructions into buttons on the web", () => {
    const footer = MESSAGES.zh.resultsFooter(true);
    expect(webText(footer)).toBe("转介不代表对方一定能接您的案子。");
    expect(quickReplies(footer).map((q) => q.label)).toEqual(["更多选择", "要准备什么", "电话号码", "重新开始"]);
    expect(splitReply(MESSAGES.zh.issueMenu).options).toHaveLength(6);
  });
});
