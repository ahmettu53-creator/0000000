# Deployment

Environments:

Development
→ Staging
→ Production

## Production components
- Frontend hosting
- API service
- PostgreSQL
- Redis/worker
- Object storage
- Email provider
- Payment provider
- Monitoring/error tracking

## CI/CD
Git push
→ lint
→ typecheck
→ unit tests
→ integration tests
→ build
→ deploy staging
→ smoke tests
→ production approval/deploy

Never put production secrets in Git.
