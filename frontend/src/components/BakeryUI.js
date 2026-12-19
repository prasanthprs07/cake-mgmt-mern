import React, { useEffect, useId } from "react";
import { Check, Search, X } from "lucide-react";
import "./BakeryUI.css";

export function SearchBox({ value, onChange, placeholder = "Search…" }) {
  return (
    <label className="search-box">
      <Search size={16} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      <kbd>⌘ K</kbd>
    </label>
  );
}
export function PanelTitle({ title, subtitle, right }) {
  return (
    <div className="panel-header">
      <div>
        <h2>{title}</h2>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
export function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="empty-state">
      <span>
        <Icon size={21} />
      </span>
      <b>{title}</b>
      <p>{text}</p>
    </div>
  );
}
export function FormField({ label, children }) {
  return (
    <label className="form-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Dialog({ title, onClose, children, actions, className = "" }) {
  const titleId = useId();

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="dialog-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby={titleId}
        aria-modal="true"
        className={`dialog-card ${className}`}
        role="dialog"
      >
        <header className="dialog-header">
          <h2 id={titleId}>{title}</h2>
          <button
            aria-label="Close dialog"
            className="icon-button"
            onClick={onClose}
            type="button"
          >
            <X size={17} />
          </button>
        </header>
        <div className="dialog-body">{children}</div>
        {actions && <div className="dialog-actions">{actions}</div>}
      </section>
    </div>
  );
}
export function FormCard({
  id,
  title,
  children,
  onSubmit,
  submitLabel = "Save",
  onCancel,
}) {
  return (
    <form id={id} onSubmit={onSubmit} className="panel entry-panel">
      <PanelTitle
        title={title}
        right={
          onCancel && (
            <button type="button" className="icon-button" onClick={onCancel}>
              <X size={17} />
            </button>
          )
        }
      />
      <div className="form-grid">{children}</div>
      <div className="form-actions">
        <button className="button primary" type="submit">
          <Check size={16} />
          {submitLabel}
        </button>
        {onCancel && (
          <button className="button ghost" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
