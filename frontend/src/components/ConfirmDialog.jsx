import React, { useEffect, useRef } from 'react'
import './ConfirmDialog.css'

const ConfirmDialog = ({
  open,
  title,
  message,
  items,
  confirmLabel = 'Continue',
  cancelLabel = 'Cancel',
  danger = false,
  // Alert mode: informational only (e.g. export errors) — a single OK
  // button, no cancel.
  alert = false,
  onConfirm,
  onCancel,
}) => {
  const cardRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') (alert ? onConfirm : onCancel)()
      // Keep keyboard focus trapped inside the dialog while it is open.
      if (e.key === 'Tab' && cardRef.current) {
        const focusables = cardRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onCancel, onConfirm, alert])

  if (!open) return null

  return (
    <div className="cd-backdrop" onClick={alert ? undefined : onCancel}>
      <div
        className="cd-card"
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        ref={cardRef}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`cd-icon ${danger ? 'cd-icon-danger' : ''}`} aria-hidden="true">
          !
        </div>
        <h2 className="cd-title">{title}</h2>
        <p className="cd-message">{message}</p>
        {items?.length > 0 && (
          <div className="cd-chips">
            {items.map((item) => (
              <span key={item} className="cd-chip">
                {item}
              </span>
            ))}
          </div>
        )}
        <div className="cd-actions">
          {!alert && (
            <button className="cd-btn cd-btn-cancel" onClick={onCancel} autoFocus>
              {cancelLabel}
            </button>
          )}
          <button className={`cd-btn cd-btn-confirm ${danger ? 'cd-btn-danger' : ''}`} onClick={onConfirm} autoFocus={alert}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
