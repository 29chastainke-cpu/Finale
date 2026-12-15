import type {
  Accusation,
  CaseData,
  InvestigationMessage,
  InvestigationProgress,
  ProgressStore,
  RecordedConnection,
  TimelineEvent,
} from "../data/types";

export const SAVE_KEY = "field-notes-investigation-v1";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createProgress(): ProgressStore {
  return {
    version: 1,
    cases: {},
    customCases: [],
  };
}

export function createCaseProgress(): InvestigationProgress {
  return {
    discoveredEvidence: [],
    analyzedEvidence: [],
    accusationEvidence: [],
    connections: [],
    interviewChoices: {},
    readMessages: [],
    suspectOrder: [],
    viewedSuspects: [],
    timeline: [],
    hintsUsed: 0,
    attempts: 0,
    accusation: null,
    completed: false,
    score: null,
    startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function getCaseProgress(progress: ProgressStore, caseId: string): InvestigationProgress | null {
  return progress.cases[caseId] ?? null;
}

export function getAvailableMessages(
  caseProgress: InvestigationProgress,
  caseData: CaseData,
): InvestigationMessage[] {
  return (caseData.messages ?? []).filter((message) => {
    if (message.requiresEvidence && !caseProgress.discoveredEvidence.includes(message.requiresEvidence)) {
      return false;
    }
    const requirement = message.requiresInterview;
    return !requirement || (caseProgress.interviewChoices[requirement.suspectId] ?? [])
      .some((choice) => choice.choiceId === requirement.choiceId);
  });
}

export function markMessageRead(
  caseProgress: InvestigationProgress,
  caseData: CaseData,
  messageId: string,
): InvestigationProgress {
  requireCaseProgress(caseProgress);
  const message = caseData.messages?.find((item) => item.id === messageId);
  if (!message) {
    throw new Error("That message is not part of this case.");
  }
  if (!getAvailableMessages(caseProgress, caseData).some((item) => item.id === messageId)) {
    throw new Error("This message is not available yet.");
  }
  if (caseProgress.readMessages.includes(messageId)) {
    return caseProgress;
  }
  return withUpdatedAt(caseProgress, {
    readMessages: [...caseProgress.readMessages, messageId],
  }, {
    type: "message",
    text: `Read a message from ${message.sender}.`,
  });
}

export function ensureCaseProgress(progress: ProgressStore, caseId: string): ProgressStore {
  if (progress.cases[caseId]) {
    return progress;
  }
  return {
    ...progress,
    cases: {
      ...progress.cases,
      [caseId]: createCaseProgress(),
    },
  };
}

export function createSuspectOrder(caseData: CaseData, random: () => number = Math.random): string[] {
  const ids = caseData.suspects.map((suspect) => suspect.id);
  for (let index = ids.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [ids[index], ids[swapIndex]] = [ids[swapIndex], ids[index]];
  }
  return ids;
}

function withUpdatedAt(
  caseProgress: InvestigationProgress,
  changes: Partial<InvestigationProgress>,
  event?: Omit<TimelineEvent, "at">,
): InvestigationProgress {
  const updatedAt = new Date().toISOString();
  return {
    ...caseProgress,
    ...changes,
    ...(event
      ? {
          timeline: [
            ...(caseProgress.timeline ?? []),
            { ...event, at: updatedAt },
          ],
        }
      : {}),
    updatedAt,
  };
}

function requireCaseProgress(caseProgress: InvestigationProgress | null | undefined): asserts caseProgress is InvestigationProgress {
  if (!caseProgress) {
    throw new Error("Start this case before recording investigation progress.");
  }
}

export function discoverEvidence(
  caseProgress: InvestigationProgress,
  caseData: CaseData,
  evidenceId: string,
): InvestigationProgress {
  requireCaseProgress(caseProgress);
  const evidence = caseData.evidence.find((item) => item.id === evidenceId);
  if (!evidence) {
    throw new Error("That evidence is not part of this case.");
  }
  if (caseProgress.discoveredEvidence.includes(evidenceId)) {
    return caseProgress;
  }
  return withUpdatedAt(caseProgress, {
    discoveredEvidence: [...caseProgress.discoveredEvidence, evidenceId],
  }, {
    type: "evidence",
    text: `Recorded ${evidence.title}.`,
  });
}

export function analyzeEvidence(
  caseProgress: InvestigationProgress,
  caseData: CaseData,
  evidenceId: string,
): InvestigationProgress {
  requireCaseProgress(caseProgress);
  if (!caseProgress.discoveredEvidence.includes(evidenceId)) {
    throw new Error("Discover this evidence before analyzing it.");
  }
  const result = caseData.evidenceAnalysis?.[evidenceId];
  if (!result) {
    throw new Error("There is no further analysis available for this evidence.");
  }
  if (caseProgress.analyzedEvidence.includes(evidenceId)) {
    return caseProgress;
  }
  const title = caseData.evidence.find((item) => item.id === evidenceId)!.title;
  return withUpdatedAt(caseProgress, {
    analyzedEvidence: [...caseProgress.analyzedEvidence, evidenceId],
  }, {
    type: "analysis",
    text: `Analysis completed: ${title}.`,
  });
}

export function chooseInterview(
  caseProgress: InvestigationProgress,
  caseData: CaseData,
  suspectId: string,
  choiceId: string,
): InvestigationProgress {
  requireCaseProgress(caseProgress);
  const suspect = caseData.suspects.find((item) => item.id === suspectId);
  if (!suspect) {
    throw new Error("That person is not part of this case.");
  }
  const choice = suspect.interview.choices.find((item) => item.id === choiceId);
  if (!choice) {
    throw new Error("That interview question is not available.");
  }
  const previous = caseProgress.interviewChoices[suspectId] ?? [];
  if (choice.requiresEvidence && !caseProgress.discoveredEvidence.includes(choice.requiresEvidence)) {
    throw new Error("Discover the required evidence before asking this follow-up.");
  }
  if (choice.requiresChoice && !previous.some((item) => item.choiceId === choice.requiresChoice)) {
    throw new Error("Ask the prerequisite question before this follow-up.");
  }
  if (previous.some((item) => item.choiceId === choiceId)) {
    return caseProgress;
  }

  const nextEvidence = choice.revealsEvidence
    ? discoverEvidence(caseProgress, caseData, choice.revealsEvidence).discoveredEvidence
    : caseProgress.discoveredEvidence;

  return withUpdatedAt(caseProgress, {
    discoveredEvidence: nextEvidence,
    interviewChoices: {
      ...caseProgress.interviewChoices,
      [suspectId]: [
        ...previous,
        { choiceId, reply: choice.reply, note: choice.note },
      ],
    },
  }, {
    type: "interview",
    text: `Interviewed ${suspect.name}: ${choice.prompt}`,
  });
}

function pairKey(firstId: string, secondId: string): string {
  return [firstId, secondId].sort().join("::");
}

export function connectClues(
  caseProgress: InvestigationProgress,
  caseData: CaseData,
  firstId: string,
  secondId: string,
  theory: string,
): InvestigationProgress {
  requireCaseProgress(caseProgress);
  if (firstId === secondId) {
    throw new Error("Choose two different clues to connect.");
  }
  if (!caseData.evidence.some((item) => item.id === firstId) || !caseData.evidence.some((item) => item.id === secondId)) {
    throw new Error("Both clues must belong to this case.");
  }
  if (!caseProgress.discoveredEvidence.includes(firstId) || !caseProgress.discoveredEvidence.includes(secondId)) {
    throw new Error("Discover both clues before connecting them.");
  }
  if (!theory.trim()) {
    throw new Error("Add a short theory explaining the connection.");
  }
  const key = pairKey(firstId, secondId);
  if (caseProgress.connections.some((item) => pairKey(item.a, item.b) === key)) {
    throw new Error("You have already connected those clues.");
  }
  const knownPair = caseData.connections.find((item) => pairKey(item.a, item.b) === key);
  const firstEvidence = caseData.evidence.find((item) => item.id === firstId)!;
  const secondEvidence = caseData.evidence.find((item) => item.id === secondId)!;
  const connection: RecordedConnection = {
    a: firstId,
    b: secondId,
    theory: theory.trim(),
    correct: Boolean(knownPair),
    conclusion: knownPair?.conclusion ?? null,
  };
  return withUpdatedAt(caseProgress, {
    connections: [...caseProgress.connections, connection],
  }, {
    type: "connection",
    text: `Connected ${firstEvidence.title} and ${secondEvidence.title}.`,
  });
}

export function updateConnectionTheory(
  caseProgress: InvestigationProgress,
  connectionIndex: number,
  theory: string,
): InvestigationProgress {
  requireCaseProgress(caseProgress);
  if (!theory.trim() || !caseProgress.connections[connectionIndex]) {
    throw new Error("Choose a recorded theory and enter a note.");
  }
  const connections = [...caseProgress.connections];
  connections[connectionIndex] = { ...connections[connectionIndex], theory: theory.trim() };
  return withUpdatedAt(caseProgress, { connections }, {
    type: "theory",
    text: "Updated a recorded theory.",
  });
}

export function removeConnection(
  caseProgress: InvestigationProgress,
  connectionIndex: number,
): InvestigationProgress {
  requireCaseProgress(caseProgress);
  if (!caseProgress.connections[connectionIndex]) {
    throw new Error("That recorded theory no longer exists.");
  }
  return withUpdatedAt(caseProgress, {
    connections: caseProgress.connections.filter((_, index) => index !== connectionIndex),
  }, {
    type: "theory",
    text: "Removed a recorded theory.",
  });
}

export function useHint(
  caseProgress: InvestigationProgress,
  caseData: CaseData,
): { caseProgress: InvestigationProgress; hint: string } {
  requireCaseProgress(caseProgress);
  const hint = caseData.hints[caseProgress.hintsUsed % caseData.hints.length];
  return {
    caseProgress: withUpdatedAt(
      caseProgress,
      { hintsUsed: caseProgress.hintsUsed + 1 },
      { type: "hint", text: `Field hint used: ${hint}` },
    ),
    hint,
  };
}

export function calculateScore(caseProgress: InvestigationProgress, caseData: CaseData): number {
  const evidenceRatio = caseProgress.discoveredEvidence.length / caseData.evidence.length;
  const correctConnections = caseProgress.connections.filter((item) => item.correct).length;
  const analysisWeight = caseData.scoring.analysisWeight ?? 0;
  const completedAnalysis = caseProgress.analyzedEvidence.length;
  const solutionEvidence = caseData.solutionEvidence ?? [];
  const supportedEvidence = caseProgress.accusationEvidence.filter((id) =>
    solutionEvidence.includes(id),
  ).length;
  const supportPoints = caseProgress.completed && solutionEvidence.length
    ? Math.round((supportedEvidence / solutionEvidence.length) * (caseData.scoring.supportWeight ?? 0))
    : 0;
  const incorrectAttempts = Math.max(0, caseProgress.attempts - (caseProgress.completed ? 1 : 0));
  const rawScore =
    evidenceRatio * caseData.scoring.evidenceWeight +
    (caseProgress.completed ? caseData.scoring.accusationWeight : 0) +
    Math.min(correctConnections, caseData.scoring.maxConnections) * caseData.scoring.connectionWeight -
    caseProgress.hintsUsed * caseData.scoring.hintPenalty -
    incorrectAttempts * caseData.scoring.wrongAttemptPenalty +
    Math.min(completedAnalysis, caseData.scoring.maxAnalysis ?? 0) * analysisWeight +
    supportPoints;
  return Math.max(0, Math.min(100, Math.round(rawScore)));
}

export function submitAccusation(
  caseProgress: InvestigationProgress,
  caseData: CaseData,
  suspectId: string,
  reasoning: string,
  accusationEvidence: string[] = [],
): { caseProgress: InvestigationProgress; correct: boolean } {
  requireCaseProgress(caseProgress);
  if (caseProgress.completed) {
    throw new Error("This case is already solved. Restart it to investigate again.");
  }
  if (!caseData.suspects.some((suspect) => suspect.id === suspectId)) {
    throw new Error("Choose a suspect from this case.");
  }
  if (!reasoning.trim()) {
    throw new Error("Write down your reasoning before submitting the accusation.");
  }
  if (!Array.isArray(accusationEvidence) || accusationEvidence.length === 0) {
    throw new Error("Select at least one discovered clue to support your accusation.");
  }
  if (new Set(accusationEvidence).size !== accusationEvidence.length) {
    throw new Error("Each supporting clue can only be selected once.");
  }
  if (accusationEvidence.some((id) => !caseData.evidence.some((item) => item.id === id))) {
    throw new Error("Supporting clues must belong to this case.");
  }
  if (accusationEvidence.some((id) => !caseProgress.discoveredEvidence.includes(id))) {
    throw new Error("Only discovered evidence can support an accusation.");
  }
  const correct = suspectId === caseData.solution;
  const solutionEvidence = caseData.solutionEvidence ?? [];
  const supportedCount = accusationEvidence.filter((id) => solutionEvidence.includes(id)).length;
  const outcome: Accusation["outcome"] = !correct
    ? "incorrect"
    : supportedCount === solutionEvidence.length
      ? "conclusive"
      : "incomplete";
  const next = withUpdatedAt(caseProgress, {
    attempts: caseProgress.attempts + 1,
    accusationEvidence,
    accusation: {
      suspectId,
      reasoning: reasoning.trim(),
      correct,
      outcome,
    },
    completed: correct,
  }, {
    type: "accusation",
    text: correct
      ? `Accusation submitted: ${outcome} conclusion.`
      : "Accusation submitted: the evidence does not support this conclusion.",
  });
  return {
    caseProgress: correct ? { ...next, score: calculateScore(next, caseData) } : next,
    correct,
  };
}

export function readProgress(storage: StorageLike, key = SAVE_KEY): ProgressStore {
  const raw = storage.getItem(key);
  if (raw === null) {
    return createProgress();
  }
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== "object" || !("cases" in parsed) ||
    !parsed.cases || typeof parsed.cases !== "object" || Array.isArray(parsed.cases)) {
    throw new Error("Saved investigation data is not in a readable format.");
  }
  const savedStore = parsed as { version?: number; cases: Record<string, unknown>; customCases?: unknown };
  if (savedStore.version !== undefined && savedStore.version !== 1) {
    throw new Error("This investigation save uses an unsupported version.");
  }
  const savedCases: Record<string, InvestigationProgress> = {};
  for (const [caseId, rawSaved] of Object.entries(savedStore.cases)) {
    if (!rawSaved || typeof rawSaved !== "object" || Array.isArray(rawSaved)) {
      throw new Error("Saved investigation data is not in a readable format.");
    }
    const saved = rawSaved as Partial<InvestigationProgress>;
    savedCases[caseId] = {
      ...createCaseProgress(),
      ...saved,
      analyzedEvidence: Array.isArray(saved.analyzedEvidence) ? saved.analyzedEvidence : [],
      accusationEvidence: Array.isArray(saved.accusationEvidence) ? saved.accusationEvidence : [],
      discoveredEvidence: Array.isArray(saved.discoveredEvidence) ? saved.discoveredEvidence : [],
      connections: Array.isArray(saved.connections) ? saved.connections : [],
      suspectOrder: Array.isArray(saved.suspectOrder) ? saved.suspectOrder : [],
      viewedSuspects: Array.isArray(saved.viewedSuspects) ? saved.viewedSuspects : [],
      interviewChoices: saved.interviewChoices && typeof saved.interviewChoices === "object" && !Array.isArray(saved.interviewChoices)
        ? saved.interviewChoices
        : {},
      readMessages: Array.isArray(saved.readMessages) ? saved.readMessages : [],
      timeline: Array.isArray(saved.timeline) ? saved.timeline : [],
    };
  }
  if (savedStore.customCases !== undefined && !Array.isArray(savedStore.customCases)) {
    throw new Error("Saved custom cases are not in a readable format.");
  }
  return {
    version: 1,
    cases: savedCases,
    customCases: (savedStore.customCases ?? []) as CaseData[],
  };
}

export function writeProgress(storage: StorageLike, progress: ProgressStore, key = SAVE_KEY): void {
  storage.setItem(key, JSON.stringify(progress));
}
