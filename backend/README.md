# Ecommerce API

## Run

From the repository root, use `npm run dev` for development or `npm start` to run the server. The server connects to MongoDB before accepting requests. Configure these variables in the root `.env` file:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce-store
ACCESS_TOKEN_SECRET=replace-with-a-long-random-secret
REFRESH_TOKEN_SECRET=replace-with-a-different-long-random-secret
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Upstash settings are optional for a single local server. Production should use Upstash because process-local refresh tokens are not shared by multiple server instances. New accounts are customers. Promote a trusted account to `role: "admin"` directly in MongoDB before using admin endpoints.

Auth uses HTTP-only `accessToken` and `refreshToken` cookies. Send credentials on cross-origin browser requests (`credentials: "include"`). A bearer access token is also accepted.

## Routes

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` or `/api/auth/register` | Public | Create account (`name`, `email`, `password`) |
| POST | `/api/auth/login` | Public | Sign in (`email`, `password`) |
| POST | `/api/auth/refresh-token` | Refresh cookie | Rotate access and refresh tokens |
| POST | `/api/auth/logout` | Public | Revoke refresh token and clear cookies |
| GET | `/api/auth/me` | Customer | Current account |
| GET | `/api/products` | Public | Paginated list; supports `page`, `limit`, `category`, `search`, `featured=true`, `minPrice`, `maxPrice`, and `sort=newest\|price_asc\|price_desc\|name` |
| GET | `/api/products/:id` | Public | Product details |
| GET | `/api/cart` | Customer | Read populated cart |
| POST | `/api/cart/items` | Customer | Add `{ "productId": "...", "quantity": 1 }` |
| PATCH | `/api/cart/items/:productId` | Customer | Set `{ "quantity": 2 }` |
| DELETE | `/api/cart/items/:productId` | Customer | Remove item |
| DELETE | `/api/cart` | Customer | Empty cart |
| POST | `/api/orders` | Customer | Place order using `{ "shippingAddress": { "name", "line1", "city", "postalCode", "country" } }`; stock is checked and reserved |
| GET | `/api/orders` | Customer | Current account orders |
| GET | `/api/orders/:id` | Customer | Own order details |
| PATCH | `/api/orders/:id/cancel` | Customer | Cancel unpaid pending order and return stock |
| POST | `/api/admin/products` | Admin | Create product |
| PATCH | `/api/admin/products/:id` | Admin | Update product |
| DELETE | `/api/admin/products/:id` | Admin | Delete product |
| GET | `/api/admin/orders` | Admin | List orders |
| PATCH | `/api/admin/orders/:id` | Admin | Update `status` and/or `paymentStatus` |

Products accept `name`, `description`, `price`, `category`, and optionally `image`, `stock`, and `isFeatured`. All successful responses include `success: true`; errors include `success: false` and a message.
