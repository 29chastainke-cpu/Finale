import { useState } from "react";
import AppHeader from "./components/AppHeader";
import { validateCustomCase, createCustomCase, validateCaseDraft } from "./data/case-authoring";
import { cases as builtInCases } from "./data/cases";
import type { CaseData, CaseDraft, InvestigationProgress, ProgressStore } from "./data/types";
import CaseCreatorPage from "./pages/CaseCreatorPage";
import CaseSelectionPage from "./pages/CaseSelectionPage";
import InvestigationPage, { type InvestigationTab } from "./pages/InvestigationPage";
import {
  SAVE_KEY,
  analyzeEvidence,
  chooseInterview,
  connectClues,
  createCaseProgress,
  createProgress,
  createSuspectOrder,
  discoverEvidence,
  ensureCaseProgress,
  getAvailableMessages,
  getCaseProgress,
  markMessageRead,
  readProgress,
  removeConnection,
  submitAccusation,
  updateConnectionTheory,
  useHint,
  writeProgress,
} from "./state/investigationStore";

type Screen = "home" | "creator" | "investigation";
type MessageType = "info" | "success" | "error" | "hint";

interface LoadedGame {
  progress: ProgressStore;
  cases: CaseData[];
  storageError: string;
}

function loadGame(): LoadedGame {
  let progress: ProgressStore;
  try {
    progress = readProgress(window.localStorage, SAVE_KEY);
  } catch (error) {
    return {
      progress: createProgress(),
      cases: builtInCases,
      storageError: `Saved progress could not be loaded: ${error instanceof Error ? error.message : "unknown storage error"}`,
    };
  }
  const catalog = [...builtInCases];
  const invalidCases: string[] = [];
  for (const customCase of progress.customCases) {
    try {
      const errors = validateCustomCase(customCase);
      if (errors.length || catalog.some((item) => item.id === customCase.id)) {
        invalidCases.push(errors.join(" ") || "A custom case ID conflicts with a built-in case.");
        continue;
      }
      catalog.push(customCase);
    } catch (error) {
      invalidCases.push(error instanceof Error ? error.message : "A custom case is invalid.");
    }
  }
  return {
    progress,
    cases: catalog,
    storageError: invalidCases.length ? `A saved custom case could not be loaded: ${invalidCases.join(" ")}` : "",
  };
}

