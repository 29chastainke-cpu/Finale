import type { CaseData, CaseDraft } from "./types";

const suspectColors = ["coral", "sage", "blue"] as const;
const evidenceIcons = ["✧", "▤", "⌁", "⌑", "✎"];

export function createCaseDraft(): CaseDraft {
  return {
    title: "",
    premise: "",
    setting: "",
    incident: "",
    sceneDescription: "",
    solutionSummary: "",
    solutionSuspect: 0,
    solutionEvidence: [0, 1],
    suspects: [
      { name: "", role: "", motive: "", alibi: "", relationship: "", interviewAttire: "", possibleCharges: "" },
      { name: "", role: "", motive: "", alibi: "", relationship: "", interviewAttire: "", possibleCharges: "" },
    ],
    evidence: [
      { title: "", location: "", description: "" },
      { title: "", location: "", description: "" },
      { title: "", location: "", description: "" },
    ],
  };
}

export function validateCaseDraft(draft: CaseDraft): string[] {
  const errors: string[] = [];
  for (const field of ["title", "premise", "setting", "incident", "sceneDescription", "solutionSummary"] as const) {
    if (!String(draft[field] ?? "").trim()) {
      errors.push(`Enter ${field === "title" ? "a case title" : `the ${field.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)} field`}.`);
    }
  }
  if (!Array.isArray(draft.suspects) || draft.suspects.length < 2) {
    errors.push("Add at least two suspects.");
  }
  if (!Array.isArray(draft.evidence) || draft.evidence.length < 3) {
    errors.push("Add at least three clues.");
  }
  for (const [index, suspect] of draft.suspects.entries()) {
    for (const field of ["name", "role", "motive", "alibi", "relationship"] as const) {
      if (!String(suspect[field] ?? "").trim()) {
        errors.push(`Complete ${field} for suspect ${index + 1}.`);
      }
    }
  }
  for (const [index, clue] of draft.evidence.entries()) {
    for (const field of ["title", "location", "description"] as const) {
      if (!String(clue[field] ?? "").trim()) {
        errors.push(`Complete ${field} for clue ${index + 1}.`);
      }
    }
  }
  if (!Number.isInteger(draft.solutionSuspect) || !draft.suspects[draft.solutionSuspect]) {
    errors.push("Choose which suspect is responsible.");
  }
  if (!Array.isArray(draft.solutionEvidence) || draft.solutionEvidence.length < 2) {
    errors.push("Choose at least two key clues for a supported solution.");
  } else if (draft.solutionEvidence.some((index) => !Number.isInteger(index) || !draft.evidence[index])) {
    errors.push("Choose key clues that exist in this case.");
  } else if (new Set(draft.solutionEvidence).size !== draft.solutionEvidence.length) {
    errors.push("Each key clue can only be selected once.");
  }
  return errors;
}

