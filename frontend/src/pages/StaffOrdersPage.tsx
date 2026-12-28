import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchData } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { Order, OrderStatus } from '../types'

function nextStatus(status: string): OrderStatus | null {
  if (status === 'pending') return 'confirmed'
  if (status === 'confirmed') return 'preparing'
  if (status === 'preparing') return 'ready'
  if (status === 'ready') return 'completed'
  return null
}

export function StaffOrdersPage({ token }: { token: string | null }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshCount, setRefreshCount] = useState(0)

  useEffect(() => {
    if (!token) return

    fetchData<Order[]>('/staff/orders', token)
      .then((result) => {
        setOrders(result)
        setError('')
      })
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false))
  }, [token, refreshCount])

  async function updateStatus(order: Order) {
    const status = nextStatus(order.status)
    if (!status || !token) return

    try {
      const updated = await fetchData<Order>(`/orders/${order.id}/status`, token, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setOrders((current) => current.map((item) => item.id === updated.id ? updated : item))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not update order.')
    }
  }

  return (
    <section className="page">
      <p className="eyebrow">STAFF</p>
      <div className="page-title-row">
        <h1>Order queue</h1>
        <button className="small-button" onClick={() => { setLoading(true); setRefreshCount(refreshCount + 1) }} disabled={loading || !token}>Refresh</button>
      </div>
      {!token && <p className="message">Please <Link to="/login">sign in with a staff account</Link> to view orders.</p>}
      {loading && token && <p className="message">Loading orders...</p>}
      {token && error && <p className="message error">{error}</p>}
      {token && !loading && !error && orders.length === 0 && <p className="message">There are no orders yet.</p>}
      <div className="order-list">
        {token && orders.map((order) => {
          const next = nextStatus(order.status)
          return (
            <article className="staff-row" key={order.id}>
              <div>
                <strong>Order #{order.id}</strong>
                <span>{order.order_items.map((item) => `${item.quantity} × ${item.menu_item.name}`).join(', ')}</span>
              </div>
              <div className="staff-row-right">
                <span className="status">{order.status}</span>
                <strong>{formatCurrency(order.total_amount)}</strong>
                {next && <button className="small-button" onClick={() => void updateStatus(order)}>Mark {next}</button>}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
