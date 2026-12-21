import { useEffect, useRef, useState } from 'react';

export default function ContactModal({
  home,
  tenant,
  owner,
  onClose,
  onSubmit,
}) {
  const [message, setMessage] = useState(
    `Hi ${owner.name}, I am interested in ${home.name} (${home.bhk}, ${home.district}). Could we schedule a visit?`
  );
  const [moveInWindow, setMoveInWindow] = useState('Next month');
  const textareaRef = useRef(null);

  useEffect(() => {
    textareaRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!message.trim()) return;
    onSubmit({
      homeId: home.id,
      homeName: home.name,
      district: home.district,
      message: message.trim(),
      moveInWindow,
    });
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="card modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
      >
        <div className="modal-header">
          <div>
            <span className="demo-pill">Demo data</span>
            <h2 id="contact-modal-title" className="card-title modal-title">
              Contact {owner.name}
            </h2>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={onClose}
            aria-label="Close contact form"
          >
            Close
          </button>
        </div>

        <p className="muted-text modal-subtitle">
          Sending a fictional demo request as <strong>{tenant.name}</strong> (
          {tenant.role}) for <strong>{home.name}</strong>.
        </p>

        <form onSubmit={handleSubmit} className="modal-form">
          <div>
            <label htmlFor="move-in-select" className="field-label">
              Preferred move-in
            </label>
            <select
              id="move-in-select"
              className="text-input"
              value={moveInWindow}
              onChange={(e) => setMoveInWindow(e.target.value)}
            >
              <option value="Within 2 weeks">Within 2 weeks</option>
              <option value="Next month">Next month</option>
              <option value="Flexible">Flexible</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="field-label">
              Message to owner
            </label>
            <textarea
              id="contact-message"
              ref={textareaRef}
              rows={4}
              className="text-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Send demo request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
