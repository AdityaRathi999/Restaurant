import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { fetchData } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { Order } from '../types'
import { useRestaurant } from '../context/useRestaurant'

export function CartPage() {
  const { auth, cartItems, changeQuantity, clearCart } = useRestaurant()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const total = cartItems.reduce(
    (sum, line) => sum + Number(line.item.price) * line.quantity,
    0,
  )

  async function placeOrder() {
    if (!auth.token) {
      navigate('/login')
      return
    }

    try {
      const order = await fetchData<Order>('/orders/', auth.token, {
        method: 'POST',
        body: JSON.stringify({
          items: cartItems.map((line) => ({
            menu_item_id: line.item.id,
            quantity: line.quantity,
          })),
        }),
      })
      clearCart()
      navigate(`/orders/${order.id}`)
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not place your order.')
    }
  }

  return (
    <section className="page cart-page">
      <p className="eyebrow">YOUR ORDER</p>
      <h1>Your cart</h1>

      {cartItems.length === 0 ? (
        <div className="empty-cart">
          <p>Your cart is empty. Choose something good from the menu.</p>
          <Link className="small-button" to="/menu">Browse menu</Link>
        </div>
      ) : (
        <>
          <div className="cart-list">
            {cartItems.map(({ item, quantity }) => (
              <article className="cart-row" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <span>{formatCurrency(item.price)} each</span>
                </div>
                <div className="cart-row-actions">
                  <div className="quantity">
                    <button onClick={() => changeQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button>
                    <span>{quantity}</span>
                    <button onClick={() => changeQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}>+</button>
                  </div>
                  <strong>{formatCurrency(Number(item.price) * quantity)}</strong>
                </div>
              </article>
            ))}
          </div>
          <div className="cart-total">
            <span>Total</span>
            <strong>{formatCurrency(total)}</strong>
          </div>
          {!auth.token && <p className="message">Please <Link to="/login">sign in</Link> before placing the order.</p>}
          {error && <p className="message error">{error}</p>}
          <button className="submit-button checkout-button" onClick={placeOrder} disabled={!auth.token}>Place order</button>
        </>
      )}
    </section>
  )
}
