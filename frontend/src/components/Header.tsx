import { Link } from 'react-router-dom'
import { ShoppingBag, Utensils } from 'lucide-react'
import { useRestaurant } from '../context/useRestaurant'

export function Header() {
  const { auth, cartItems, signOut } = useRestaurant()
  const cartCount = cartItems.reduce((sum, line) => sum + line.quantity, 0)

  return (
    <header className="topbar">
      <Link to="/" className="brand">
        <Utensils size={22} />
        <span>Dhoran Restaurant</span>
      </Link>
      <nav>
        <Link to="/">Home</Link>
        {auth.token && auth.role === 'staff' ? (
          <>
            <Link to="/staff/menu">Manage menu</Link>
            <Link to="/staff/orders">Staff orders</Link>
          </>
        ) : (
          <>
            <Link to="/menu">Menu</Link>
            <Link to="/orders">My orders</Link>
          </>
        )}
      </nav>
      <div className="header-right">
        {auth.role !== 'staff' && <Link to="/cart" className="cart-link"><ShoppingBag size={17} /> Cart ({cartCount})</Link>}
        {auth.token ? (
          <button className="plain-button" onClick={signOut}>Sign out</button>
        ) : (
          <Link to="/login">Sign in</Link>
        )}
      </div>
    </header>
  )
}
