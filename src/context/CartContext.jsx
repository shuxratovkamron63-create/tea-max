import { useCallback, useEffect, useMemo, useState } from 'react'
import { products as seedProducts } from '../data/products'
import { CartContext } from './cartContext.js'
const CART_KEY = 'lala-cart'
const VIEWED_KEY = 'lala-viewed'
const DEFAULT_VIEWED = [2, 5, 7]

function readStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const stored = readStorage(CART_KEY, [])
    return Array.isArray(stored) ? stored.filter((item) => item?.key) : []
  })

  const [viewed, setViewed] = useState(() => {
    const stored = readStorage(VIEWED_KEY, DEFAULT_VIEWED)
    return Array.isArray(stored) ? stored : DEFAULT_VIEWED
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items))
    } catch {
      // storage can be disabled — cart still works for the current session
    }
  }, [items])

  useEffect(() => {
    try {
      window.localStorage.setItem(VIEWED_KEY, JSON.stringify(viewed))
    } catch {
      // storage can be disabled — recently viewed still works for the session
    }
  }, [viewed])

  const addItem = useCallback((product, options = {}) => {
    if (!product) return
    const size = options.size || product.sizes?.[0] || 'Единый'
    const colorName = options.colorName || product.colorName || ''
    const key = `${product.id}-${size}-${colorName}`
    const amount = Math.max(1, Math.min(99, Math.round(Number(options.qty) || 1)))

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key)
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, qty: Math.min(99, item.qty + amount), selected: true }
            : item,
        )
      }
      return [
        {
          key,
          productId: product.id,
          title: product.title,
          category: product.category,
          price: product.price,
          color: product.color,
          colorName,
          size,
          qty: amount,
          selected: true,
        },
        ...prev,
      ]
    })

    setViewed((prev) =>
      [product.id, ...prev.filter((id) => id !== product.id)].slice(0, 8),
    )
  }, [])

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }, [])

  const setQty = useCallback((key, value) => {
    const qty = Math.max(1, Math.min(99, Math.round(Number(value) || 1)))
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, qty } : item)),
    )
  }, [])

  const toggleSelected = useCallback((key) => {
    setItems((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, selected: !item.selected } : item,
      ),
    )
  }, [])

  const toggleAll = useCallback((selected) => {
    setItems((prev) => prev.map((item) => ({ ...item, selected })))
  }, [])

  const removeSelected = useCallback(() => {
    setItems((prev) => prev.filter((item) => !item.selected))
  }, [])

  const clearSelected = useCallback(() => {
    setItems((prev) => prev.filter((item) => !item.selected))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const markViewed = useCallback((productId) => {
    setViewed((prev) =>
      [productId, ...prev.filter((id) => id !== productId)].slice(0, 8),
    )
  }, [])

  const selectedItems = useMemo(
    () => items.filter((item) => item.selected),
    [items],
  )
  const selectedCount = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.qty, 0),
    [selectedItems],
  )
  const selectedTotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.price * item.qty, 0),
    [selectedItems],
  )
  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  )
  const allSelected = items.length > 0 && items.every((item) => item.selected)
  const someSelected = items.some((item) => item.selected)

  const recentlyViewed = useMemo(
    () =>
      viewed
        .map((id) => seedProducts.find((product) => product.id === id))
        .filter(Boolean),
    [viewed],
  )

  const value = useMemo(
    () => ({
      items,
      addItem,
      removeItem,
      setQty,
      toggleSelected,
      toggleAll,
      removeSelected,
      clearSelected,
      clearCart,
      markViewed,
      selectedItems,
      selectedCount,
      selectedTotal,
      totalCount,
      allSelected,
      someSelected,
      recentlyViewed,
    }),
    [
      items,
      addItem,
      removeItem,
      setQty,
      toggleSelected,
      toggleAll,
      removeSelected,
      clearSelected,
      clearCart,
      markViewed,
      selectedItems,
      selectedCount,
      selectedTotal,
      totalCount,
      allSelected,
      someSelected,
      recentlyViewed,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