export function createCustomCase(draft: CaseDraft, id = `custom-${Date.now().toString(36)}`): CaseData {
  const errors = validateCaseDraft(draft);
  if (errors.length) {
    throw new Error(errors.join(" "));
  }

  const evidence = draft.evidence.map((item, index) => ({
    id: `${id}-clue-${index + 1}`,
    title: item.title.trim(),
    type: "Case-file clue",
    location: item.location.trim(),
    description: item.description.trim(),
    icon: evidenceIcons[index % evidenceIcons.length],
    point: `${id}-location-${index + 1}`,
  }));
  const suspects = draft.suspects.map((person, index) => ({
    id: `${id}-suspect-${index + 1}`,
    name: person.name.trim(),
    role: person.role.trim(),
    initials: person.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0].toUpperCase()).join(""),
    color: suspectColors[index % suspectColors.length],
    motive: person.motive.trim(),
    alibi: person.alibi.trim(),
    relationship: person.relationship.trim(),
    interviewAttire: String(person.interviewAttire ?? "").trim() ||
      "No clothing description was provided by the case author.",
    possibleCharges: String(person.possibleCharges ?? "")
      .split(/\r?\n/)
      .map((charge) => charge.trim())
      .filter(Boolean)
      .map((name) => ({
        name,
        basis: "Potential charge consideration entered by the case author; it is not a finding of guilt.",
      })),
    interview: {
      opening: `${person.name.trim()} is ready to answer questions about the ${draft.incident.trim()}.`,
      evidenceBranches: evidence.map((clue) => ({
        evidenceId: clue.id,
        text: `${person.name.trim()} has been shown ${clue.title}. Compare this response with their stated alibi and the other case notes.`,
      })),
      choices: [
        {
          id: "ask-about-alibi",
          prompt: "Ask them to clarify their alibi.",
          reply: `${person.name.trim()} repeats: ${person.alibi.trim()}`,
          note: `${person.name.trim()} restated their alibi for the timeline.`,
        },
        {
          id: "ask-about-access",
          prompt: "Ask about their connection to the incident.",
          reply: `${person.name.trim()} says: ${person.relationship.trim()}`,
          note: `${person.name.trim()} described their connection to the scene.`,
        },
        {
          id: "follow-up-alibi",
          prompt: "Follow up: compare the alibi with the case timeline.",
          requiresChoice: "ask-about-alibi",
          reply: `${person.name.trim()} is asked to account for the times recorded in the evidence.`,
          note: `The follow-up asks ${person.name.trim()} to reconcile their alibi with the evidence timeline.`,
        },
      ],
    },
  }));
  const solutionEvidence = draft.solutionEvidence.map((index) => evidence[index].id);
  const connections = [];
  for (let first = 0; first < solutionEvidence.length; first += 1) {
    for (let second = first + 1; second < solutionEvidence.length; second += 1) {
      connections.push({
        a: solutionEvidence[first],
        b: solutionEvidence[second],
        conclusion: "These key clues are linked in the case author's solution.",
      });
    }
  }

  return {
    id,
    title: draft.title.trim(),
    category: "CUSTOM CASE · PLAYER AUTHORED",
    setting: draft.setting.trim(),
    difficulty: "CUSTOM FILE",
    premise: draft.premise.trim(),
    sceneDescription: draft.sceneDescription.trim(),
    incident: draft.incident.trim(),
    evidence,
    scenePoints: evidence.map((clue, index) => ({
      id: clue.point!,
      label: clue.location,
      detail: `Inspect ${clue.location.toLowerCase()}`,
      x: 17 + (index % 3) * 33,
      y: 29 + Math.floor(index / 3) * 36,
    })),
    suspects,
    connections,
    evidenceAnalysis: Object.fromEntries(evidence.map((clue) => [
      clue.id,
      `Review note: this clue records ${clue.description}`,
    ])),
    solutionEvidence,
    hints: [
      "Compare access and opportunity with the timeline in the case notes.",
      "Look for clues that support more than one part of your theory.",
      "Revisit a suspect after collecting evidence that challenges their account.",
    ],
    solution: suspects[draft.solutionSuspect].id,
    solutionSummary: draft.solutionSummary.trim(),
    scoring: {
      evidenceWeight: 50,
      accusationWeight: 30,
      connectionWeight: 10,
      maxConnections: 2,
      hintPenalty: 8,
      wrongAttemptPenalty: 5,
      analysisWeight: 3,
      maxAnalysis: 3,
      supportWeight: 10,
    },
  };
}

export function validateCustomCase(caseData: CaseData): string[] {
  const errors: string[] = [];
  if (!caseData || typeof caseData !== "object" || !caseData.id?.startsWith("custom-")) {
    return ["Custom case data is invalid."];
  }
  const suspectIds = new Set(caseData.suspects.map((suspect) => suspect.id));
  const evidenceIds = new Set(caseData.evidence.map((clue) => clue.id));
  if (suspectIds.size < 2 || suspectIds.size !== caseData.suspects.length) {
    errors.push("Custom cases need at least two uniquely identified suspects.");
  }
  if (evidenceIds.size < 3 || evidenceIds.size !== caseData.evidence.length) {
    errors.push("Custom cases need at least three uniquely identified clues.");
  }
  if (!suspectIds.has(caseData.solution)) {
    errors.push("The custom case solution must refer to a suspect in this case.");
  }
  if (!Array.isArray(caseData.solutionEvidence) || caseData.solutionEvidence.length < 2 ||
    caseData.solutionEvidence.some((id) => !evidenceIds.has(id))) {
    errors.push("The custom case solution must cite at least two clues in this case.");
  }
  const scenePointIds = new Set(caseData.scenePoints.map((point) => point.id));
  if (caseData.evidence.some((clue) => !scenePointIds.has(clue.point ?? ""))) {
    errors.push("Every custom clue must have a scene location.");
  }
  return errors;
}
