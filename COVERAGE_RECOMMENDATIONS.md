# Coverage Report & Test Recommendations

**Generated**: $(date)  
**Coverage**: 53.84% lines | 29.8% branches | 50.72% functions  
**Tests Passing**: 112 backend ✅ | 60 frontend ✅ | 172 total ✅

## Critical Gaps (< 20% coverage)

### Frontend - Add Stock Wizard Modal
The primary user workflow for adding medicine stock is nearly untested.

**High Priority Files:**
- `stock-details.step.tsx` - 2.27% 
- `create-medicine.step.tsx` - 4.16%
- `create-variant.step.tsx` - 7.69%
- `select-medicine.step.tsx` - 11.11%
- `select-variant.step.tsx` - 6.25%

**Recommendation:** Add 33-60 tests to reach 70%+ coverage
- Core wizard step logic
- Form validation and submission
- Loading and error states
- Multi-step navigation

### Frontend - Store/API Layer (27-33% coverage)
Data fetching endpoints need more coverage.

**Files:**
- `medicine-stock.api.ts` - 27.27%
- `medicine-variant.api.ts` - 33.33%
- `medicine.api.ts` - 33.33%

**Recommendation:** Add 8-12 tests
- Endpoint definitions
- Hook exports and configuration
- RTK Query integration

### Frontend - Update Stock Modal (3.57% coverage)
Secondary but important workflow for editing existing stock.

**File:**
- `src/views/update-stock/index.tsx` - 3.57%

**Recommendation:** Add 5-8 tests for 60%+ coverage

## Important Areas (50-75% coverage)

### Frontend - Main Table & Actions (32-79% coverage)
- `views/main/index.tsx` - 65.21%
- `views/main/actions.tsx` - 32.55%
- `views/main/table-columns.tsx` - 79.16%

**Recommendation:** Add 5-8 tests for action handlers (delete, edit)

### Frontend - Components (22-50% coverage)
- `tags-select.tsx` - 22.22% (Add 3-5 tests)
- `stock-amount.tsx` - 50% (Add 1-2 tests)

### Backend - Database Schemas (25-50% coverage)
- `variant.ts` - 40%
- `stock.ts` - 50%

**Recommendation:** Add 2-4 schema structure tests

## Implementation Priority

**Phase 1: Critical (High ROI)**
1. Wizard modal steps (33-60 tests)
2. API endpoints (8-12 tests)

**Phase 2: Important**
3. Update stock modal (5-8 tests)
4. Main table actions (5-8 tests)

**Phase 3: Polish**
5. Components (5-7 tests)
6. Backend schemas (2-3 tests)

## Coverage Growth Path

```
Current State:   53.84% lines
Phase 1 Target:  65-70% lines
Phase 2 Target:  75-78% lines
Phase 3 Target:  80%+ lines
```

See detailed analysis in session workspace for full recommendations.
