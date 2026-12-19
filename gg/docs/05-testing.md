# Testing Strategy

## Unit
Test pure business logic:
- invoice totals
- tax
- discounts
- stock calculations
- subscription limits

## Integration
Test:
- API + database
- authentication
- authorization
- invoice creation
- order creation
- payment webhook handling

## End-to-end
Example:
Signup → create workspace → add customer → add product → create order → create invoice → mark paid → view report.

## Security tests
- Unauthorized access
- Cross-workspace access
- Invalid/expired sessions
- Rate limiting
- Input validation

Run tests automatically before deployment.
