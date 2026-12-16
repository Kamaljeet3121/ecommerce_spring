# E-Commerce Backend Project (Phase 1: Core Shop)

**Approach:** This backend is built with a layered Spring Boot 3 architecture (`controller`, `service`, `repository`, `entity`, `dto`, `exception`, `security`, `config`) using stateless JWT authentication, BCrypt password hashing, and DTO-only API responses. JPA entity relationships use `FetchType.LAZY`, `BigDecimal` for all monetary values, `priceAtPurchase` snapshots on order items, and soft deletes (`active = false`) for products to preserve historical order integrity.

---

## Technologies & Dependencies

- **Java 17** & **Spring Boot 3.4.5**
- **Spring Web** (RESTful APIs)
- **Spring Data JPA** & **Hibernate**
- **Spring Security** & **JJWT (0.12.6)** (Stateless JWT Auth + Role-Based Access Control)
- **Spring Validation** (Bean Validation)
- **H2 Database** (default development/test database) & **PostgreSQL** (`postgres` profile)
- **Springdoc OpenAPI / Swagger UI** (`2.8.6`)
- **Lombok**, **JUnit 5**, **Mockito**

---

## Running the Application

### 1. Run with H2 (Default)
```bash
./mvnw spring-boot:run
```
- API base URL: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- H2 Console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:ecommerce`, User: `sa`, Password: empty)

### 2. Run with PostgreSQL
Update credentials in `src/main/resources/application-postgres.properties` (or pass `DB_USERNAME` / `DB_PASSWORD` env vars), then run:
```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=postgres
```

### 3. Run Unit Tests
```bash
./mvnw test
```

### Seeded Admin Account
On startup, `DataInitializer` seeds a default admin user if not already present:
- **Email:** `admin@ecommerce.com`
- **Password:** `Admin@123`

---

## Database Schema & Relationships

| Entity | Key Fields | Relationships |
|---|---|---|
| `User` (`users`) | `id`, `name`, `email` (unique), `password`, `phone`, `role` (`CUSTOMER`, `SELLER`, `ADMIN`), `enabled`, `createdAt` | 1:N with `Address`, 1:1 with `Cart`, 1:N with `Order` |
| `Address` (`addresses`) | `id`, `street`, `city`, `state`, `pincode`, `country`, `isDefault` | N:1 with `User` (`user_id`) |
| `Category` (`categories`) | `id`, `name`, `description` | Self-referencing N:1 `parent` (`parent_id`), 1:N with `Product` |
| `Product` (`products`) | `id`, `name`, `description`, `price` (`BigDecimal`), `brand`, `active` | N:1 with `Category` (`category_id`), 1:N with `ProductImage` (`CascadeType.ALL`, `orphanRemoval = true`) |
| `ProductImage` (`product_images`) | `id`, `imageUrl`, `isPrimary` | N:1 with `Product` (`product_id`) |
| `Cart` (`carts`) | `id`, `updatedAt` | 1:1 with `User` (`user_id`, unique), 1:N with `CartItem` (`CascadeType.ALL`, `orphanRemoval = true`) |
| `CartItem` (`cart_items`) | `id`, `quantity` | N:1 with `Cart` (`cart_id`), unidirectional N:1 with `Product` (`product_id`), unique constraint on `(cart_id, product_id)` |
| `Order` (`orders`) | `id`, `totalAmount` (`BigDecimal`), `status` (`PENDING`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`), `orderDate` | N:1 with `User` (`user_id`), unidirectional N:1 with `Address` (`address_id`), 1:N with `OrderItem` (`CascadeType.ALL`, `orphanRemoval = true`) |
| `OrderItem` (`order_items`) | `id`, `quantity`, `priceAtPurchase` (`BigDecimal`) | N:1 with `Order` (`order_id`), unidirectional N:1 with `Product` (`product_id`) |

---

## API Endpoints

### Auth (Public)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new `CUSTOMER` user |
| `POST` | `/api/auth/login` | Authenticate and receive JWT token |

### Addresses (Authenticated User)
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/addresses` | Add an address for the current user |
| `GET` | `/api/addresses` | List current user's addresses |
| `PUT` | `/api/addresses/{id}` | Update own address |
| `DELETE` | `/api/addresses/{id}` | Delete own address |
| `PATCH` | `/api/addresses/{id}/default` | Mark own address as default |

### Categories
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/categories` | Admin | Create a category |
| `GET` | `/api/categories` | Public | List all categories |
| `GET` | `/api/categories/{id}/products` | Public | List active products in a category |
| `PUT` | `/api/categories/{id}` | Admin | Update a category |
| `DELETE` | `/api/categories/{id}` | Admin | Delete a category (409 Conflict if it has products/subcategories) |

### Products
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/products` | Admin | Create a product |
| `GET` | `/api/products` | Public | List active products (`?category=&keyword=&minPrice=&maxPrice=&page=0&size=10&sort=id,asc`) |
| `GET` | `/api/products/{id}` | Public | Get product details by ID |
| `PUT` | `/api/products/{id}` | Admin | Update a product |
| `DELETE` | `/api/products/{id}` | Admin | Soft delete a product (`active = false`) |
| `POST` | `/api/products/{id}/images` | Admin | Add a product image |
| `DELETE` | `/api/products/{id}/images/{imageId}` | Admin | Remove a product image |

### Shopping Cart (Authenticated User)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/cart` | View cart with item subtotals and total |
| `POST` | `/api/cart/items` | Add product to cart (increments quantity if already present) |
| `PUT` | `/api/cart/items/{itemId}` | Update cart item quantity |
| `DELETE` | `/api/cart/items/{itemId}` | Remove item from cart |
| `DELETE` | `/api/cart` | Clear cart |

### Orders
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Customer | Place order from current cart |
| `GET` | `/api/orders` | Customer | List current user's orders |
| `GET` | `/api/orders/{id}` | Customer | Get own order by ID |
| `PUT` | `/api/orders/{id}/cancel` | Customer | Cancel a `PENDING` order |
| `GET` | `/api/admin/orders` | Admin | List all orders |
| `PUT` | `/api/admin/orders/{id}/status` | Admin | Update order status |

---

## Sample API Requests

### 1. Register
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "Secret@123",
    "phone": "9876543210"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Secret@123"
  }'
```

### 3. Create Product (Admin)
```bash
curl -X POST http://localhost:8080/api/products \
  -H "Authorization: Bearer <ADMIN_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Wireless Mouse",
    "description": "2.4 GHz wireless optical mouse",
    "price": 799.00,
    "brand": "Logitech",
    "categoryId": 1
  }'
```

### 4. Filter Products by Category & Price Range
```bash
curl "http://localhost:8080/api/products?category=1&minPrice=500&maxPrice=1000&page=0&size=10"
```

### 5. Add to Cart
```bash
curl -X POST http://localhost:8080/api/cart/items \
  -H "Authorization: Bearer <CUSTOMER_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "productId": 1,
    "quantity": 2
  }'
```

### 6. Place Order
```bash
curl -X POST http://localhost:8080/api/orders \
  -H "Authorization: Bearer <CUSTOMER_JWT>" \
  -H "Content-Type: application/json" \
  -d '{
    "addressId": 1
  }'
```

---

## Assumptions

- H2 in-memory database is configured as the default for immediate local development and testing; PostgreSQL is available via the `postgres` Spring profile.
- Customers register with `Role.CUSTOMER`; the initial `ADMIN` user is seeded by `DataInitializer`.
- Inventory/stock checks are deferred to Phase 2 as outlined in the Phase 1 roadmap.
