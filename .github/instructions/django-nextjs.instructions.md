---
applyTo: '**'
---
# AI Agent Instructions for TimeView Project

## Frontend (Next.js) Best Practices

### Directory Structure
- `/app` - Next.js pages and routing
- `/components` - Shared components used across multiple pages
- `/components/page_name/` - Page-specific components (only used in that page)
- `/services` - API calls and data fetching logic
- `/hooks` - Custom React hooks
- `/types` - TypeScript interfaces matching backend models
- `/lib` - Utility functions and helpers

### Best Practices
- Keep types in sync with Django models
- Use Server Components by default, Client Components when needed
- Handle loading and error states
- Use environment variables for API URLs

## Backend (Django) Best Practices

### Directory Structure
- `/models` - Database models
- `/views` - API endpoints
- `/serializers` - DRF serializers
- `/urls` - URL routing

### Best Practices
- RESTful API design
- Use proper HTTP status codes
- Use Django REST Framework for APIs
- Configure CORS for Next.js frontend

## General Conventions

### Naming Conventions
- **Frontend:** camelCase
- **Backend:** snake_case

### API Structure
- Base path: `/api/`

### Error Handling
- Use consistent error response format across all endpoints