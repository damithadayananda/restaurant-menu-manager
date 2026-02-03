# Restaurant Menu Management System

A REST ful API for managing restaurant menus, orders, and user roles built with Go, Gin, and MongoDB.

## Features

- Role-based authentication (admin, restaurant-owner, chef, system-admin)
- Menu management (categories and items)
- Order management
- Public menu access via QR code
- RESTful API design

## Prerequisites

- Go 1.21 or later
- MongoDB 4.4 or later
- Make (optional, for using Makefile commands)

## Installation

1. Clone the repository:
```bash
git clone https://github.com/damitha/go-restaurant-menu.git
cd go-restaurant-menu
```

2. Install dependencies:
```bash
go mod download
```

3. Start MongoDB:
```bash
mongod --dbpath /path/to/data/directory
```

4. Run the application:
```bash
go run cmd/api/main.go
```

The server will start on `http://localhost:8080`.

## API Documentation

### Authentication

#### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
    "username": "string",
    "password": "string",
    "role": "admin|restaurant-owner|chef|system-admin"
}
```

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
    "username": "string",
    "password": "string"
}
```

### Categories (Admin/Restaurant Owner Only)

#### Create Category
```http
POST /api/v1/categories
Authorization: Bearer <token>
Content-Type: application/json

{
    "title": "string",
    "imageURL": "string"
}
```

#### Update Category
```http
PUT /api/v1/categories/:id
Authorization: Bearer <token>
Content-Type: application/json

{
    "title": "string",
    "imageURL": "string",
    "enabled": boolean
}
```

#### Delete Category
```http
DELETE /api/v1/categories/:id
Authorization: Bearer <token>
```

#### Get Category
```http
GET /api/v1/categories/:id
Authorization: Bearer <token>
```

#### Get All Categories
```http
GET /api/v1/categories
Authorization: Bearer <token>
```

### Items (Admin/Restaurant Owner Only)

#### Create Item
```http
POST /api/v1/items
Authorization: Bearer <token>
Content-Type: application/json

{
    "categoryId": "string",
    "title": "string",
    "imageURL": "string",
    "price": number
}
```

#### Update Item
```http
PUT /api/v1/items/:id
Authorization: Bearer <token>
Content-Type: application/json

{
    "title": "string",
    "imageURL": "string",
    "price": number,
    "enabled": boolean
}
```

#### Delete Item
```http
DELETE /api/v1/items/:id
Authorization: Bearer <token>
```

#### Get Item
```http
GET /api/v1/items/:id
Authorization: Bearer <token>
```

#### Get All Items
```http
GET /api/v1/items
Authorization: Bearer <token>
```

### Public Menu Access

#### Get Enabled Categories
```http
GET /api/v1/categories/enabled
```

#### Get Enabled Items by Category
```http
GET /api/v1/categories/:categoryId/items/enabled
```

### Orders

#### Create Order (Public)
```http
POST /api/v1/orders
Content-Type: application/json

{
    "items": [
        {
            "itemId": "string"
        }
    ],
    "roomNumber": "string"
}
```

#### Get Active Orders (Admin/Restaurant Owner/Chef)
```http
GET /api/v1/orders/active
Authorization: Bearer <token>
```

#### Get Orders by Status (Admin/Restaurant Owner/Chef)
```http
GET /api/v1/orders/status/:status
Authorization: Bearer <token>
```

#### Update Order Status (Admin/Restaurant Owner/Chef)
```http
PUT /api/v1/orders/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
    "status": "new|processing|served|cancelled"
}
```

## Role-Based Access Control

- **Admin**: Full access to all features
- **Restaurant Owner**: Access to menu configuration and orders
- **Chef**: Access to order management only
- **System Admin**: Reserved for future use

## Error Responses

All error responses follow this format:
```json
{
    "error": "Error message description"
}
```

## Security

- Passwords are hashed using bcrypt
- JWT tokens are used for authentication
- Role-based middleware for access control
- Input validation for all requests

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details. 
