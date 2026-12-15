import type { CSSProperties } from "react";
import type { CaseData, ProgressStore } from "../data/types";

interface CaseSelectionPageProps {
  cases: CaseData[];
  progress: ProgressStore;
  onOpen: (caseId: string) => void;
  onCreate: () => void;
}

export default function CaseSelectionPage({ cases, progress, onOpen, onCreate }: CaseSelectionPageProps) {
  return (
    <main className="home-main">
      <section className="home-intro">
        <div className="intro-copy">
          <p className="eyebrow"><span className="eyebrow-line" /> THE CASE FILES</p>
          <h1>Look closer.<br /><em>Find the truth.</em></h1>
          <p className="intro-description">Every detail has a story. Explore the scene, question the people who were there, and build a case that holds together.</p>
          <div className="intro-meta"><span>{String(cases.length).padStart(2, "0")}</span> FICTIONAL INVESTIGATIONS <span className="meta-divider">/</span> YOUR NOTES SAVE AUTOMATICALLY</div>
        </div>
        <aside className="briefing-card">
          <div className="briefing-icon" aria-hidden="true">✳</div>
          <p className="eyebrow">YOUR FIELD GUIDE</p>
          <p>Inspect every location. Keep an open mind. Connect evidence before you make an accusation.</p>
          <div className="briefing-rule" />
          <span>THERE IS MORE THAN ONE WAY TO SOLVE A CASE.</span>
        </aside>
      </section>
      <section className="case-section" aria-labelledby="case-list-title">
        <div className="section-heading">
          <div><p className="eyebrow">SELECT AN INVESTIGATION</p><h2 id="case-list-title">Open case files</h2></div>
          <button className="outline-button" onClick={onCreate}>Create a case <span aria-hidden="true">+</span></button>
        </div>
        {cases.length ? (
          <div className="case-grid">
            {cases.map((caseData, index) => {
              const saved = progress.cases[caseData.id];
              const status = !saved
                ? { text: "NOT STARTED", tone: "neutral", detail: "Open the file to begin" }
                : saved.completed
                  ? { text: "CASE SOLVED", tone: "solved", detail: `Score ${saved.score}/100` }
                  : { text: "IN PROGRESS", tone: "active", detail: `${saved.discoveredEvidence.length} / ${caseData.evidence.length} clues found` };
              return (
                <article className="case-card"                 style={{ "--card-index": index } as CSSProperties} key={caseData.id}>
                  <div className="case-card-top">
                    <span className="case-number">{caseData.difficulty}</span>
                    <span className={`status-pill status-${status.tone}`}><span />{status.text}</span>
                  </div>
                  <div className={`case-art case-art-${index + 1}`} aria-hidden="true">
                    <div className="art-sun" /><div className="art-window" />
                    <span className="art-stamp">{caseData.id.startsWith("custom-") ? "C·S" : caseData.id === "the-quiet-beacon" ? "Q·B" : index === 0 ? "N·M" : "W·C"}</span>
                  </div>
                  <div className="case-card-content">
                    <p className="eyebrow">{caseData.category}</p><h2>{caseData.title}</h2>
                    <p className="case-premise">{caseData.premise}</p>
                    <div className="case-card-bottom">
                      <span className="case-progress">{status.detail}</span>
                      <button className="arrow-button" onClick={() => onOpen(caseData.id)} aria-label={`Open ${caseData.title}`}>
                        {saved ? "Resume file" : "Open file"} <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <div className="empty-state"><span className="empty-icon">⌑</span><h3>No case files available</h3><p>Create a case or refresh the page to try loading the archive again.</p></div>}
      </section>
      <footer className="home-footer"><span>FIELD NOTES · AN INTERACTIVE FICTION EXPERIENCE</span><span>ALL CASES AND CHARACTERS ARE FICTIONAL</span></footer>
    </main>
  );
}
