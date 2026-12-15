import type { CSSProperties, FormEvent } from "react";
import { useMemo, useState } from "react";
import type { CaseData, InvestigationProgress, Suspect } from "../data/types";
import CaseSidebar from "../components/CaseSidebar";
import ConfirmDialog from "../components/ConfirmDialog";
import SceneModel3D from "../components/SceneModel3D";
import { getAvailableMessages } from "../state/investigationStore";

export type InvestigationTab = "scene" | "evidence" | "people" | "transcript" | "connections" | "messages" | "accusation";
interface InvestigationPageProps {
  caseData: CaseData;
  saved: InvestigationProgress;
  activeTab: InvestigationTab;
  suspectId: string;
  sceneAreaId: string;
  onTab: (tab: InvestigationTab) => void;
  onSuspect: (id: string) => void;
  onSceneArea: (id: string) => void;
  onRestart: () => void;
  onDiscover: (evidenceId: string) => void;
  onHint: () => void;
  onAsk: (suspectId: string, choiceId: string) => void;
  onAnalyze: (evidenceId: string) => void;
  onConnect: (first: string, second: string, theory: string) => void;
  onUpdateTheory: (index: number, theory: string) => void;
  onRemoveTheory: (index: number) => void;
  onReadMessage: (messageId: string) => void;
  onAccuse: (suspectId: string, reasoning: string, evidenceIds: string[]) => void;
}

const tabs: { id: InvestigationTab; number: string; label: string }[] = [
  { id: "scene", number: "01", label: "Crime scene" },
  { id: "evidence", number: "02", label: "Notebook" },
  { id: "people", number: "03", label: "People" },
  { id: "transcript", number: "04", label: "Transcript" },
  { id: "connections", number: "05", label: "Connections" },
  { id: "messages", number: "06", label: "Messages" },
  { id: "accusation", number: "07", label: "Accusation" },
];

function findEvidence(caseData: CaseData, id: string) {
  return caseData.evidence.find((item) => item.id === id);
}

function Avatar({ suspect, large = false }: { suspect: Suspect; large?: boolean }) {
  return <span className={`suspect-avatar avatar-${suspect.color}${large ? " avatar-large" : ""}`}>{suspect.initials}</span>;
}

function EvidenceCard({
  caseData,
  evidenceId,
  index,
  saved,
  onAnalyze,
}: {
  caseData: CaseData;
  evidenceId: string;
  index: number;
  saved: InvestigationProgress;
  onAnalyze: (id: string) => void;
}) {
  const item = findEvidence(caseData, evidenceId);
  if (!item) return null;
  const analysis = caseData.evidenceAnalysis?.[item.id];
  const analyzed = saved.analyzedEvidence.includes(item.id);
  return (
    <article className="evidence-card" style={{ "--card-index": index } as CSSProperties}>
      <div className="evidence-icon" aria-hidden="true">{item.icon}</div>
      <div className="evidence-card-main">
        <div className="evidence-meta"><span>{item.type}</span><span>·</span><span>{item.location}</span></div>
        <h3>{item.title}</h3><p>{item.description}</p>
        {analysis && (analyzed
          ? <div className="analysis-result"><span>ANALYSIS RESULT</span><p>{analysis}</p></div>
          : <button className="analysis-button" onClick={() => onAnalyze(item.id)}>Analyze this clue <span aria-hidden="true">→</span></button>)}
      </div>
      <span className="evidence-number">E-{String(index + 1).padStart(2, "0")}</span>
    </article>
  );
}

