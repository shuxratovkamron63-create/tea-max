import { useState } from 'react'
import QuickOrderModal from '../modals/QuickOrderModal.jsx'
import { QuickOrderContext } from './quickOrderContext.js'

export function QuickOrderProvider({ children }) {
  const [product, setProduct] = useState(null)
  const [session, setSession] = useState(0)

  const openQuickOrder = (value) => {
    setProduct(value)
    setSession((current) => current + 1)
  }
  const closeQuickOrder = () => setProduct(null)

  return (
    <QuickOrderContext.Provider value={{ openQuickOrder }}>
      {children}
      <QuickOrderModal
        key={session}
        open={Boolean(product)}
        product={product}
        onClose={closeQuickOrder}
      />
    </QuickOrderContext.Provider>
  )
}
