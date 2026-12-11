import { products as seedProducts } from '../data/products'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
const ORDERS_KEY = 'lala-demo-orders'
const REQUEST_TIMEOUT = 3000

let offline = false

export function isOfflineMode() {
  return offline
}

function readLocalOrders() {
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalOrders(orders) {
  try {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
  } catch {
    // localStorage may be unavailable — the in-memory result is still returned
  }
}

async function request(path, options = {}) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT)
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      ...options,
    })
    if (!response.ok) throw new Error(`API error ${response.status}`)
    offline = false
    return response.status === 204 ? null : await response.json()
  } finally {
    window.clearTimeout(timer)
  }
}

export async function getProducts() {
  try {
    const data = await request('/products')
    return Array.isArray(data) && data.length > 0 ? data : seedProducts
  } catch {
    offline = true
    return seedProducts
  }
}

export async function getOrders() {
  try {
    const data = await request('/orders?_sort=createdAt&_order=desc')
    return Array.isArray(data) ? data : []
  } catch {
    offline = true
    return readLocalOrders().sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    )
  }
}

export async function createOrder(order) {
  try {
    const data = await request('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    })
    return data
  } catch {
    offline = true
    const localOrder = { ...order, id: `local-${Date.now()}` }
    writeLocalOrders([localOrder, ...readLocalOrders()])
    return localOrder
  }
}

export async function updateOrderStatus(id, status) {
  try {
    const data = await request(`/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    return data
  } catch {
    offline = true
    const orders = readLocalOrders().map((order) =>
      order.id === id ? { ...order, status } : order,
    )
    writeLocalOrders(orders)
    return orders.find((order) => order.id === id) || null
  }
}
