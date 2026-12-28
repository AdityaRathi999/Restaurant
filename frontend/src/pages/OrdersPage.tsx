import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchData } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { Order } from '../types'

export function OrdersPage({ token }: { token: string | null }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return

    fetchData<Order[]>('/orders/', token)
      .then(setOrders)
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false))
  }, [token])

  return (
    <section className="page">
      <p className="eyebrow">YOUR ACCOUNT</p>
      <h1>My orders</h1>
      {!token && <p className="message">Please <Link to="/login">sign in</Link> to see your orders.</p>}
      {loading && token && <p className="message">Loading orders...</p>}
      {token && error && <p className="message error">{error}</p>}
      {token && !loading && !error && orders.length === 0 && <p className="message">You haven’t placed an order yet.</p>}
      <div className="order-list">
        {token && orders.map((order) => (
          <Link className="order-row" to={`/orders/${order.id}`} key={order.id}>
            <div><strong>Order #{order.id}</strong><span>{new Date(order.created_at).toLocaleString()}</span></div>
            <div><span className="status">{order.status}</span><strong>{formatCurrency(order.total_amount)}</strong></div>
          </Link>
        ))}
      </div>
    </section>
  )
}
