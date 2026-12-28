import { Link } from 'react-router-dom'
import { useRestaurant } from '../context/useRestaurant'

export function HomePage() {
  const { auth } = useRestaurant()
  const isStaff = Boolean(auth.token && auth.role === 'staff')
  const menuPath = isStaff ? '/staff/menu' : '/menu'

  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-copy">
          <p className="eyebrow">A NEIGHBORHOOD TABLE</p>
          <h1>Good food.<br /><em>Good company.</em></h1>
          <p className="home-description">
            A little comfort, a little something new. Find a dish you love
            and we’ll make it fresh for you.
          </p>
          <div className="home-buttons">
            <Link className="primary-link" to={menuPath}>
              {isStaff ? 'Manage menu' : 'Explore the menu'} <span>→</span>
            </Link>
            {!isStaff && <Link className="secondary-link" to="/orders">See your orders</Link>}
          </div>
          <p className="home-note">Thoughtful ingredients. Made with care.</p>
        </div>

        <div className="home-photo">
          <img
            src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=85"
            alt="Fresh vegetables ready to be prepared"
          />
          <div className="photo-caption">
            <span className="caption-mark">✳</span>
            <span><strong>From our kitchen</strong><small>Freshly made, just for you</small></span>
          </div>
        </div>
      </section>

      <section className="home-values" aria-label="What we care about">
        <div><span>01</span><strong>Made fresh</strong><p>We prepare your order when you place it.</p></div>
        <div><span>02</span><strong>Good ingredients</strong><p>Simple food should start with good ingredients.</p></div>
        <div><span>03</span><strong>Made to enjoy</strong><p>Pick your favorites and make it your meal.</p></div>
      </section>

      <section className="home-menu-callout">
        <div>
          <p className="eyebrow">SOMETHING FOR EVERY MOOD</p>
          <h2>Your next favorite is<br /><em>on the menu.</em></h2>
        </div>
        <Link to={menuPath} className="round-link" aria-label={isStaff ? 'Manage the menu' : 'Browse the menu'}>→</Link>
      </section>
    </div>
  )
}
