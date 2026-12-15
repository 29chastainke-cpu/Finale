import type { CaseData, InvestigationProgress } from "../data/types";

interface CaseSidebarProps {
  caseData: CaseData;
  saved: InvestigationProgress;
  onEvidence: () => void;
}

export default function CaseSidebar({ caseData, saved, onEvidence }: CaseSidebarProps) {
  const recent = saved.discoveredEvidence.slice(-3).reverse()
    .map((id) => caseData.evidence.find((item) => item.id === id))
    .filter((item) => item !== undefined);
  const interviews = Object.values(saved.interviewChoices).reduce((sum, items) => sum + items.length, 0);

  return (
    <aside className="case-sidebar">
      <div className="sidebar-card">
        <div className="sidebar-heading"><span>CASE BRIEF</span><span className="sidebar-icon">⌑</span></div>
        <p className="sidebar-location">{caseData.setting}</p>
        <p className="sidebar-incident">{caseData.incident}</p>
        <div className="sidebar-divider" />
        <div className="sidebar-metric"><span>Evidence logged</span><strong>{saved.discoveredEvidence.length}<small> / {caseData.evidence.length}</small></strong></div>
        <div className="sidebar-metric"><span>Interviews</span><strong>{interviews}<small> questions</small></strong></div>
        <div className="sidebar-metric"><span>Theories</span><strong>{saved.connections.length}</strong></div>
      </div>
      <div className="sidebar-card notebook-sidebar">
        <div className="sidebar-heading"><span>RECENT EVIDENCE</span><button className="text-button" onClick={onEvidence}>VIEW ALL</button></div>
        {recent.length ? recent.map((item) => (
          <div className="recent-evidence" key={item.id}>
            <span>{item.icon}</span><div><strong>{item.title}</strong><small>{item.location}</small></div>
          </div>
        )) : <p className="sidebar-empty">No clues recorded yet. Start at the scene.</p>}
      </div>
      <div className="sidebar-tip"><span>✧</span><div><strong>FIELD TIP</strong><p>Compare what people say with what the scene tells you.</p></div></div>
    </aside>
  );
}
