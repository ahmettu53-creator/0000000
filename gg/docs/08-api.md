# API Contract

Base:
`/api/v1`

## Auth
POST /auth/signup
POST /auth/login
POST /auth/logout
POST /auth/forgot-password
POST /auth/reset-password

## Customers
GET /customers
POST /customers
GET /customers/:id
PATCH /customers/:id
DELETE /customers/:id

## Products
GET /products
POST /products
GET /products/:id
PATCH /products/:id
DELETE /products/:id

## Orders
GET /orders
POST /orders
GET /orders/:id
PATCH /orders/:id

## Invoices
GET /invoices
POST /invoices
GET /invoices/:id
POST /invoices/:id/pdf

## Billing
POST /billing/checkout
GET /billing/subscription
POST /billing/webhook

## Reports
GET /reports/revenue
GET /reports/orders
GET /reports/customers
