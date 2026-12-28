import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchData } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { Order } from '../types'

export function OrderPage({ token }: { token: string | null }) {
  const { id } = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token || !id) return

    fetchData<Order>(`/orders/${id}`, token)
      .then(setOrder)
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false))
  }, [id, token])

  return (
    <section className="page">
      <Link className="back-link" to="/orders">← Back to my orders</Link>
      <h1>Order #{id}</h1>
      {!token && <p className="message">Please <Link to="/login">sign in</Link> to view this order.</p>}
      {loading && token && <p className="message">Loading order...</p>}
      {token && error && <p className="message error">{error}</p>}
      {token && order && (
        <div className="detail-card">
          <div className="detail-heading">
            <div><span>Status</span><strong className="status">{order.status}</strong></div>
            <div><span>Placed</span><strong>{new Date(order.created_at).toLocaleString()}</strong></div>
          </div>
          <h2>Items</h2>
          {order.order_items.map((item) => (
            <div className="detail-item" key={item.id}>
              <span>{item.quantity} × {item.menu_item.name}</span>
              <strong>{formatCurrency(Number(item.unit_price) * item.quantity)}</strong>
            </div>
          ))}
          <div className="detail-total"><span>Total</span><strong>{formatCurrency(order.total_amount)}</strong></div>
        </div>
      )}
    </section>
  )
}
