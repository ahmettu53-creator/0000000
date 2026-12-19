# Backend Starter

Recommended structure:

backend/
  src/
    config/
    middleware/
    modules/
      auth/
      customers/
      products/
      inventory/
      orders/
      invoices/
      billing/
      notifications/
      reports/
    jobs/
    utils/
    app.ts
    server.ts

Each module should contain:
- route/controller
- service
- validation schema
- repository/data access where appropriate
- tests

Use workspace authorization on every business resource.
