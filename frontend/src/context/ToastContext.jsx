// Short pop-up messages: const toast = useToast(); toast('Saved')
import { createContext, useCallback, useContext, useRef, useState } from 'react'

import { AlertIcon, CheckIcon } from '../components/Icons'
import './Toast.css'

const ToastContext = createContext(() => {})

const DURATION_MS = 3500

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]) // [{id, message, kind}]
  const nextId = useRef(1)

  const show = useCallback((message, kind = 'success') => {
    const id = nextId.current++
    setToasts((list) => [...list, { id, message, kind }])
    setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id))
    }, DURATION_MS)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.kind}`}>
            {t.kind === 'error' ? <AlertIcon /> : <CheckIcon />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useToast() {
  return useContext(ToastContext)
}
