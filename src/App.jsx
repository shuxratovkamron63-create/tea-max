import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Cart from './pages/Cart'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import OrderReview from './pages/OrderReview'
import AdminOrders from './pages/admin/Orders'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="cart" element={<Cart />} />
        <Route path="order" element={<OrderReview />} />
        <Route path="admin/orders" element={<AdminOrders />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
