export interface SceneArea {
  id: string;
  name: string;
  description: string;
}

export interface ScenePoint {
  id: string;
  label: string;
  detail: string;
  x: number;
  y: number;
  areaId?: string;
}

export interface Evidence {
  id: string;
  title: string;
  type: string;
  location: string;
  description: string;
  icon: string;
  point: string | null;
  revealedByChoice?: string;
  areaId?: string;
}

export interface DialogueResponse {
  evidenceId: string;
  text: string;
}

export interface InterviewChoice {
  id: string;
  prompt: string;
  reply: string;
  note: string;
  revealsEvidence?: string | null;
  requiresEvidence?: string;
  requiresChoice?: string;
}

export interface Interview {
  opening: string;
  evidenceBranches: DialogueResponse[];
  choices: InterviewChoice[];
}

export interface PossibleCharge {
  name: string;
  basis: string;
}

export interface Suspect {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: "coral" | "sage" | "blue";
  motive: string;
  alibi: string;
  relationship: string;
  interviewAttire?: string;
  possibleCharges?: PossibleCharge[];
  interview: Interview;
}

export interface ClueRelationship {
  a: string;
  b: string;
  conclusion: string;
}

export interface CaseScoring {
  evidenceWeight: number;
  accusationWeight: number;
  connectionWeight: number;
  maxConnections: number;
  hintPenalty: number;
  wrongAttemptPenalty: number;
  analysisWeight?: number;
  maxAnalysis?: number;
  supportWeight?: number;
}

export interface InvestigationMessage {
  id: string;
  sender: string;
  relationship: string;
  text: string;
  requiresEvidence?: string;
  requiresInterview?: {
    suspectId: string;
    choiceId: string;
  };
}

export interface CaseData {
  id: string;
  title: string;
  category: string;
  setting: string;
  difficulty: string;
  premise: string;
  sceneDescription: string;
  sceneLabel?: string;
  incident: string;
  sceneAreas?: SceneArea[];
  evidence: Evidence[];
  scenePoints: ScenePoint[];
  suspects: Suspect[];
  connections: ClueRelationship[];
  evidenceAnalysis?: Record<string, string>;
  messages?: InvestigationMessage[];
  hints: string[];
  solution: string;
  solutionEvidence?: string[];
  solutionSummary: string;
  scoring: CaseScoring;
}

export interface RecordedInterviewChoice {
  choiceId: string;
  reply: string;
  note: string;
}

export interface RecordedConnection {
  a: string;
  b: string;
  theory: string;
  correct: boolean;
  conclusion: string | null;
}

export interface Accusation {
  suspectId: string;
  reasoning: string;
  correct: boolean;
  outcome?: "incorrect" | "incomplete" | "conclusive";
}

export interface TimelineEvent {
  type: string;
  text: string;
  at: string;
}

export interface InvestigationProgress {
  discoveredEvidence: string[];
  analyzedEvidence: string[];
  accusationEvidence: string[];
  connections: RecordedConnection[];
  interviewChoices: Record<string, RecordedInterviewChoice[]>;
  readMessages: string[];
  suspectOrder: string[];
  viewedSuspects: string[];
  timeline: TimelineEvent[];
  hintsUsed: number;
  attempts: number;
  accusation: Accusation | null;
  completed: boolean;
  score: number | null;
  startedAt: string;
  updatedAt: string;
}

export interface ProgressStore {
  version: 1;
  cases: Record<string, InvestigationProgress>;
  customCases: CaseData[];
}

export interface CaseDraftSuspect {
  name: string;
  role: string;
  motive: string;
  alibi: string;
  relationship: string;
  interviewAttire?: string;
  possibleCharges?: string;
}

export interface CaseDraftEvidence {
  title: string;
  location: string;
  description: string;
}

export interface CaseDraft {
  title: string;
  premise: string;
  setting: string;
  incident: string;
  sceneDescription: string;
  solutionSummary: string;
  solutionSuspect: number;
  solutionEvidence: number[];
  suspects: CaseDraftSuspect[];
  evidence: CaseDraftEvidence[];
}