function SceneView({
  caseData,
  saved,
  sceneAreaId,
  onSceneArea: onArea,
  onDiscover,
  onHint,
  onTab,
}: Pick<InvestigationPageProps, "caseData" | "saved" | "sceneAreaId" | "onSceneArea" | "onDiscover" | "onHint" | "onTab">) {
  const areas = caseData.sceneAreas ?? [];
  const activeArea = areas.find((area) => area.id === sceneAreaId) ?? areas[0];
  const scenePoints = useMemo(
    () => caseData.scenePoints.filter((point) => (point.areaId ?? areas[0]?.id) === activeArea?.id),
    [activeArea?.id, caseData.sceneAreas, caseData.scenePoints],
  );
  return (
    <>
      <div className="panel-heading">
        <div><p className="eyebrow">ON THE RECORD</p><h2>{caseData.sceneLabel ?? "Crime scene"}</h2></div>
        <button className="hint-button" onClick={onHint}><span aria-hidden="true">✧</span> Request a hint</button>
      </div>
      <p className="scene-description">{caseData.sceneDescription}</p>
      {areas.length > 1 && (
        <div className="scene-area-tabs" role="group" aria-label="Investigation locations">
          {areas.map((area) => <button key={area.id} className={`scene-area-tab ${activeArea?.id === area.id ? "scene-area-tab-active" : ""}`} onClick={() => onArea(area.id)}>{area.name}</button>)}
        </div>
      )}
      {activeArea && <p className="scene-area-description">{activeArea.description}</p>}
      <div className="scene-board" role="group" aria-label={`Interactive 3D ${activeArea?.name ?? caseData.setting} scene`}>
        <SceneModel3D
          caseData={caseData}
          areaId={activeArea?.id}
          points={scenePoints}
          discoveredEvidence={saved.discoveredEvidence}
          onDiscover={onDiscover}
        />
      </div>
      <div className="scene-legend"><span><i className="legend-dot" /> Unexamined area</span><span><i className="legend-dot legend-found" /> Evidence recorded</span><span>SELECT A MARKER TO INSPECT</span></div>
      <div className="scene-lower">
        <div><p className="eyebrow">INCIDENT SUMMARY</p><p>{caseData.premise}</p></div>
        <button className="outline-button" onClick={() => onTab("evidence")}>Open evidence notebook <span aria-hidden="true">→</span></button>
      </div>
    </>
  );
}

function NotebookView({ caseData, saved, onAnalyze, onTab }: Pick<InvestigationPageProps, "caseData" | "saved" | "onAnalyze" | "onTab">) {
  const undiscovered = caseData.evidence.filter((item) => !saved.discoveredEvidence.includes(item.id));
  const notes = Object.entries(saved.interviewChoices).flatMap(([suspectId, choices]) => {
    const suspect = caseData.suspects.find((item) => item.id === suspectId);
    return choices.map((choice) => ({ suspect: suspect?.name ?? "Unknown", ...choice }));
  });
  const events = [...saved.timeline].reverse();
  return (
    <>
      <div className="panel-heading"><div><p className="eyebrow">EVIDENCE LOG · {String(saved.discoveredEvidence.length).padStart(2, "0")} RECORDED</p><h2>Investigation notebook</h2></div><span className="notebook-stamp">CONFIDENTIAL</span></div>
      <p className="section-intro">Every detail can change the shape of the case. Your notes stay with this file.</p>
      {saved.discoveredEvidence.length ? (
        <div className="evidence-list">{saved.discoveredEvidence.map((id, index) => <EvidenceCard key={id} caseData={caseData} evidenceId={id} index={index} saved={saved} onAnalyze={onAnalyze} />)}</div>
      ) : (
        <div className="empty-state"><span className="empty-icon">⌕</span><h3>No evidence recorded yet</h3><p>Visit the crime scene and inspect a location to begin your notebook.</p><button className="outline-button" onClick={() => onTab("scene")}>Return to the scene →</button></div>
      )}
      <div className="undiscovered-box"><div className="undiscovered-heading"><span>UNEXAMINED LEADS</span><span>{undiscovered.length} remaining</span></div><p>{undiscovered.length ? "Continue examining the scene or speaking with witnesses to find more evidence." : "Every known evidence item has been found."}</p></div>
      {notes.length > 0 && <section className="interview-notes"><div className="minor-heading"><span>INTERVIEW NOTES</span><span>{notes.length} statements</span></div>
        {notes.map((item, index) => <article className="note-card" key={`${item.suspect}-${item.choiceId}-${index}`}><span className="note-mark">“</span><div><p>{item.note}</p><span>{item.suspect} · RECORDED</span></div></article>)}
      </section>}
      <section className="timeline-section"><div className="minor-heading"><span>CASE TIMELINE</span><span>{events.length} entries</span></div>
        {events.length ? <ol className="timeline-list">{events.map((event, index) => <li key={`${event.at}-${index}`}><time dateTime={event.at}>{new Date(event.at).toLocaleString()}</time><p>{event.text}</p></li>)}</ol> : <div className="empty-inline">Your investigation activity will appear here as you examine clues and interview witnesses.</div>}
      </section>
    </>
  );
}

