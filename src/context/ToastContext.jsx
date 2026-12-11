import { useCallback, useEffect, useRef, useState } from 'react'
import { CheckIcon } from '../components/Icons'
import { ToastContext } from './toastContext.js'

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timerRef = useRef(0)

  const showToast = useCallback((message) => {
    window.clearTimeout(timerRef.current)
    setToast({ message, id: Date.now() })
    timerRef.current = window.setTimeout(() => setToast(null), 3500)
  }, [])

  useEffect(
    () => () => {
      window.clearTimeout(timerRef.current)
    },
    [],
  )

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast ? (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[70] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-2xl"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-ink">
            <CheckIcon className="h-4 w-4" />
          </span>
          <span>{toast.message}</span>
        </div>
      ) : null}
    </ToastContext.Provider>
  )
}
