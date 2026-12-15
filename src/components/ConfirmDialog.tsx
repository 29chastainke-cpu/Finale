interface ConfirmDialogProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDialog({ onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <span className="modal-icon">↻</span>
        <p className="eyebrow">START OVER</p>
        <h2 id="confirm-title">Clear this case file?</h2>
        <p>Your evidence, interviews, theories, and score for this case will be removed. This cannot be undone.</p>
        <div className="modal-actions">
          <button className="outline-button" autoFocus onClick={onCancel}>Keep investigating</button>
          <button className="danger-button" onClick={onConfirm}>Clear progress</button>
        </div>
      </section>
    </div>
  );
}
