import { useEffect, useState, type FormEvent } from 'react'
import { fetchData } from '../lib/api'
import { formatCurrency } from '../lib/format'
import type { MenuCategory, MenuItem } from '../types'

interface StaffMenuPageProps {
  token: string
}

export function StaffMenuPage({ token }: StaffMenuPageProps) {
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshCount, setRefreshCount] = useState(0)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [editingItemId, setEditingItemId] = useState<number | null>(null)
  const [itemName, setItemName] = useState('')
  const [itemDescription, setItemDescription] = useState('')
  const [itemPrice, setItemPrice] = useState('')
  const [itemCategory, setItemCategory] = useState('')

  const [categoryName, setCategoryName] = useState('')
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null)

  useEffect(() => {
    fetchData<MenuCategory[]>('/staff/menu/', token)
      .then((result) => {
        setCategories(result)
        setError('')
      })
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false))
  }, [token, refreshCount])

  function resetItemForm() {
    setEditingItemId(null)
    setItemName('')
    setItemDescription('')
    setItemPrice('')
    setItemCategory('')
  }

  function editItem(item: MenuItem) {
    setEditingItemId(item.id)
    setItemName(item.name)
    setItemDescription(item.description || '')
    setItemPrice(String(item.price))
    setItemCategory(String(item.category_id))
  }

  async function saveItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const categoryId = Number(itemCategory || categories[0]?.id)
    if (!categoryId) {
      setError('Add a category before creating a menu item.')
      return
    }

    const data = {
      category_id: categoryId,
      name: itemName.trim(),
      description: itemDescription.trim() || null,
      price: Number(itemPrice),
    }

    try {
      await fetchData<MenuItem>(
        editingItemId ? `/staff/menu/${editingItemId}` : '/staff/menu/',
        token,
        { method: editingItemId ? 'PUT' : 'POST', body: JSON.stringify(data) },
      )
      setMessage(editingItemId ? 'Menu item updated.' : 'Menu item added.')
      setError('')
      resetItemForm()
      setLoading(true)
      setRefreshCount((count) => count + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this item.')
      setMessage('')
    }
  }

  async function changeAvailability(item: MenuItem) {
    const path = item.is_available
      ? `/staff/menu/${item.id}`
      : `/staff/menu/${item.id}/restore`
    const method = item.is_available ? 'DELETE' : 'PATCH'

    try {
      await fetchData(path, token, { method })
      setMessage(item.is_available ? 'Item is now unavailable.' : 'Item is available again.')
      setError('')
      setLoading(true)
      setRefreshCount((count) => count + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not change item availability.')
      setMessage('')
    }
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const path = editingCategoryId
      ? `/staff/menu/categories/${editingCategoryId}`
      : '/staff/menu/categories'

    try {
      await fetchData(path, token, {
        method: editingCategoryId ? 'PUT' : 'POST',
        body: JSON.stringify({ name: categoryName.trim() }),
      })
      setMessage(editingCategoryId ? 'Category renamed.' : 'Category added.')
      setError('')
      setCategoryName('')
      setEditingCategoryId(null)
      setLoading(true)
      setRefreshCount((count) => count + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this category.')
      setMessage('')
    }
  }

  async function deleteCategory(categoryId: number) {
    try {
      await fetchData(`/staff/menu/categories/${categoryId}`, token, { method: 'DELETE' })
      setMessage('Category deleted.')
      setError('')
      setLoading(true)
      setRefreshCount((count) => count + 1)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete this category.')
      setMessage('')
    }
  }

  return (
    <section className="page staff-menu-page">
      <p className="eyebrow">STAFF</p>
      <div className="page-title-row">
        <div>
          <h1>Menu management</h1>
          <p className="message">Add dishes, update details, or change what customers can order.</p>
        </div>
        <button
          className="small-button"
          onClick={() => { setLoading(true); setRefreshCount((count) => count + 1) }}
          disabled={loading}
        >
          Refresh
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="message error">{error}</p>}

      <div className="management-grid">
        <section className="management-card">
          <h2>{editingItemId ? 'Edit menu item' : 'Add a menu item'}</h2>
          <form className="management-form" onSubmit={saveItem}>
            <label>
              Item name
              <input required value={itemName} onChange={(event) => setItemName(event.target.value)} />
            </label>
            <label>
              Description
              <textarea value={itemDescription} onChange={(event) => setItemDescription(event.target.value)} rows={3} />
            </label>
            <div className="form-row">
              <label>
                Price
                <input required type="number" min="0.01" step="0.01" value={itemPrice} onChange={(event) => setItemPrice(event.target.value)} />
              </label>
              <label>
                Category
                <select
                  required
                  value={itemCategory || String(categories[0]?.id || '')}
                  onChange={(event) => setItemCategory(event.target.value)}
                >
                  {categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}
                </select>
              </label>
            </div>
            <div className="form-buttons">
              <button className="submit-button" disabled={loading || categories.length === 0}>
                {editingItemId ? 'Save changes' : 'Add item'}
              </button>
              {editingItemId && <button className="text-button" type="button" onClick={resetItemForm}>Cancel</button>}
            </div>
          </form>
        </section>

        <section className="management-card">
          <h2>{editingCategoryId ? 'Rename category' : 'Add a category'}</h2>
          <form className="category-form" onSubmit={saveCategory}>
            <input
              required
              aria-label="Category name"
              placeholder="Category name"
              value={categoryName}
              onChange={(event) => setCategoryName(event.target.value)}
            />
            <button className="submit-button">{editingCategoryId ? 'Save' : 'Add'}</button>
            {editingCategoryId && <button type="button" className="text-button" onClick={() => { setCategoryName(''); setEditingCategoryId(null) }}>Cancel</button>}
          </form>
          <div className="category-management-list">
            {categories.map((category) => (
              <div className="category-management-row" key={category.id}>
                <span>{category.name}</span>
                <div>
                  <button className="text-button" onClick={() => { setEditingCategoryId(category.id); setCategoryName(category.name) }}>Rename</button>
                  <button className="text-button danger-button" onClick={() => void deleteCategory(category.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="managed-items">
        <h2>Menu items</h2>
        {loading && <p className="message">Loading menu items...</p>}
        {!loading && categories.length === 0 && <p className="message">No categories yet. Add one above to get started.</p>}
        {!loading && categories.map((category) => (
          <section className="managed-category" key={category.id}>
            <h3>{category.name}</h3>
            {category.menu_items.length === 0 && <p className="message">No items in this category.</p>}
            {category.menu_items.map((item) => (
              <article className="managed-item" key={item.id}>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.description || 'No description'} · {formatCurrency(item.price)}</span>
                </div>
                <div className="managed-item-actions">
                  <span className={item.is_available ? 'availability available' : 'availability unavailable'}>
                    {item.is_available ? 'Available' : 'Unavailable'}
                  </span>
                  <button className="text-button" onClick={() => editItem(item)}>Edit</button>
                  <button className="text-button" onClick={() => void changeAvailability(item)}>
                    {item.is_available ? 'Make unavailable' : 'Restore'}
                  </button>
                </div>
              </article>
            ))}
          </section>
        ))}
      </section>
    </section>
  )
}
