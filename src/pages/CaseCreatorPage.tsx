import type { FormEvent } from "react";
import type { CaseDraft } from "../data/types";

interface CaseCreatorPageProps {
  onCancel: () => void;
  onCreate: (draft: CaseDraft) => void;
}

function value(form: FormData, key: string): string {
  return String(form.get(key) ?? "");
}

function readDraft(formElement: HTMLFormElement): CaseDraft {
  const form = new FormData(formElement);
  return {
    title: value(form, "title"),
    setting: value(form, "setting"),
    incident: value(form, "incident"),
    premise: value(form, "premise"),
    sceneDescription: value(form, "sceneDescription"),
    solutionSummary: value(form, "solutionSummary"),
    solutionSuspect: Number(value(form, "solutionSuspect")),
    solutionEvidence: form.getAll("solutionEvidence").map(Number),
    suspects: [0, 1].map((index) => ({
      name: value(form, `suspect-${index}-name`),
      role: value(form, `suspect-${index}-role`),
      motive: value(form, `suspect-${index}-motive`),
      alibi: value(form, `suspect-${index}-alibi`),
      relationship: value(form, `suspect-${index}-relationship`),
      interviewAttire: value(form, `suspect-${index}-interviewAttire`),
      possibleCharges: value(form, `suspect-${index}-possibleCharges`),
    })),
    evidence: [0, 1, 2].map((index) => ({
      title: value(form, `evidence-${index}-title`),
      location: value(form, `evidence-${index}-location`),
      description: value(form, `evidence-${index}-description`),
    })),
  };
}

export default function CaseCreatorPage({ onCancel, onCreate }: CaseCreatorPageProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onCreate(readDraft(event.currentTarget));
  }

  return (
    <main className="home-main creator-main">
      <section className="case-heading creator-heading">
        <div>
          <p className="eyebrow"><span className="eyebrow-line" />CUSTOM CASE ARCHIVE</p>
          <h1>Create a case file</h1>
          <p className="case-location">Build a fictional investigation with two suspects and three discoverable clues.</p>
        </div>
        <button className="quiet-button creator-back" onClick={onCancel}>← Case files</button>
      </section>
      <form className="creator-form" onSubmit={handleSubmit}>
        <fieldset>
          <legend>CASE DETAILS</legend>
          <div className="creator-grid">
            <label>CASE TITLE<input name="title" maxLength={80} required /></label>
            <label>SETTING<input name="setting" maxLength={100} required /></label>
            <label>INCIDENT<input name="incident" maxLength={100} required /></label>
            <label className="creator-wide">CASE SUMMARY<textarea name="premise" rows={3} maxLength={500} required /></label>
            <label className="creator-wide">CRIME-SCENE DESCRIPTION<textarea name="sceneDescription" rows={3} maxLength={700} required /></label>
            <label className="creator-wide">SOLUTION SUMMARY<textarea name="solutionSummary" rows={3} maxLength={700} required /></label>
          </div>
        </fieldset>
        <fieldset>
          <legend>SUSPECTS</legend>
          <div className="creator-grid">
            {[0, 1].map((index) => (
              <section className="creator-subcard" key={index}>
                <h3>Suspect {index + 1}</h3>
                {(["name", "role", "motive", "alibi", "relationship"] as const).map((field) => (
                  <label key={field}>{field === "relationship" ? "KNOWN CONNECTION" : field.toUpperCase()}
                    <textarea name={`suspect-${index}-${field}`} rows={field === "name" || field === "role" ? 1 : 2} maxLength={300} required />
                  </label>
                ))}
                <label className="creator-wide">INTERVIEW ATTIRE (OPTIONAL)
                  <textarea name={`suspect-${index}-interviewAttire`} rows={2} maxLength={300} placeholder="Describe what they are wearing during the interview" />
                </label>
                <label className="creator-wide">POTENTIAL CHARGES (OPTIONAL; ONE PER LINE)
                  <textarea name={`suspect-${index}-possibleCharges`} rows={2} maxLength={500} placeholder="For example: theft of institutional property" />
                </label>
              </section>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>EVIDENCE</legend>
          <div className="creator-grid">
            {[0, 1, 2].map((index) => (
              <section className="creator-subcard" key={index}>
                <h3>Clue {index + 1}</h3>
                {(["title", "location", "description"] as const).map((field) => (
                  <label key={field}>{field.toUpperCase()}
                    <textarea name={`evidence-${index}-${field}`} rows={field === "description" ? 3 : 1} maxLength={400} required />
                  </label>
                ))}
              </section>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>SOLUTION</legend>
          <div className="creator-grid">
            <label>RESPONSIBLE SUSPECT<select name="solutionSuspect" required>
              <option value="">Select suspect</option><option value="0">Suspect 1</option><option value="1">Suspect 2</option>
            </select></label>
            <div className="creator-wide">
              <span className="creator-label">KEY SUPPORTING CLUES</span>
              <div className="supporting-evidence-list">
                {[0, 1, 2].map((index) => (
                  <label className="supporting-evidence-option" key={index}>
                    <input type="checkbox" name="solutionEvidence" value={index} defaultChecked={index < 2} />
                    <span><strong>Clue {index + 1}</strong><small>Include this clue in the supported solution</small></span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </fieldset>
        <div className="creator-actions">
          <button className="outline-button" type="button" onClick={onCancel}>Cancel</button>
          <button className="primary-button" type="submit">Validate and create case <span>→</span></button>
        </div>
      </form>
    </main>
  );
}
