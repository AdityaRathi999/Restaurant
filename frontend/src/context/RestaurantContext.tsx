import { useCallback, useEffect, useState, type ReactNode } from 'react'
import type { AuthState, MenuItem } from '../types'
import { RestaurantContext, type CartLine, type RestaurantContextValue } from './restaurant-context'

function getSavedAuth(): AuthState {
  return {
    token: localStorage.getItem('restaurant-token'),
    email: localStorage.getItem('restaurant-email'),
    role: localStorage.getItem('restaurant-role') === 'staff' ? 'staff' : 'customer',
  }
}

export function RestaurantProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(getSavedAuth)
  const [cartItems, setCartItems] = useState<CartLine[]>([])

  function signIn(nextAuth: AuthState) {
    localStorage.setItem('restaurant-token', nextAuth.token || '')
    localStorage.setItem('restaurant-email', nextAuth.email || '')
    localStorage.setItem('restaurant-role', nextAuth.role)
    setAuth(nextAuth)
  }

  const signOut = useCallback(() => {
    localStorage.removeItem('restaurant-token')
    localStorage.removeItem('restaurant-email')
    localStorage.removeItem('restaurant-role')
    setAuth({ token: null, email: null, role: 'customer' })
    setCartItems([])
  }, [])

  function addToCart(item: MenuItem) {
    if (!auth.token || auth.role !== 'customer') return

    setCartItems((currentItems) => {
      const existing = currentItems.find((line) => line.item.id === item.id)
      if (existing) {
        return currentItems.map((line) =>
          line.item.id === item.id ? { ...line, quantity: line.quantity + 1 } : line,
        )
      }
      return [...currentItems, { item, quantity: 1 }]
    })
  }

  function changeQuantity(itemId: number, amount: number) {
    setCartItems((currentItems) =>
      currentItems.flatMap((line) => {
        if (line.item.id !== itemId) return [line]
        const quantity = line.quantity + amount
        return quantity > 0 ? [{ ...line, quantity }] : []
      }),
    )
  }

  function clearCart() {
    setCartItems([])
  }

  useEffect(() => {
    function syncLoginFromOtherTab() {
      const savedAuth = getSavedAuth()
      if (!savedAuth.token) signOut()
      else setAuth(savedAuth)
    }

    window.addEventListener('storage', syncLoginFromOtherTab)
    window.addEventListener('restaurant:logout', signOut)
    return () => {
      window.removeEventListener('storage', syncLoginFromOtherTab)
      window.removeEventListener('restaurant:logout', signOut)
    }
  }, [signOut])

  const value: RestaurantContextValue = {
    auth,
    cartItems,
    signIn,
    signOut,
    addToCart,
    changeQuantity,
    clearCart,
  }

  return <RestaurantContext.Provider value={value}>{children}</RestaurantContext.Provider>
}
