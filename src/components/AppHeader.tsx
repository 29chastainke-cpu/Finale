interface AppHeaderProps {
  inInvestigation?: boolean;
  onHome: () => void;
}

export default function AppHeader({ inInvestigation = false, onHome }: AppHeaderProps) {
  return (
    <header className="topbar">
      <a className="brand" href="#" onClick={(event) => { event.preventDefault(); onHome(); }} aria-label="Field Notes home">
        <span className="brand-mark" aria-hidden="true">F<span>N</span></span>
        <span className="brand-name">FIELD NOTES<span>INVESTIGATION BUREAU</span></span>
      </a>
      <div className="topbar-right">
        <span className="archive-status"><span className="status-dot" /> FICTIONAL CASE ARCHIVE</span>
        {inInvestigation && <button className="quiet-button" onClick={onHome}>← Case files</button>}
      </div>
    </header>
  );
}
