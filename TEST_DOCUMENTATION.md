# DTRW Apteczka - Test Suite Documentation

## Overview

This document describes the comprehensive test suite for the DTRW Apteczka medicine stock management application. The test suite covers three layers: backend (NestJS), frontend (React), and end-to-end (Playwright).

## Test Results Summary

✅ **Backend Tests**: 75/75 passing  
✅ **Frontend Tests**: 50/50 passing  
✅ **Playwright E2E Tests**: 22 tests (ready to run)

## Test Structure

### Backend Tests (`packages/backend/`)

#### Service Layer Tests
Located in `src/{module}/{module}.service.test.ts`

- **Medicine Service** - CRUD operations for medicines
  - List all medicines
  - Get medicine by ID
  - Create new medicine
  - Update medicine properties
  - Delete medicine
  - Error scenarios (validation, not found)

- **Medicine Form Service** - Seeded form types
  - Retrieve pre-seeded forms
  - Form structure validation
  - Form relations

- **Medicine Variant Service** - Medicine variants
  - Full CRUD operations
  - Variant relationships (medicine + form)
  - Strength handling (integer values)
  - Expiration rule configuration
  - Description field management

- **Medicine Stock Service** - Stock tracking
  - Create and manage stock items
  - Track amounts (full/current)
  - Expiration date management
  - Tag management (string arrays)
  - Inventory check tracking
  - Complex nested queries

#### Controller Layer Tests
Located in `src/{module}/{module}.controller.test.ts`

- HTTP endpoint validation
- Request/response format verification
- Error handling (validation errors, 404s)
- Status codes verification
- Complex payload handling

### Frontend Tests (`packages/frontend/`)

#### Store Configuration
`src/store/store.test.ts`
- Redux store setup
- Middleware configuration
- Reducer paths

#### API Layer Tests
Located in `src/store/{module}.api.test.ts`

- **Medicine API** - GET medicines, POST medicine
- **Medicine Form API** - GET forms
- **Medicine Variant API** - GET variants, POST variant
- **Medicine Stock API** - GET stocks, POST stock

Each API test verifies:
- Reducer path configuration
- Endpoint availability
- Hook exports
- Interface types
- Middleware setup

#### Component Tests
Located in `src/views/`

- **MainTableView** (`views/main.test.tsx`)
  - Table rendering
  - Column headers
  - Data population
  - Loading states
  - Empty data handling
  - Multiple items display

- **AddStockModal** (`views/modals/add-stock/add-stock.test.tsx`)
  - Button rendering
  - Modal opening
  - Step navigation
  - Modal closure
  - Wizard flow

### Playwright E2E Tests (`tests/`)

#### medicine-stock.spec.ts
UI workflow validation:
1. Main table rendering with headers
2. Add stock button visibility
3. Modal opening and closing
4. Step progression
5. Table responsiveness
6. Network communication
7. Empty state handling

#### workflows.spec.ts
Application functionality:
1. Interface loading
2. UI accessibility
3. State preservation
4. API communication
5. Styling consistency
6. Keyboard navigation
7. Error handling
8. Responsive design
9. Multiple interactions

## Running Tests

### Backend
```bash
cd packages/backend
pnpm test                 # Run all tests
pnpm test --ui           # Run with UI
pnpm test --coverage     # Generate coverage report
```

### Frontend
```bash
cd packages/frontend
pnpm test                 # Run all tests
pnpm test --ui           # Run with UI
pnpm test --coverage     # Generate coverage report
```

### Playwright E2E
```bash
# Requires both backend and frontend running
pnpm playwright test
pnpm playwright test --ui
pnpm playwright show-report
```

## Test Configuration

### Backend Configuration
**File**: `packages/backend/vitest.config.ts`

```typescript
{
  environment: 'node',
  threads: false,        // Sequential execution (SQLite requirement)
  maxWorkers: 1,
  setupFiles: ['tests/setup.ts']
}
```

**Key Setting**: SQLite requires sequential test execution to prevent database locking.

### Frontend Configuration
**File**: `packages/frontend/vite.config.ts` (test section)

```typescript
{
  environment: 'jsdom',
  globals: true,
  setupFiles: './setup-tests.ts'
}
```

**Setup File**: `packages/frontend/setup-tests.ts`
- Loads @testing-library/jest-dom
- Provides window.matchMedia mock for Ant Design

### Playwright Configuration
**File**: `playwright.config.ts`

- Base URL: `http://localhost:3000`
- Test directory: `tests/`
- Web server startup: Automatic (runs `pnpm dev`)
- Browsers: Chromium, Firefox

## Test Patterns and Best Practices

### Backend Patterns