function PeopleView({ caseData, saved, suspectId, onSuspect, onAsk, onTab }: Pick<InvestigationPageProps, "caseData" | "saved" | "suspectId" | "onSuspect" | "onAsk" | "onTab">) {
  const order = new Map(saved.suspectOrder.map((id, index) => [id, index]));
  const suspects = [...caseData.suspects].sort((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity));
  const suspect = suspects.find((item) => item.id === suspectId) ?? suspects[0];
  if (!suspect) return <p className="empty-inline">This case has no listed suspects.</p>;
  const responses = suspect.interview.evidenceBranches.filter((branch) => saved.discoveredEvidence.includes(branch.evidenceId));
  const choices = saved.interviewChoices[suspect.id] ?? [];
  return (
    <>
      <div className="panel-heading"><div><p className="eyebrow">PERSONS OF INTEREST · {suspects.length} FILES</p><h2>Interview room</h2></div><button className="outline-button" onClick={() => onTab("transcript")}>View transcript <span aria-hidden="true">→</span></button></div>
      <div className="suspect-layout">
        <div className="suspect-list" role="list" aria-label="Suspects">
          {suspects.map((person) => <button key={person.id} className={`suspect-tab ${person.id === suspect.id ? "suspect-tab-active" : ""}`} onClick={() => onSuspect(person.id)} aria-current={person.id === suspect.id}>
            <Avatar suspect={person} /><span><strong>{person.name}</strong><small>{person.role}</small></span><span className="suspect-chevron" aria-hidden="true">›</span>
          </button>)}
        </div>
        <article className="suspect-profile">
          <div className="profile-top"><Avatar suspect={suspect} large /><div><p className="eyebrow">PERSON OF INTEREST</p><h3>{suspect.name}</h3><span>{suspect.role}</span></div></div>
          <div className="profile-facts">
            <div><span>MOTIVE</span><p>{suspect.motive}</p></div>
            <div><span>STATED ALIBI</span><p>{suspect.alibi}</p></div>
            <div><span>KNOWN CONNECTIONS</span><p>{suspect.relationship}</p></div>
          </div>
          <section className="attire-section" aria-label="Interview attire"><span>INTERVIEW ATTIRE</span><p>{suspect.interviewAttire ?? "No clothing description was recorded for this person."}</p></section>
          <section className="charge-section" aria-labelledby="charges-heading">
            <div className="charge-heading"><h4 id="charges-heading">Charges</h4><span>POTENTIAL · NOT A FINDING OF GUILT</span></div>
            <p className="charge-disclaimer">Possible fictional charges to consider if supported by the evidence:</p>
            {suspect.possibleCharges?.length
              ? <ul className="charge-list">{suspect.possibleCharges.map((charge) => <li key={charge.name}><strong>{charge.name}</strong><span>{charge.basis}</span></li>)}</ul>
              : <p className="charge-empty">No specific charges are listed for this person in the current case file.</p>}
          </section>
          <div className="interview-box">
            <div className="interview-box-heading"><span>INTERVIEW TRANSCRIPT</span><span className="recording-dot" /></div>
            <p className="interview-quote">{suspect.interview.opening}</p>
            {responses.length
              ? <div className="evidence-response"><span className="response-label">AFTER REVIEWING EVIDENCE</span>{responses.map((branch) => <p key={branch.evidenceId}><b>{findEvidence(caseData, branch.evidenceId)?.title}:</b> {branch.text}</p>)}</div>
              : <p className="response-locked">Discover clues to unlock evidence-specific responses.</p>}
            {choices.length > 0 && <div className="choice-history"><span className="response-label">YOUR QUESTIONS</span>{choices.map((choice) => <p key={choice.choiceId}>{choice.reply}</p>)}</div>}
            <div className="question-list"><span className="response-label">ASK A QUESTION</span>
              {suspect.interview.choices.map((choice) => {
                const asked = choices.some((item) => item.choiceId === choice.id);
                const locked = Boolean(
                  (choice.requiresEvidence && !saved.discoveredEvidence.includes(choice.requiresEvidence)) ||
                  (choice.requiresChoice && !choices.some((item) => item.choiceId === choice.requiresChoice)),
                );
                const lockText = choice.requiresChoice ? "Ask the prerequisite question first" : "Discover required evidence first";
                return <button key={choice.id} className={`question-button ${asked ? "question-asked" : ""}`} onClick={() => onAsk(suspect.id, choice.id)} disabled={asked || locked}>
                  <span>{choice.prompt}{locked && <small className="question-lock">{lockText}</small>}</span><span>{asked ? "✓" : locked ? "⌑" : "↗"}</span>
                </button>;
              })}
            </div>
          </div>
        </article>
      </div>
    </>
  );
}