export default function App() {
  const [initial] = useState(loadGame);
  const [progress, setProgress] = useState(initial.progress);
  const [catalog, setCatalog] = useState(initial.cases);
  const [screen, setScreen] = useState<Screen>("home");
  const [caseId, setCaseId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<InvestigationTab>("scene");
  const [suspectId, setSuspectId] = useState("");
  const [sceneAreaId, setSceneAreaId] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<MessageType>("info");
  const [storageError, setStorageError] = useState(initial.storageError);

  const activeCase = catalog.find((item) => item.id === caseId) ?? null;
  const saved = caseId ? getCaseProgress(progress, caseId) : null;

  function notify(text: string, type: MessageType = "info") {
    setMessage(text);
    setMessageType(type);
  }

  function saveProgress(next: ProgressStore) {
    setProgress(next);
    try {
      writeProgress(window.localStorage, next, SAVE_KEY);
      setStorageError("");
    } catch (error) {
      setStorageError(`Progress could not be saved in this browser: ${error instanceof Error ? error.message : "unknown storage error"}`);
    }
  }

  function saveCaseProgress(nextCase: InvestigationProgress) {
    if (!caseId) return;
    saveProgress({
      ...progress,
      cases: { ...progress.cases, [caseId]: nextCase },
    });
  }

  function openCase(id: string) {
    const selected = catalog.find((item) => item.id === id);
    if (!selected) {
      notify("That case file is not available.", "error");
      return;
    }
    let next = ensureCaseProgress(progress, id);
    const caseProgress = next.cases[id];
    if (!caseProgress.suspectOrder.length) {
      next = {
        ...next,
        cases: {
          ...next.cases,
          [id]: {
            ...caseProgress,
            suspectOrder: createSuspectOrder(selected),
            viewedSuspects: [selected.suspects[0]?.id].filter((suspect): suspect is string => Boolean(suspect)),
          },
        },
      };
    }
    setCaseId(id);
    setActiveTab("scene");
    setSceneAreaId(selected.sceneAreas?.[0]?.id ?? "");
    setSuspectId(next.cases[id].suspectOrder[0] ?? selected.suspects[0]?.id ?? "");
    setScreen("investigation");
    setMessage("");
    saveProgress(next);
  }

  function returnHome() {
    setScreen("home");
    setCaseId(null);
    setMessage("");
  }

  function handleCreateCase(draft: CaseDraft) {
    const draftErrors = validateCaseDraft(draft);
    if (draftErrors.length) {
      notify(draftErrors.join(" "), "error");
      return;
    }
    try {
      const customCase = createCustomCase(draft);
      const errors = validateCustomCase(customCase);
      if (errors.length) throw new Error(errors.join(" "));
      const next = {
        ...progress,
        customCases: [...progress.customCases.filter((item) => item.id !== customCase.id), customCase],
      };
      setCatalog((current) => [...current.filter((item) => item.id !== customCase.id), customCase]);
      saveProgress(next);
      setScreen("home");
      notify("Custom case validated and saved.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The custom case could not be created.", "error");
    }
  }

  function handleDiscover(evidenceId: string) {
    if (!activeCase || !saved) return;
    try {
      if (saved.discoveredEvidence.includes(evidenceId)) {
        notify(`You have already recorded ${activeCase.evidence.find((item) => item.id === evidenceId)?.title ?? "that clue"}.`);
        return;
      }
      const next = discoverEvidence(saved, activeCase, evidenceId);
      const previousMessages = new Set(getAvailableMessages(saved, activeCase).map((item) => item.id));
      const newMessages = getAvailableMessages(next, activeCase).filter((item) => !previousMessages.has(item.id));
      saveCaseProgress(next);
      const messageNotice = newMessages.length === 1
        ? ` New message from ${newMessages[0].sender}.`
        : newMessages.length > 1 ? ` ${newMessages.length} new investigation messages.` : "";
      notify(`Evidence recorded: ${activeCase.evidence.find((item) => item.id === evidenceId)?.title ?? "new clue"}.${messageNotice}`, "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Evidence could not be recorded.", "error");
    }
  }

  function handleHint() {
    if (!activeCase || !saved) return;
    const result = useHint(saved, activeCase);
    saveCaseProgress(result.caseProgress);
    notify(`FIELD HINT: ${result.hint}`, "hint");
  }

  function handleInterview(personId: string, choiceId: string) {
    if (!activeCase || !saved) return;
    try {
      const next = chooseInterview(saved, activeCase, personId, choiceId);
      const previousMessages = new Set(getAvailableMessages(saved, activeCase).map((item) => item.id));
      const newMessages = getAvailableMessages(next, activeCase).filter((item) => !previousMessages.has(item.id));
      saveCaseProgress(next);
      const choice = activeCase.suspects.find((item) => item.id === personId)?.interview.choices.find((item) => item.id === choiceId);
      const evidenceNotice = choice?.revealsEvidence
        ? `New evidence recorded: ${activeCase.evidence.find((item) => item.id === choice.revealsEvidence)?.title ?? "interview note"}.`
        : "Interview response recorded in your notes.";
      const messageNotice = newMessages.length === 1
        ? ` New message from ${newMessages[0].sender}.`
        : newMessages.length > 1 ? ` ${newMessages.length} new investigation messages.` : "";
      notify(`${evidenceNotice}${messageNotice}`, "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The interview response could not be recorded.", "error");
    }
  }

  function handleAnalyze(evidenceId: string) {
    if (!activeCase || !saved) return;
    try {
      const next = analyzeEvidence(saved, activeCase, evidenceId);
      saveCaseProgress(next);
      notify("Evidence analysis recorded in your notebook.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Evidence analysis failed.", "error");
    }
  }

  function handleConnect(first: string, second: string, theory: string) {
    if (!activeCase || !saved) return;
    try {
      const next = connectClues(saved, activeCase, first, second, theory);
      saveCaseProgress(next);
      notify("Connection recorded. Check the deduction board for feedback.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "That connection could not be recorded.", "error");
    }
  }

  function handleUpdateTheory(index: number, theory: string) {
    if (!saved) return;
    try {
      saveCaseProgress(updateConnectionTheory(saved, index, theory));
      notify("Theory updated in your notebook.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The theory could not be updated.", "error");
    }
  }

  function handleRemoveTheory(index: number) {
    if (!saved) return;
    try {
      saveCaseProgress(removeConnection(saved, index));
      notify("Theory removed from your notebook.", "info");
    } catch (error) {
      notify(error instanceof Error ? error.message : "The theory could not be removed.", "error");
    }
  }

  function handleReadMessage(messageId: string) {
    if (!activeCase || !saved) return;
    try {
      saveCaseProgress(markMessageRead(saved, activeCase, messageId));
    } catch (error) {
      notify(error instanceof Error ? error.message : "The message could not be marked as read.", "error");
    }
  }

  function handleAccusation(personId: string, reasoning: string, evidenceIds: string[]) {
    if (!activeCase || !saved) return;
    try {
      const result = submitAccusation(saved, activeCase, personId, reasoning, evidenceIds);
      saveCaseProgress(result.caseProgress);
      notify(
        result.correct
          ? result.caseProgress.accusation?.outcome === "conclusive"
            ? "Case solved. Your conclusion is supported by the key evidence."
            : "You found the right person, but some key clues are missing from your case."
          : "That accusation does not fit the full record. Review your notes and try again.",
        result.correct ? "success" : "error",
      );
    } catch (error) {
      notify(error instanceof Error ? error.message : "The accusation could not be submitted.", "error");
    }
  }

  function restartCase() {
    if (!activeCase || !caseId) return;
    const restarted = {
      ...createCaseProgress(),
      suspectOrder: createSuspectOrder(activeCase),
      viewedSuspects: [activeCase.suspects[0]?.id].filter((id): id is string => Boolean(id)),
    };
    saveCaseProgress(restarted);
    setActiveTab("scene");
    setSuspectId(restarted.suspectOrder[0] ?? "");
    notify("Case progress cleared. Your investigation starts again.", "info");
  }

  function selectSuspect(id: string) {
    if (saved && !saved.viewedSuspects.includes(id)) {
      saveCaseProgress({ ...saved, viewedSuspects: [...saved.viewedSuspects, id] });
    }
    setSuspectId(id);
  }

  return (
    <div className="app-shell">
      <AppHeader inInvestigation={screen === "investigation"} onHome={returnHome} />
      {screen === "home" && <CaseSelectionPage cases={catalog} progress={progress} onOpen={openCase} onCreate={() => { setMessage(""); setScreen("creator"); }} />}
      {screen === "creator" && <CaseCreatorPage onCancel={returnHome} onCreate={handleCreateCase} />}
      {screen === "investigation" && activeCase && saved && <InvestigationPage
        caseData={activeCase}
        saved={saved}
        activeTab={activeTab}
        suspectId={suspectId}
        sceneAreaId={sceneAreaId}
        onTab={setActiveTab}
        onSuspect={selectSuspect}
        onSceneArea={setSceneAreaId}
        onRestart={restartCase}
        onDiscover={handleDiscover}
        onHint={handleHint}
        onAsk={handleInterview}
        onAnalyze={handleAnalyze}
        onConnect={handleConnect}
        onUpdateTheory={handleUpdateTheory}
        onRemoveTheory={handleRemoveTheory}
        onReadMessage={handleReadMessage}
        onAccuse={handleAccusation}
      />}
      {storageError && <div className="alert alert-error" role="alert">{storageError}</div>}
      {message && <div className={`toast toast-${messageType}`} role="status">{message}<button onClick={() => setMessage("")} aria-label="Dismiss message">×</button></div>}
    </div>
  );
}
