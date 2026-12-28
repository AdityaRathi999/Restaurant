# Restaurant frontend

Simple React pages for the FastAPI restaurant backend.

## Run

Start the backend on port `8000`, then run these commands from `frontend/`:

```sh
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` if the backend is at a different address. See `.env.example`.

## Pages

- `/menu` loads `GET /menu/`; add dishes to the order and submit with `POST /orders/`.
- `/cart` shows the signed-in customer’s selected items before checkout.
- `/orders` loads `GET /orders/`.
- `/orders/:id` loads `GET /orders/{id}`.
- `/staff/orders` loads `GET /staff/orders` and lets staff advance order status.
- `/staff/menu` loads and manages menu items and categories. Staff can add/edit items and use `PATCH /staff/menu/{id}/availability` to mark them unavailable or restore them.
- `/login` signs in or registers an account.

The cart and login state are shared through `src/context/RestaurantContext.tsx`. Signing out clears the cart. The app also signs out when an API request returns `401` or when the login is removed in another browser tab.

The backend checks customer and staff permissions. Staff navigation only appears after staff sign-in is confirmed by the backend.
