# Ellatech Inventory API

A robust NestJS-based inventory management system with PostgreSQL and TypeORM that manages users, products, and transaction history with full transaction safety.

> **Note**: This project was completed as a take-home exercise within the suggested 3-5 hour timeframe, demonstrating efficient problem-solving and prioritization of critical features like transaction safety and data validation.

## Tech Stack

- **NestJS** - Progressive Node.js framework
- **TypeORM** - ORM for TypeScript and JavaScript
- **PostgreSQL** - Relational database
- **Docker & Docker Compose** - Containerization
- **class-validator** - DTO validation
- **class-transformer** - Object transformation

## Features

- ✅ User management with email validation
- ✅ Product management with SKU uniqueness
- ✅ Inventory adjustment with transaction safety (pessimistic locking)
- ✅ Complete transaction history tracking
- ✅ DTO validation with detailed error messages
- ✅ Proper HTTP status codes
- ✅ Database migrations
- ✅ Docker containerization

## Prerequisites

- **Docker** and **Docker Compose** installed
- **Node.js** (v18+) and **npm** (optional, for local development)

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/samuel-mulu/ellatech.git
cd ellatech-inventory-api
```

### 2. Set Up Environment Variables

Create a `.env` file in the root directory (or use the provided `.env.example`):

```env
# Database Configuration
DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=inventory_user
DB_PASSWORD=inventory_pass
DB_DATABASE=inventory_db

# Application Configuration
PORT=3000
NODE_ENV=development
```

### 3. Start the Application with Docker

```bash
docker-compose up --build
```

This command will:

- Build the NestJS application image
- Start PostgreSQL database container
- Start the API container
- Run database migrations automatically
- Expose the API on `http://localhost:3000`

### 4. Verify the API is Running

Open your browser or use curl:

```bash
curl http://localhost:3000
```

You should see: `Hello World!`

## API Documentation

### Base URL

```
http://localhost:3000
```

---

### 1. Create User

**Endpoint:** `POST /users`

**Description:** Creates a new user in the system.

**Request Body:**

```json
{
  "name": "samuel Mulu",
  "email": "samuel@gmail.com"
}
```

**Validation Rules:**

- `name`: Required, string, minimum 2 characters
- `email`: Required, valid email format, unique

**Success Response (201 Created):**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "samuel Mulu ",
  "email": "samuel@gmail.com",
  "createdAt": "2025-11-12T10:30:00.000Z",
  "updatedAt": "2025-11-12T10:30:00.000Z"
}
```

**Error Responses:**

- **400 Bad Request** - Validation error (invalid email, missing fields)
- **409 Conflict** - Email already exists

**Example:**

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com"
  }'
```

---

### 2. Create Product

**Endpoint:** `POST /products`

**Description:** Adds a new product to the inventory.

**Request Body:**

```json
{
  "name": "Laptop",
  "sku": "LAP-001",
  "quantity": 50,
  "price": 999.99
}
```

**Validation Rules:**

- `name`: Required, string, minimum 2 characters
- `sku`: Required, string, minimum 2 characters, unique
- `quantity`: Required, number, minimum 0
- `price`: Required, positive number

**Success Response (201 Created):**

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "Laptop",
  "sku": "LAP-001",
  "quantity": 50,
  "price": 999.99,
  "createdAt": "2025-11-12T10:35:00.000Z",
  "updatedAt": "2025-11-12T10:35:00.000Z"
}
```

**Error Responses:**

- **400 Bad Request** - Validation error
- **409 Conflict** - SKU already exists

**Example:**

```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop",
    "sku": "LAP-001",
    "quantity": 50,
    "price": 999.99
  }'
