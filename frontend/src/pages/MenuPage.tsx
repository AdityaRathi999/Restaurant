import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { fetchData } from '../lib/api'
import { formatCurrency } from '../lib/format'
import { useRestaurant } from '../context/useRestaurant'
import type { MenuCategory, MenuItem } from '../types'

const foodPhotos: Record<string, string> = {
  'tomato soup': 'photo-1547592180-85f173990554',
  'french fries': 'photo-1573080496219-bb080dd4f877',
  'chicken burger': 'photo-1568901346375-23c9450c58cd',
  'paneer butter masala': 'photo-1603894584373-5ac82b2ae398',
}

export function MenuPage() {
  const { auth, cartItems, addToCart, changeQuantity } = useRestaurant()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const cartCount = cartItems.reduce((sum, line) => sum + line.quantity, 0)
  const cartTotal = cartItems.reduce((sum, line) => sum + Number(line.item.price) * line.quantity, 0)

  useEffect(() => {
    fetchData<MenuCategory[]>('/menu/')
      .then(setCategories)
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <section className="page">
      <div className="menu-heading">
        <div>
          <p className="eyebrow">FROM OUR KITCHEN</p>
          <h1>Explore the <em>menu.</em></h1>
          <p>Choose something you love. We’ll take it from here.</p>
        </div>
        <span className="menu-heading-mark">✳</span>
      </div>

      {loading && <p className="message">Loading menu...</p>}
      {error && <p className="message error">{error}. Check that the backend is running.</p>}

      {!loading && !error && categories.map((category) => (
        <section className="category" key={category.id}>
          <h2>{category.name}</h2>
          <div className="food-list">
            {category.menu_items.map((item) => (
              <FoodCard
                key={item.id}
                item={item}
                quantity={cartItems.find((line) => line.item.id === item.id)?.quantity || 0}
                onAdd={() => {
                  if (!auth.token) navigate('/login')
                  else addToCart(item)
                }}
                onChangeQuantity={(amount) => changeQuantity(item.id, amount)}
              />
            ))}
          </div>
        </section>
      ))}

      {cartCount > 0 && (
        <aside className="cart-summary">
          <div>
            <strong>Your order · {cartCount} items</strong>
            <span>{formatCurrency(cartTotal)}</span>
          </div>
          <Link className="small-button cart-open-button" to="/cart">View cart</Link>
        </aside>
      )}
    </section>
  )
}

function FoodCard({
  item,
  quantity,
  onAdd,
  onChangeQuantity,
}: {
  item: MenuItem
  quantity: number
  onAdd: () => void
  onChangeQuantity: (amount: number) => void
}) {
  const photo = foodPhotos[item.name.toLowerCase()] || 'photo-1540189549336-e6e99c3679fe'

  return (
    <article className="food-card">
      <img
        className="food-picture"
        src={`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=700&q=80`}
        alt={item.name}
        loading="lazy"
      />
      <div className="food-info">
        <div className="food-title">
          <h3>{item.name}</h3>
          <strong>{formatCurrency(item.price)}</strong>
        </div>
        <p>{item.description || 'Freshly prepared in our kitchen.'}</p>
        {quantity === 0 ? (
          <button className="small-button" onClick={onAdd}>Add to cart</button>
        ) : (
          <div className="quantity">
            <button onClick={() => onChangeQuantity(-1)} aria-label={`Remove one ${item.name}`}>−</button>
            <span>{quantity}</span>
            <button onClick={() => onChangeQuantity(1)} aria-label={`Add one ${item.name}`}>+</button>
          </div>
        )}
      </div>
    </article>
  )
}