#### Database Fixtures
```typescript
import { setupApp } from '../tests/setup-app';

let app;
beforeAll(async () => {
  ({ app } = await setupApp());
});

afterAll(async () => {
  await app.close();
});
```

The `setupApp()` factory automatically runs migrations.

#### Mocking Dependencies
```typescript
vi.mock('../module.service');
vi.mocked(moduleService.method).mockReturnValue(value);
```

### Frontend Patterns

#### RTK Query Mocking
```typescript
vi.mock('../store/medicine.api');
vi.mocked(medicineApi.useGetMedicinesQuery).mockReturnValue({
  data: mockData,
  isFetching: false
});
```

#### Component Testing
```typescript
render(<MainTableView />);
expect(screen.getByRole('table')).toBeInTheDocument();
```

### Playwright Patterns

#### Element Selection
```typescript
// By visible text
await expect(page.locator('text=Nazwa')).toBeVisible();

// By role
const floatButton = page.locator('button[type="button"]')
  .filter({ has: page.locator('[aria-label="plus"]') })
  .first();
```

#### Network Waiting
```typescript
await page.waitForLoadState('networkidle');
```

## Schema Considerations

Important database schema details discovered during testing:

1. **medicine-variant.strength** - Stored as INTEGER
   - Use numeric values: `500`, not `"500mg"`

2. **medicine-form.unit** - Column name: `unit_type`
   - API property: `unit`

3. **medicine-stock.tags** - JSON array of strings
   - Format: `["tag1", "tag2"]`

4. **medicine-stock.expirationDefault** - ISO string format
   - Format: `"2027-01-01"`

5. **isOTC** - Boolean value
   - API returns: `true` or `false`

## Common Test Issues and Solutions

### SQLite Locking Errors
**Problem**: Database is locked error in backend tests  
**Solution**: Ensure `threads: false` and `maxWorkers: 1` in vitest config

### Ant Design Component Errors
**Problem**: window.matchMedia is not a function  
**Solution**: Mock matchMedia in setup-tests.ts (already implemented)

### Multiple Elements Found
**Problem**: Testing library can't find unique element  
**Solution**: Use `getAllByText()` or more specific selectors

### Modal Not Appearing in Tests
**Problem**: Ant Design modals don't render in jsdom  
**Solution**: Mock modals in component tests or use more specific queries

## Maintenance Guidelines

### Adding New Tests

1. **Service Tests**: Add to `{module}.service.test.ts`
   - Test all CRUD operations
   - Include error scenarios
   - Use setupApp() for database

2. **Controller Tests**: Add to `{module}.controller.test.ts`
   - Test HTTP status codes
   - Validate request/response format
   - Test validation errors

3. **Component Tests**: Add to `{module}.test.tsx`
   - Mock all API calls
   - Test rendering and interactions
   - Test loading/error states

4. **E2E Tests**: Add to `tests/{feature}.spec.ts`
   - Test complete workflows
   - Verify network communication
   - Test responsive behavior

### Updating Tests for Schema Changes

When database schema changes:
1. Update test fixtures in service test files
2. Update interface types in component/API tests
3. Update mock data to match new schema
4. Run all tests to verify compatibility

## Coverage Report

| Layer | Files | Tests | Coverage |
|-------|-------|-------|----------|
| Backend Services | 4 | 40+ | CRUD + errors |
| Backend Controllers | 5 | 35+ | HTTP + validation |
| Frontend Store | 1 | 8 | Configuration |
| Frontend APIs | 4 | 20+ | Endpoints + types |
| Frontend Components | 2 | 15+ | Render + interaction |
| **Total** | **16** | **125+** | **Comprehensive** |

## CI/CD Integration

The test suite is designed to run in CI/CD pipelines:

```bash
# Backend tests (fast, deterministic)
cd packages/backend && pnpm test

# Frontend tests (fast, deterministic)
cd packages/frontend && pnpm test

# Playwright tests (requires running services)
# Note: Usually run separately or on deployment environment
pnpm playwright test --reporter=html
```

## Troubleshooting

### Tests Fail on First Run
- Ensure database migrations run successfully
- Check that all dependencies are installed
- Verify environment variables are set

### Playwright Tests Can't Connect
- Verify backend is running on http://localhost:4000
- Verify frontend is running on http://localhost:3000
- Check network connectivity

### Flaky Tests
- Increase timeout for network-dependent tests
- Use `waitForLoadState('networkidle')`
- Avoid timing-dependent assertions

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev/)
- [Redux Testing Patterns](https://redux.js.org/usage/writing-tests)
- [NestJS Testing](https://docs.nestjs.com/fundamentals/testing)