```

---

### 3. Adjust Product Quantity

**Endpoint:** `PUT /products/adjust`

**Description:** Adjusts product quantity (increase or decrease) with full transaction safety.

**Request Body:**

```json
{
  "productId": "660e8400-e29b-41d4-a716-446655440001",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "adjustment": -5,
  "reason": "Sold 5 units"
}
```

**Validation Rules:**

- `productId`: Required, valid UUID
- `userId`: Required, valid UUID
- `adjustment`: Required, number (positive or negative)
- `reason`: Required, string

**Success Response (200 OK):**

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "Laptop",
  "sku": "LAP-001",
  "quantity": 45,
  "price": 999.99,
  "createdAt": "2025-11-12T10:35:00.000Z",
  "updatedAt": "2025-11-12T10:40:00.000Z"
}
```

**Error Responses:**

- **400 Bad Request** - Validation error
- **404 Not Found** - Product or user not found
- **422 Unprocessable Entity** - Insufficient stock (quantity would go negative)

**Example:**

```bash
curl -X PUT http://localhost:3000/products/adjust \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "660e8400-e29b-41d4-a716-446655440001",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "adjustment": -5,
    "reason": "Sold 5 units"
  }'
```

---

### 4. Get Product Status

**Endpoint:** `GET /status/:productId`

**Description:** Retrieves current status of a product.

**URL Parameters:**

- `productId`: UUID of the product

**Success Response (200 OK):**

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "name": "Laptop",
  "sku": "LAP-001",
  "quantity": 45,
  "price": 999.99,
  "createdAt": "2025-11-12T10:35:00.000Z",
  "updatedAt": "2025-11-12T10:40:00.000Z"
}
```

**Error Responses:**

- **404 Not Found** - Product not found

**Example:**

```bash
curl http://localhost:3000/products/status/660e8400-e29b-41d4-a716-446655440001
```

---

### 5. Get Transaction History

**Endpoint:** `GET /transactions`

**Description:** Retrieves all transaction history, sorted by timestamp (most recent first).

**Success Response (200 OK):**

```json
[
  {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "productId": "660e8400-e29b-41d4-a716-446655440001",
    "productName": "Laptop",
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "userName": "John Doe",
    "quantityBefore": 50,
    "quantityAfter": 45,
    "quantityChanged": -5,
    "reason": "Sold 5 units",
    "timestamp": "2025-11-12T10:40:00.000Z"
  }
]
```

**Example:**

```bash
curl http://localhost:3000/transactions
```

---

## Testing Steps

### 1. Create a User

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice Smith", "email": "alice@example.com"}'
```

Save the returned `id` for later use.

### 2. Create a Product

```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"name": "Mouse", "sku": "MSE-001", "quantity": 100, "price": 29.99}'
```

Save the returned product `id`.

### 3. Adjust Product Quantity

```bash
curl -X PUT http://localhost:3000/products/adjust \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "<product-id>",
    "userId": "<user-id>",
    "adjustment": -10,
    "reason": "Customer purchase"
  }'
```

### 4. Check Product Status

```bash
curl http://localhost:3000/products/status/<product-id>
```

### 5. View Transaction History

```bash
curl http://localhost:3000/transactions
```

## Database Migrations

### Run Migrations Manually

If you need to run migrations manually:

```bash
npm run build
npm run migration:run
```

### Generate New Migration

After modifying entities:

```bash
npm run migration:generate src/migrations/MigrationName
```

### Revert Last Migration

```bash
npm run migration:revert
```

## Development

### Local Development (Without Docker)

1. Install dependencies:

```bash
npm install
```

2. Start PostgreSQL locally and update `.env`:

```env
DB_HOST=localhost
```

3. Run migrations:

```bash
npm run build
npm run migration:run
```

4. Start the development server:

```bash
npm run start:dev
```

### Project Structure

