# System Architecture

Browser/PWA
    ↓
Frontend
    ↓
REST API
    ↓
Authentication + Authorization
    ↓
Service layer
    ├── Customers
    ├── Products
    ├── Inventory
    ├── Orders
    ├── Invoices
    ├── Billing
    ├── Notifications
    └── Reports
    ↓
PostgreSQL

Background jobs:
API → Redis queue → worker → email/notifications/automation

Files:
Invoice generation → object storage

External systems:
Payment provider / email provider / optional messaging provider
