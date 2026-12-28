import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Header } from './components/Header'
import { useRestaurant } from './context/useRestaurant'
import { CartPage } from './pages/CartPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MenuPage } from './pages/MenuPage'
import { OrderPage } from './pages/OrderPage'
import { OrdersPage } from './pages/OrdersPage'
import { StaffOrdersPage } from './pages/StaffOrdersPage'
import { StaffMenuPage } from './pages/StaffMenuPage'
import './App.css'

function AppPages() {
  const { auth } = useRestaurant()

  return (
    <div className="app-shell">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={auth.token && auth.role === 'staff' ? <Navigate to="/staff/menu" replace /> : <MenuPage />} />
          <Route path="/cart" element={auth.role === 'staff' ? <Navigate to="/staff/menu" replace /> : <CartPage />} />
          <Route path="/orders" element={auth.role === 'staff' ? <Navigate to="/staff/orders" replace /> : <OrdersPage token={auth.token} />} />
          <Route path="/orders/:id" element={auth.role === 'staff' ? <Navigate to="/staff/orders" replace /> : <OrderPage token={auth.token} />} />
          <Route
            path="/staff/orders"
            element={auth.token && auth.role === 'staff'
              ? <StaffOrdersPage token={auth.token} />
              : <Navigate to="/login" replace />}
          />
          <Route
            path="/staff/menu"
            element={auth.token && auth.role === 'staff'
              ? <StaffMenuPage token={auth.token} />
              : <Navigate to="/login" replace />}
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/menu" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">Dhoran Restaurant · Fresh food, made with care.</footer>
    </div>
  )
}

export default function App() {
  return <BrowserRouter><AppPages /></BrowserRouter>
}