```
src/
├── config/
│   └── typeorm.config.ts       # TypeORM DataSource configuration
├── dto/
│   ├── create-user.dto.ts      # User creation validation
│   ├── create-product.dto.ts   # Product creation validation
│   ├── adjust-product.dto.ts   # Product adjustment validation
│   └── *-response.dto.ts       # Response DTOs
├── entities/
│   ├── user.entity.ts          # User entity
│   ├── product.entity.ts       # Product entity
│   └── transaction.entity.ts   # Transaction entity
├── users/
│   ├── users.service.ts        # User business logic
│   ├── users.controller.ts     # User endpoints
│   └── users.module.ts         # User module
├── products/
│   ├── products.service.ts     # Product business logic
│   ├── products.controller.ts  # Product endpoints
│   └── products.module.ts      # Product module
├── transactions/
│   ├── transactions.service.ts # Transaction business logic
│   ├── transactions.controller.ts # Transaction endpoints
│   └── transactions.module.ts  # Transaction module
├── migrations/
│   └── *.ts                    # Database migrations
├── app.module.ts               # Root module
└── main.ts                     # Application entry point
```

## Assumptions and Trade-offs

### Assumptions

1. **Single Currency**: All prices are in a single currency (no multi-currency support).
2. **No Authentication**: For simplicity, no JWT/authentication is implemented (but userId is tracked for transactions).
3. **Simple User Model**: Users only have name and email (no password, roles, etc.).
4. **No Pagination**: Transaction history returns all records (would need pagination in production).
5. **No Soft Deletes**: Hard deletes with RESTRICT constraints (prevents deletion if transaction history exists).

### Trade-offs

1. **Pessimistic Locking vs Optimistic Locking**:
   - **Chosen**: Pessimistic locking (row-level locking)
   - **Why**: Guarantees consistency for inventory adjustments, preventing overselling
   - **Trade-off**: Slightly lower concurrency, but safer for financial/inventory operations

2. **Synchronize: false**:
   - **Chosen**: Manual migrations
   - **Why**: Production-ready approach, version-controlled schema changes
   - **Trade-off**: Requires migration management, but essential for real applications

3. **Decimal for Price**:
   - **Chosen**: `DECIMAL(10,2)` instead of `FLOAT`
   - **Why**: Avoids floating-point precision errors in financial calculations
   - **Trade-off**: None (best practice)

4. **Transaction History Storage**:
   - **Chosen**: Store before/after/changed quantities
   - **Why**: Complete audit trail, easy to understand what happened
   - **Trade-off**: Slightly more storage, but valuable for debugging and auditing

## Improvements with More Time

### Short-term Improvements (Next Sprint)

1. **Pagination**: Add pagination to `GET /transactions` endpoint
2. **Filtering**: Add query parameters to filter transactions by date, product, or user
3. **Authentication**: Implement JWT-based authentication
4. **Authorization**: Add role-based access control (RBAC)
5. **Unit Tests**: Add comprehensive unit tests for services
6. **Integration Tests**: Add e2e tests for all endpoints
7. **API Documentation**: Add Swagger/OpenAPI documentation
8. **Logging**: Implement structured logging (Winston or Pino)

### Medium-term Improvements

1. **Rate Limiting**: Prevent API abuse with rate limiting
2. **Soft Deletes**: Implement soft deletes for audit purposes
3. **Bulk Operations**: Support bulk product creation/updates
4. **Email Notifications**: Send alerts for low stock levels
5. **Search**: Implement full-text search for products
6. **Export**: Add CSV/Excel export for transaction history
7. **Webhooks**: Notify external systems of inventory changes

### Long-term Improvements

1. **Microservices**: Split into separate services (users, products, transactions)
2. **CQRS**: Separate read and write models for better scalability
3. **Socket.io**: To live update
4. **Internationalization**: Support multiple languages and currencies
5. **Analytics**: Add dashboards for inventory insights
6. **Mobile App**: Build companion mobile application

## Troubleshooting

### Port Already in Use

If port 3000 or 5432 is already in use:

```bash
# Change ports in docker-compose.yml
ports:
  - "3001:3000"  # API
  - "5433:5432"  # PostgreSQL
```

### Database Connection Failed

1. Ensure PostgreSQL container is healthy:

```bash
docker-compose ps
```

2. Check logs:

```bash
docker-compose logs postgres
docker-compose logs api
```

### Reset Database

To start fresh:

```bash
docker-compose down -v  # Removes volumes
docker-compose up --build
```
