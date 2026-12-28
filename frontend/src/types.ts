export interface MenuItem {
  id: number
  category_id: number
  name: string
  description: string | null
  price: string | number
  is_available: boolean
}

export interface MenuCategory {
  id: number
  name: string
  menu_items: MenuItem[]
}

export interface OrderItem {
  id: number
  menu_item_id: number
  quantity: number
  unit_price: string | number
  menu_item: { id: number; name: string }
}

export interface Order {
  id: number
  user_id: number
  status: string
  total_amount: string | number
  created_at: string
  order_items: OrderItem[]
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled'

export interface AuthState {
  token: string | null
  email: string | null
  role: 'customer' | 'staff'
}
