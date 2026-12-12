"use client";

import { useEffect, useRef } from "react";

/** Full-screen native dialog. Mount it to open it. */
export default function Dialog({ title, onClose, actions, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const opener = document.activeElement;
    if (!el.open) el.showModal();
    return () => {
      el.close();
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="player"
      aria-label={title}
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="player-bar">
        <h2>{title}</h2>
        <div className="row">
          {actions}
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
      <div className="player-body">{children}</div>
    </dialog>
  );
}
