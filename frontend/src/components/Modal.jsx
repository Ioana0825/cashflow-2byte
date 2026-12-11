// Pop-up window on the native <dialog>: backdrop, focus trap and Esc for free
import { useEffect, useRef } from 'react'

import { CloseIcon } from './Icons'
import './Modal.css'

export default function Modal({ title, onClose, children, size = 'md' }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  // Esc: let React state close it
  function handleCancel(event) {
    event.preventDefault()
    onClose()
  }

  // Click on the backdrop closes it
  function handleClick(event) {
    if (event.target === dialogRef.current) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className={`modal modal-${size}`}
      onCancel={handleCancel}
      onClick={handleClick}
      aria-labelledby="modal-title"
    >
      <div className="modal-box">
        <header className="modal-head">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