function TranscriptView({ caseData, saved, onTab }: Pick<InvestigationPageProps, "caseData" | "saved" | "onTab">) {
  const order = new Map(saved.suspectOrder.map((id, index) => [id, index]));
  const suspects = [...caseData.suspects].sort((a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity));
  return (
    <>
      <div className="panel-heading"><div><p className="eyebrow">RECORDED STATEMENTS · {Object.values(saved.interviewChoices).reduce((sum, items) => sum + items.length, 0)} ANSWERS</p><h2>Interview transcript</h2></div><span className="notebook-stamp">CASE RECORD</span></div>
      <p className="section-intro">Review what each person said, including answers that became available after you found evidence. Compare their statements before choosing who you believe is responsible.</p>
      <div className="transcript-list">
        {suspects.map((suspect) => {
          const choices = saved.interviewChoices[suspect.id] ?? [];
          const branches = suspect.interview.evidenceBranches.filter((branch) => saved.discoveredEvidence.includes(branch.evidenceId));
          return <article className="transcript-card" key={suspect.id}>
            <header className="transcript-suspect"><Avatar suspect={suspect} /><div><p className="eyebrow">PERSON OF INTEREST</p><h3>{suspect.name}</h3><span>{suspect.role}</span></div><span className="transcript-count">{choices.length} {choices.length === 1 ? "answer" : "answers"}</span></header>
            <div className="transcript-entry transcript-attire"><span className="transcript-label">INTERVIEW ATTIRE</span><p>{suspect.interviewAttire ?? "No clothing description was recorded for this person."}</p></div>
            <div className="transcript-entry transcript-opening"><span className="transcript-label">OPENING STATEMENT</span><p>{suspect.interview.opening}</p></div>
            {branches.map((branch) => <div className="transcript-entry transcript-evidence" key={branch.evidenceId}><span className="transcript-label">AFTER REVIEWING · {findEvidence(caseData, branch.evidenceId)?.title ?? "CASE EVIDENCE"}</span><p>{branch.text}</p></div>)}
            {choices.map((answer) => <div className="transcript-entry transcript-answer" key={answer.choiceId}>
              <span className="transcript-label">YOUR QUESTION</span><p className="transcript-question">{suspect.interview.choices.find((choice) => choice.id === answer.choiceId)?.prompt ?? "Follow-up question"}</p>
              <span className="transcript-label">{suspect.name.toUpperCase()}</span><p>{answer.reply}</p>{answer.note && <p className="transcript-note">{answer.note}</p>}
            </div>)}
            {!choices.length && !branches.length && <p className="transcript-empty">No follow-up statements recorded yet. Visit People to interview this person and unlock evidence-based responses.</p>}
          </article>;
        })}
      </div>
      <section className="verdict-prompt"><div><p className="eyebrow">YOUR CONCLUSION</p><h3>Who do you think did it?</h3><p>Use the statements and evidence you’ve gathered to make your accusation.</p></div><button className="primary-button" onClick={() => onTab("accusation")}>Choose who’s responsible <span aria-hidden="true">→</span></button></section>
    </>
  );
}

