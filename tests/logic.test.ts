import { describe, expect, it } from "vitest";
import { cases } from "../src/data/cases";
import { createCaseDraft, createCustomCase, validateCaseDraft, validateCustomCase } from "../src/data/case-authoring";
import {
  analyzeEvidence,
  calculateScore,
  chooseInterview,
  connectClues,
  createCaseProgress,
  createProgress,
  createSuspectOrder,
  discoverEvidence,
  ensureCaseProgress,
  getAvailableMessages,
  markMessageRead,
  readProgress,
  removeConnection,
  submitAccusation,
  updateConnectionTheory,
  useHint,
  writeProgress,
} from "../src/state/investigationStore";
import type { CaseData } from "../src/data/types";

function started(caseData: CaseData = cases[0]) {
  const progress = ensureCaseProgress(createProgress(), caseData.id);
  return { caseData, caseProgress: progress.cases[caseData.id] };
}

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => { data.set(key, value); },
  };
}

describe("investigation logic", () => {
  it("keeps every built-in solution and scene reference within its case", () => {
    for (const caseData of cases) {
      expect(caseData.suspects.some((suspect) => suspect.id === caseData.solution)).toBe(true);
      expect(caseData.solutionEvidence?.length).toBeGreaterThan(0);
      expect(caseData.solutionEvidence?.every((id) => caseData.evidence.some((item) => item.id === id))).toBe(true);
      expect(caseData.evidence.every((item) =>
        item.point === null || caseData.scenePoints.some((point) => point.id === item.point),
      )).toBe(true);
      expect(caseData.suspects.every((suspect) =>
        suspect.interview.evidenceBranches.every((branch) => caseData.evidence.some((item) => item.id === branch.evidenceId)) &&
        suspect.interview.choices.every((choice) =>
          !choice.revealsEvidence || caseData.evidence.some((item) => item.id === choice.revealsEvidence),
        ),
      )).toBe(true);
      expect(caseData.connections.every((connection) =>
        caseData.evidence.some((item) => item.id === connection.a) &&
        caseData.evidence.some((item) => item.id === connection.b),
      )).toBe(true);
      expect(new Set((caseData.messages ?? []).map((message) => message.id)).size).toBe(caseData.messages?.length ?? 0);
      expect((caseData.messages ?? []).every((message) =>
        (!message.requiresEvidence || caseData.evidence.some((item) => item.id === message.requiresEvidence)) &&
        (!message.requiresInterview || caseData.suspects.some((suspect) =>
          suspect.id === message.requiresInterview?.suspectId &&
          suspect.interview.choices.some((choice) => choice.id === message.requiresInterview?.choiceId),
        )),
      )).toBe(true);
    }
  });

  it("unlocks investigation messages from evidence and persists read status", () => {
    const caseData = cases[0];
    const { caseProgress } = started(caseData);
    const initialMessages = getAvailableMessages(caseProgress, caseData);
    expect(initialMessages.map((message) => message.id)).toEqual(["blue-hour-partner"]);
    expect(() => markMessageRead(caseProgress, caseData, "blue-hour-registrar")).toThrow(/not available yet/);

    const withKey = discoverEvidence(caseProgress, caseData, "service-key");
    const unlocked = getAvailableMessages(withKey, caseData).find((message) => message.id === "blue-hour-registrar");
    expect(unlocked).toBeDefined();
    const read = markMessageRead(withKey, caseData, "blue-hour-registrar");
    expect(read.readMessages).toContain("blue-hour-registrar");
    expect(markMessageRead(read, caseData, "blue-hour-registrar")).toBe(read);

    const progress = ensureCaseProgress(createProgress(), caseData.id);
    progress.cases[caseData.id] = read;
    const storage = memoryStorage();
    writeProgress(storage, progress);
    expect(readProgress(storage).cases[caseData.id].readMessages).toContain("blue-hour-registrar");
  });

  it("solves the missing-person case through its voluntary-departure evidence", () => {
    const caseData = cases.find((item) => item.id === "the-quiet-beacon")!;
    let { caseProgress } = started(caseData);
    caseProgress = discoverEvidence(caseProgress, caseData, "west-gate-key");
    caseProgress = discoverEvidence(caseProgress, caseData, "pine-sound-chart");
    caseProgress = chooseInterview(caseProgress, caseData, "sella-marr", "ask-about-chart");

    expect(caseProgress.discoveredEvidence).toContain("mara-postcard");
    const result = submitAccusation(
      caseProgress,
      caseData,
      "sella-marr",
      "The key and chart place Sella on the route; Mara's postcard confirms she left safely by choice.",
      ["west-gate-key", "pine-sound-chart", "mara-postcard"],
    );
    expect(result.correct).toBe(true);
    expect(result.caseProgress.accusation?.outcome).toBe("conclusive");
    expect(caseData.solutionSummary).toContain("left voluntarily");
  });

  it("records each clue once and rejects evidence from another file", () => {
    const { caseData, caseProgress } = started();
    const once = discoverEvidence(caseProgress, caseData, "case-fiber");
    const twice = discoverEvidence(once, caseData, "case-fiber");
    expect(twice.discoveredEvidence).toEqual(["case-fiber"]);
    expect(() => discoverEvidence(caseProgress, caseData, "unknown-clue")).toThrow(/not part of this case/);
  });

  it("unlocks evidence-dependent interviews and records revealed interview clues", () => {
    const { caseData, caseProgress } = started();
    expect(() => chooseInterview(caseProgress, caseData, "elias", "ask-about-return")).toThrow(/prerequisite/);
    const withEvidence = discoverEvidence(caseProgress, caseData, "case-fiber");
    const interviewed = chooseInterview(withEvidence, caseData, "mara", "ask-about-timer");
    expect(interviewed.discoveredEvidence).toContain("maintenance-note");
    expect(interviewed.interviewChoices.mara[0].choiceId).toBe("ask-about-timer");
    expect(chooseInterview(interviewed, caseData, "mara", "ask-about-timer")).toBe(interviewed);
  });

  it("analyzes discovered evidence once and adds a timeline entry", () => {
    const { caseData, caseProgress } = started();
    expect(() => analyzeEvidence(caseProgress, caseData, "case-fiber")).toThrow(/Discover this evidence/);
    const discovered = discoverEvidence(caseProgress, caseData, "case-fiber");
    const analyzed = analyzeEvidence(discovered, caseData, "case-fiber");
    expect(analyzed.analyzedEvidence).toEqual(["case-fiber"]);
    expect(analyzed.timeline.at(-1)?.type).toBe("analysis");
    expect(analyzeEvidence(analyzed, caseData, "case-fiber")).toBe(analyzed);
  });

  it("records, edits, and removes clue relationships", () => {
    const { caseData, caseProgress } = started();
    expect(() => connectClues(caseProgress, caseData, "case-fiber", "tailor-invoice", "They match")).toThrow(/Discover both clues/);
    const clues = discoverEvidence(discoverEvidence(caseProgress, caseData, "case-fiber"), caseData, "tailor-invoice");
    const connected = connectClues(clues, caseData, "case-fiber", "tailor-invoice", "The fiber may match the coat.");
    expect(connected.connections[0].correct).toBe(true);
    const revised = updateConnectionTheory(connected, 0, "The fiber and custom coat align.");
    expect(revised.connections[0].theory).toBe("The fiber and custom coat align.");
    expect(removeConnection(revised, 0).connections).toHaveLength(0);
    expect(() => connectClues(connected, caseData, "tailor-invoice", "case-fiber", "Duplicate")).toThrow(/already connected/);
  });

  it("validates accusations, allows a second attempt, and distinguishes complete evidence", () => {
    const { caseData, caseProgress } = started();
    expect(() => submitAccusation(caseProgress, caseData, "mara", " ", ["case-fiber"])).toThrow(/reasoning/);
    expect(() => submitAccusation(caseProgress, caseData, "mara", "My theory.", ["case-fiber"])).toThrow(/Only discovered evidence/);
    const clues = caseData.solutionEvidence!.reduce((progress, id) => discoverEvidence(progress, caseData, id), caseProgress);
    const wrong = submitAccusation(clues, caseData, "iris", "The motive seems plausible.", ["case-fiber"]);
    expect(wrong.correct).toBe(false);
    expect(wrong.caseProgress.completed).toBe(false);
    const correct = submitAccusation(wrong.caseProgress, caseData, "mara", "The clues point to Mara.", caseData.solutionEvidence);
    expect(correct.correct).toBe(true);
    expect(correct.caseProgress.accusation?.outcome).toBe("conclusive");
    expect(correct.caseProgress.score).toBe(60);
    expect(() => submitAccusation(correct.caseProgress, caseData, "mara", "Again.", ["case-fiber"])).toThrow(/already solved/);
  });

  it("scores evidence, analysis, connections, supporting clues, hints, and attempts", () => {
    const { caseData, caseProgress } = started();
    const oneClue = discoverEvidence(caseProgress, caseData, "case-fiber");
    const hinted = useHint(oneClue, caseData).caseProgress;
    expect(calculateScore(hinted, caseData)).toBe(0);

    const allClues = caseData.evidence.reduce((progress, item) => discoverEvidence(progress, caseData, item.id), caseProgress);
    const connected = connectClues(allClues, caseData, "case-fiber", "tailor-invoice", "The fiber may match.");
    const analyzed = analyzeEvidence(connected, caseData, "case-fiber");
    const solved = submitAccusation(analyzed, caseData, "mara", "The clues point to Mara.", ["case-fiber"]).caseProgress;
    expect(solved.score).toBe(96);
  });

  it("saves and migrates progress, surfaces malformed saves, and isolates cases", () => {
    const storage = memoryStorage();
    let progress = ensureCaseProgress(createProgress(), cases[0].id);
    progress = ensureCaseProgress(progress, cases[1].id);
    progress.cases[cases[0].id] = discoverEvidence(progress.cases[cases[0].id], cases[0], "case-fiber");
    writeProgress(storage, progress);
    const restored = readProgress(storage);
    expect(restored.cases[cases[0].id].discoveredEvidence).toEqual(["case-fiber"]);
    expect(restored.cases[cases[1].id].discoveredEvidence).toEqual([]);
    expect(restored.cases[cases[1].id].analyzedEvidence).toEqual([]);

    storage.setItem("field-notes-investigation-v1", "{bad json");
    expect(() => readProgress(storage)).toThrow(SyntaxError);
    storage.setItem("field-notes-investigation-v1", JSON.stringify({ version: 2, cases: {} }));
    expect(() => readProgress(storage)).toThrow(/unsupported version/);
    expect(createCaseProgress().discoveredEvidence).toEqual([]);
  });

  it("creates valid custom cases and retains suspect attire and charge notes", () => {
    const draft = createCaseDraft();
    Object.assign(draft, {
      title: "The Midnight Archive",
      setting: "Civic archive",
      incident: "A planning ledger vanished",
      premise: "A planning ledger vanished before a public hearing.",
      sceneDescription: "The records room is quiet apart from a humming fan.",
      solutionSummary: "The responsible archivist used records-room access.",
      solutionSuspect: 1,
      solutionEvidence: [0, 2],
      suspects: [
        { name: "Nora Bell", role: "Archivist", motive: "Dispute", alibi: "In the lobby", relationship: "Maintained public indexes", interviewAttire: "A navy cardigan.", possibleCharges: "Tampering with records\nUnauthorized access" },
        { name: "Owen Reed", role: "Planner", motive: "Budget pressure", alibi: "At a hearing", relationship: "Requested the ledger" },
      ],
      evidence: [
        { title: "Dust trail", location: "Archive aisle", description: "A trail leads to the records room." },
        { title: "Sign-out slip", location: "Front desk", description: "A planner signed out the room key." },
        { title: "Blue fiber", location: "Records room", description: "A fiber matches a blue folder." },
      ],
    });
    expect(validateCaseDraft(draft)).toEqual([]);
    const custom = createCustomCase(draft);
    expect(validateCustomCase(custom)).toEqual([]);
    expect(custom.solution).toBe(custom.suspects[1].id);
    expect(custom.suspects[0].possibleCharges?.map((charge) => charge.name)).toEqual(["Tampering with records", "Unauthorized access"]);
  });

  it("keeps suspect order deterministic with a seeded random source", () => {
    expect(createSuspectOrder(cases[0], () => 0.25)).toEqual(createSuspectOrder(cases[0], () => 0.25));
    expect(new Set(createSuspectOrder(cases[0])).size).toBe(cases[0].suspects.length);
  });
});
