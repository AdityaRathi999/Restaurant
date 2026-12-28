import { createContext } from 'react'
import type { AuthState, MenuItem } from '../types'

export interface CartLine {
  item: MenuItem
  quantity: number
}

export interface RestaurantContextValue {
  auth: AuthState
  cartItems: CartLine[]
  signIn: (auth: AuthState) => void
  signOut: () => void
  addToCart: (item: MenuItem) => void
  changeQuantity: (itemId: number, amount: number) => void
  clearCart: () => void
}

export const RestaurantContext = createContext<RestaurantContextValue | null>(null)
