import { useContext } from 'react'
import { QuickOrderContext } from './quickOrderContext.js'

export function useQuickOrder() {
  const context = useContext(QuickOrderContext)
  if (!context) {
    throw new Error('useQuickOrder must be used within QuickOrderProvider')
  }
  return context
}