function MessagesView({ caseData, saved, onReadMessage }: Pick<InvestigationPageProps, "caseData" | "saved" | "onReadMessage">) {
  const messages = getAvailableMessages(saved, caseData);
  return (
    <>
      <div className="panel-heading">
        <div><p className="eyebrow">INCOMING CASE UPDATES · {messages.filter((message) => !saved.readMessages.includes(message.id)).length} UNREAD</p><h2>Investigation messages</h2></div>
        <span className="notebook-stamp">FIELD CHANNEL</span>
      </div>
      <p className="section-intro">Your case partner and people connected to the investigation will check in as new leads come in.</p>
      {messages.length ? (
        <div className="message-list">
          {messages.map((message) => {
            const read = saved.readMessages.includes(message.id);
            return (
              <article className={`message-card ${read ? "message-read" : "message-unread"}`} key={message.id}>
                <div className="message-card-header">
                  <span className="message-avatar" aria-hidden="true">{message.sender.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</span>
                  <div><strong>{message.sender}</strong><span>{message.relationship}</span></div>
                  <span className={`message-status ${read ? "" : "message-status-new"}`}>{read ? "READ" : "NEW"}</span>
                </div>
                <p>{message.text}</p>
                {!read && <button className="text-button" onClick={() => onReadMessage(message.id)}>Mark as read</button>}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-state"><span className="empty-icon">✉</span><h3>No new messages yet</h3><p>Keep investigating. Updates will arrive as you record clues and interview people.</p></div>
      )}
    </>
  );
}

function ConnectionsView({ caseData, saved, onConnect, onUpdateTheory, onRemoveTheory }: Pick<InvestigationPageProps, "caseData" | "saved" | "onConnect" | "onUpdateTheory" | "onRemoveTheory">) {
  const available = saved.discoveredEvidence.map((id) => findEvidence(caseData, id)).filter((item) => item !== undefined);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onConnect(String(form.get("first") ?? ""), String(form.get("second") ?? ""), String(form.get("theory") ?? ""));
    event.currentTarget.reset();
  }
  return (
    <>
      <div className="panel-heading"><div><p className="eyebrow">DEDUCTION BOARD</p><h2>Connect the clues</h2></div><span className="notebook-stamp">WORKING THEORY</span></div>
      <p className="section-intro">Choose two pieces of evidence and record what you think they tell you. Your theory becomes part of the notebook.</p>
      {available.length >= 2 ? <form className="connection-form" onSubmit={handleSubmit}>
        <label>FIRST CLUE<select name="first" required defaultValue=""><option value="" disabled>Select evidence…</option>{available.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <span className="connection-link" aria-hidden="true">↔</span>
        <label>SECOND CLUE<select name="second" required defaultValue=""><option value="" disabled>Select evidence…</option>{available.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
        <label className="theory-label">YOUR THEORY<textarea name="theory" rows={3} maxLength={400} placeholder="How might these clues fit together?" required /></label>
        <button className="primary-button" type="submit">Record connection <span>→</span></button>
      </form> : <div className="empty-state compact-empty"><span className="empty-icon">↔</span><h3>Find more evidence first</h3><p>You need at least two recorded clues to make a connection.</p></div>}
      <div className="connection-records"><div className="minor-heading"><span>RECORDED CONNECTIONS</span><span>{saved.connections.length} theories</span></div>
        {saved.connections.length ? saved.connections.map((item, index) => {
          const first = findEvidence(caseData, item.a);
          const second = findEvidence(caseData, item.b);
          return <article className={`connection-card ${item.correct ? "connection-correct" : ""}`} key={`${item.a}-${item.b}`}>
            <div className="connection-card-top"><span className="connection-index">T-{String(index + 1).padStart(2, "0")}</span><span className="connection-verdict">{item.correct ? "SUPPORTED BY CASE" : "WORKING THEORY"}</span></div>
            <div className="connection-pair"><strong>{first?.title ?? "Unknown clue"}</strong><span>↔</span><strong>{second?.title ?? "Unknown clue"}</strong></div>
            <p className="theory-text">“{item.theory}”</p>
            {item.correct ? <p className="deduction-feedback"><span>✓</span> {item.conclusion}</p> : <p className="deduction-feedback deduction-open">Keep examining the case to test this theory.</p>}
            <details className="theory-edit"><summary>Edit or remove this theory</summary>
              <form onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); onUpdateTheory(index, String(data.get("theory") ?? "")); }}>
                <label className="theory-label">YOUR THEORY<textarea name="theory" rows={2} maxLength={400} defaultValue={item.theory} required /></label>
                <button className="outline-button" type="submit">Save changes</button>
                <button className="text-button" type="button" onClick={() => onRemoveTheory(index)}>Remove theory</button>
              </form>
            </details>
          </article>;
        }) : <div className="empty-inline">No theories recorded. Select two clues above to start connecting evidence.</div>}
      </div>
    </>
  );
}

function scoreBreakdown(caseData: CaseData, saved: InvestigationProgress) {
  const scoring = caseData.scoring;
  const evidencePoints = Math.round(saved.discoveredEvidence.length / caseData.evidence.length * scoring.evidenceWeight);
  const correctLinks = Math.min(saved.connections.filter((item) => item.correct).length, scoring.maxConnections);
  const analysisWeight = scoring.analysisWeight ?? 0;
  const analysisPoints = Math.min(saved.analyzedEvidence.length, scoring.maxAnalysis ?? 0) * analysisWeight;
  const solutionEvidence = caseData.solutionEvidence ?? [];
  const supportedEvidence = saved.accusationEvidence.filter((id) => solutionEvidence.includes(id)).length;
  const supportPoints = solutionEvidence.length ? Math.round(supportedEvidence / solutionEvidence.length * (scoring.supportWeight ?? 0)) : 0;
  return <div className="score-breakdown">
    <div><span>Evidence examined</span><strong>{evidencePoints}/{scoring.evidenceWeight}</strong></div>
    <div><span>Supported deductions</span><strong>{correctLinks * scoring.connectionWeight}/{scoring.maxConnections * scoring.connectionWeight}</strong></div>
    <div><span>Evidence analysis</span><strong>{analysisPoints}/{(scoring.maxAnalysis ?? 0) * analysisWeight}</strong></div>
    <div><span>Supporting evidence cited</span><strong>{supportPoints}/{scoring.supportWeight ?? 0}</strong></div>
    <div><span>Hints used</span><strong>−{saved.hintsUsed * scoring.hintPenalty}</strong></div>
    <div><span>Incorrect attempts</span><strong>−{Math.max(0, saved.attempts - 1) * scoring.wrongAttemptPenalty}</strong></div>
  </div>;
}

function AccusationView({ caseData, saved, onAccuse }: Pick<InvestigationPageProps, "caseData" | "saved" | "onAccuse">) {
  const suspects = [...caseData.suspects].sort((a, b) => saved.suspectOrder.indexOf(a.id) - saved.suspectOrder.indexOf(b.id));
  if (saved.completed && saved.accusation) {
    const required = caseData.solutionEvidence ?? [];
    const supported = saved.accusationEvidence.filter((id) => required.includes(id));
    const unsupported = saved.accusationEvidence.filter((id) => !required.includes(id));
    const missing = required.filter((id) => !saved.accusationEvidence.includes(id));
    const conclusive = saved.accusation.outcome === "conclusive";
    return <section className="outcome-card outcome-correct">
      <div className="outcome-seal">{conclusive ? "✓" : "!"}</div><p className="eyebrow">CASE CLOSED · SCORE {saved.score}/100</p>
      <h2>{conclusive ? "Your case is fully supported." : "You found the right person, but the file is incomplete."}</h2>
      <p className="outcome-lede">You identified {caseData.suspects.find((item) => item.id === saved.accusation?.suspectId)?.name} as responsible.</p>
      <div className="outcome-evidence">
        <div><strong>Supported evidence</strong><p>{supported.length ? supported.map((id) => findEvidence(caseData, id)?.title).join(", ") : "None of the key clues were included."}</p></div>
        {unsupported.length > 0 && <div><strong>Other clues cited</strong><p>{unsupported.map((id) => findEvidence(caseData, id)?.title).join(", ")}</p></div>}
        {missing.length > 0 && <div><strong>Key clues not cited</strong><p>{missing.map((id) => findEvidence(caseData, id)?.title).join(", ")}</p></div>}
      </div>
      <div className="solution-panel"><span>CASE SUMMARY</span><p>{caseData.solutionSummary}</p></div>
      {scoreBreakdown(caseData, saved)}
    </section>;
  }
  const available = saved.discoveredEvidence.map((id) => findEvidence(caseData, id)).filter((item) => item !== undefined);
  const selected = new Set(saved.accusationEvidence);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onAccuse(
      String(form.get("suspect") ?? ""),
      String(form.get("reasoning") ?? ""),
      form.getAll("supportingEvidence").map(String),
    );
  }
  return <>
    <div className="panel-heading"><div><p className="eyebrow">FINAL REVIEW · ATTEMPT {saved.attempts + 1}</p><h2>Who do you think did it?</h2></div><span className="notebook-stamp">YOUR CALL</span></div>
    {saved.accusation && !saved.accusation.correct && <div className="feedback-box feedback-caution"><span>↻</span><div><strong>That theory doesn't fit the full record.</strong><p>Review your notes, then make another accusation when you're ready.</p></div></div>}
    <p className="section-intro">Choose the person you believe is responsible, cite the clues that support your conclusion, and explain how the facts fit together.</p>
    <form className="accusation-form" onSubmit={handleSubmit}>
      <fieldset><legend>WHO IS RESPONSIBLE?</legend><div className="accusation-options">
        {suspects.map((suspect) => <label className="accusation-option" key={suspect.id}>
          <input type="radio" name="suspect" value={suspect.id} defaultChecked={saved.accusation?.suspectId === suspect.id} required />
          <Avatar suspect={suspect} /><span><strong>{suspect.name}</strong><small>{suspect.role}</small></span><span className="radio-mark" />
        </label>)}
      </div></fieldset>
      <fieldset className="supporting-evidence-field"><legend>WHICH DISCOVERED CLUES SUPPORT YOUR CASE?</legend><p className="field-help">Select at least one clue. A complete case cites every key piece of evidence.</p>
        {available.length ? <div className="supporting-evidence-list">{available.map((item) => <label className="supporting-evidence-option" key={item.id}>
          <input type="checkbox" name="supportingEvidence" value={item.id} defaultChecked={selected.has(item.id)} />
          <span><strong>{item.title}</strong><small>{item.type} · {item.location}</small></span>
        </label>)}</div> : <div className="empty-inline">Discover evidence at the crime scene before making an accusation.</div>}
      </fieldset>
      <label className="reasoning-field">YOUR REASONING<textarea name="reasoning" rows={5} maxLength={1000} defaultValue={saved.accusation?.reasoning ?? ""} placeholder="Which clues matter most? How do they connect to the suspect's motive, access, or alibi?" required /><span>Use the evidence you gathered to explain your conclusion.</span></label>
      <div className="accusation-note"><span>✧</span><p>Your score reflects evidence found and analyzed, supported deductions, the clues you cite, and hints used. An incorrect accusation can be revisited.</p></div>
      <button className="primary-button accusation-submit" type="submit" disabled={!available.length}>Submit final accusation <span>→</span></button>
    </form>
  </>;
}

export default function InvestigationPage(props: InvestigationPageProps) {
  const {
    caseData, saved, activeTab, onTab, onRestart,
  } = props;
  const [restartConfirm, setRestartConfirm] = useState(false);
  const found = saved.discoveredEvidence.length;
  const percentage = Math.round(found / caseData.evidence.length * 100);
  const unreadMessages = getAvailableMessages(saved, caseData)
    .filter((message) => !saved.readMessages.includes(message.id)).length;
  function confirmRestart() {
    setRestartConfirm(false);
    onRestart();
  }
  const view = activeTab === "scene" ? <SceneView {...props} />
    : activeTab === "evidence" ? <NotebookView {...props} />
      : activeTab === "people" ? <PeopleView {...props} />
        : activeTab === "transcript" ? <TranscriptView {...props} />
          : activeTab === "connections" ? <ConnectionsView {...props} />
            : activeTab === "messages" ? <MessagesView {...props} />
              : <AccusationView {...props} />;

  return <>
    <main className="investigation-main">
      <section className="case-heading">
        <div><p className="eyebrow"><span className="eyebrow-line" />{caseData.category}</p><h1>{caseData.title}</h1>
          <p className="case-location"><span aria-hidden="true">⌖</span> {caseData.setting} <span className="location-separator">·</span> {caseData.incident}</p>
        </div>
        <div className="progress-card">
          <div className="progress-card-top"><span>INVESTIGATION</span><strong>{percentage}%</strong></div>
          <div className="progress-track"><span style={{ width: `${percentage}%` }} /></div>
          <div className="progress-card-bottom"><span>{found} OF {caseData.evidence.length} CLUES</span><button className="text-button" onClick={() => setRestartConfirm(true)}>Restart case</button></div>
        </div>
      </section>
      <nav className="tabs" aria-label="Investigation sections">
        {tabs.map((tab) => <button key={tab.id} className={`tab ${activeTab === tab.id ? "tab-active" : ""}`} onClick={() => onTab(tab.id)} aria-current={activeTab === tab.id ? "page" : undefined}>
          <span className="tab-number">{tab.number}</span><span>{tab.id === "scene" ? caseData.sceneLabel ?? tab.label : tab.label}</span>{tab.id === "evidence" && found > 0 && <span className="tab-count">{found}</span>}{tab.id === "messages" && unreadMessages > 0 && <span className="tab-count">{unreadMessages}</span>}
        </button>)}
      </nav>
      <div className="content-layout">
        <section className="main-panel">{view}</section>
        <CaseSidebar caseData={caseData} saved={saved} onEvidence={() => onTab("evidence")} />
      </div>
      <footer className="investigation-footer"><span>FIELD NOTES · {caseData.difficulty}</span><span>PROGRESS SAVES AUTOMATICALLY</span></footer>
    </main>
    {restartConfirm && <ConfirmDialog onCancel={() => setRestartConfirm(false)} onConfirm={confirmRestart} />}
  </>;
}
