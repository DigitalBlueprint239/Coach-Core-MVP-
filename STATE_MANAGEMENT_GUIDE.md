# Coach Core State Management & Persistence Guide

## Overview

This document describes the state hydration, validation, and migration system implemented to prevent app crashes from incompatible localStorage data.

## Problem Statement

Previously, users encountered `"Cannot read properties of undefined (reading 'length')"` errors when the app loaded outdated state structures from localStorage. This happened when:

1. State schema changed (e.g., `history` changed from Record to Array)
2. New required fields were added to the state
3. localStorage contained corrupted or incompatible data

The app would crash on boot before users could do anything.

## Solution Architecture

### 1. **Deep Validation** (`/src/hooks/usePlaybookPersistence.ts`)

Three-layer validation system:

#### Layer 1: Play Validation
```typescript
function isValidPlay(play: any): play is Play
```
- Validates all required Play fields (id, name, formationId, players, routes, yardLine, hashPosition)
- Type guards ensure type safety

#### Layer 2: Snapshot Validation
```typescript
function isValidPlaybookSnapshot(snapshot: any): snapshot is PlaybookSnapshot
```
- Validates PlaybookSnapshot structure
- Ensures `plays` is an array
- Validates `activePlayId` is string or null

#### Layer 3: State Validation
```typescript
function isValidSchema(state: any): state is PlaybookState
```
- Validates entire PlaybookState structure
- Checks version >= 9.0
- Ensures `history` and `future` are Arrays (not Records)
- Deep validates all snapshots in history/future arrays
- Deep validates all plays

### 2. **Migration System**

```typescript
function migrateState(state: any, defaultState: PlaybookState): PlaybookState | null
```

Migration handles:
- **Record → Array conversion**: Converts old per-play Record-based history to Array
- **Missing fields**: Initializes missing `history` and `future` as empty arrays
- **Invalid plays**: Filters out corrupted plays, falls back to defaults if all invalid
- **Version updates**: Updates version to current schema version (9.0)

### 3. **Hydration Flow**

```
localStorage → Parse JSON → Validate → Migrate (if needed) → Save migrated → Return state
                               ↓                                    ↓
                           Valid? Yes ────────────────────────→ Return state
                               ↓
                           Valid? No → Migrate → Validate migrated
                                          ↓            ↓
                                    Success? Yes → Save & Return
                                          ↓
                                    Success? No → Clear localStorage → Return defaults
```

### 4. **Runtime Guards** (`/src/contexts/PlaybookDataContext.tsx`)

Defensive programming in reducer actions:

```typescript
// UNDO action
if (!Array.isArray(state.history) || state.history.length === 0) return state;
const prev = state.history[state.history.length - 1];
if (!prev || !Array.isArray(prev.plays)) return state;
```

All history-modifying actions check:
- `history` is an array before accessing it
- `future` is an array before accessing it
- Snapshots have valid structure before using them

### 5. **Error Boundary** (`/src/components/ErrorBoundary.tsx`)

React Error Boundary catches catastrophic failures:
- Displays user-friendly error message
- Shows error details for debugging
- Provides "Reset & Reload" button to clear localStorage
- Provides "Try Again" button for transient errors

## State Schema (v9.0)

```typescript
interface PlaybookState {
  activePlayId: string | null;
  plays: Play[];
  history: PlaybookSnapshot[];  // Array of undo snapshots
  future: PlaybookSnapshot[];   // Array of redo snapshots
  version: number;              // Schema version (9.0)
}

interface PlaybookSnapshot {
  plays: Play[];
  activePlayId: string | null;
}

interface Play {
  id: string;
  name: string;
  formationId: string;
  players: Player[];
  routes: Route[];
  yardLine: number;
  hashPosition: 'left' | 'middle' | 'right';
  notes?: string;
  offensiveFamilies?: string[];
  coreConcepts?: string[];
  tags?: string[];
}
```

## Versioning Strategy

- **Current Version**: 9.0
- **Minimum Supported Version**: 9.0
- **Schema Version Constant**: `SCHEMA_VERSION` in `usePlaybookPersistence.ts`
- **Storage Key**: `"coachcore:playbook"`

### Future Version Migration

To add a new schema version:

1. Update `SCHEMA_VERSION` constant
2. Add migration logic in `migrateState()` function
3. Update validation in `isValidSchema()` if structure changes
4. Update type definitions in `/src/types/index.ts`

Example:
```typescript
// v10.0 migration example
if (state.version === 9.0) {
  // Migrate from 9.0 to 10.0
  migrated.newField = defaultValue;
  migrated.version = 10.0;
}
```

## Testing Scenarios

### Scenario 1: Fresh Install
- **localStorage**: Empty
- **Expected**: Load default state with one play
- **Result**: ✅ No errors, default play loaded

### Scenario 2: Valid Cached State
- **localStorage**: Valid v9.0 state
- **Expected**: Load cached state
- **Result**: ✅ State loaded successfully

### Scenario 3: Old Record-based History
- **localStorage**: State with `history: { "play-id": { undoStack: [], redoStack: [] } }`
- **Expected**: Migrate to array-based history
- **Result**: ✅ Converted to `history: []`, state preserved

### Scenario 4: Corrupted Data
- **localStorage**: Invalid JSON or missing required fields
- **Expected**: Clear localStorage, load defaults
- **Result**: ✅ Graceful fallback to defaults

### Scenario 5: Version Mismatch
- **localStorage**: State with version < 9.0
- **Expected**: Attempt migration, or reset if incompatible
- **Result**: ✅ Migration or reset

### Scenario 6: Runtime Error
- **Trigger**: Unexpected error during reducer execution
- **Expected**: ErrorBoundary catches error, shows reset UI
- **Result**: ✅ User can reset and continue

## Manual Testing

### Test 1: Simulate Old History Structure
```javascript
// In browser console
const oldState = {
  version: 9.0,
  activePlayId: "play-1",
  plays: [/* valid play */],
  history: { "play-1": { undoStack: [], redoStack: [] } },  // Old Record structure
  future: []
};
localStorage.setItem("coachcore:playbook", JSON.stringify(oldState));
// Reload page - should migrate to array-based history
```

### Test 2: Simulate Missing History Field
```javascript
const brokenState = {
  version: 9.0,
  activePlayId: "play-1",
  plays: [/* valid play */],
  // history missing!
  future: []
};
localStorage.setItem("coachcore:playbook", JSON.stringify(brokenState));
// Reload page - should initialize history as []
```

### Test 3: Simulate Corrupted Data
```javascript
localStorage.setItem("coachcore:playbook", "{invalid json");
// Reload page - should clear and load defaults
```

## Console Logging

The system provides detailed console logging for debugging:

```
[Persistence] No stored state found, using defaults
[Persistence] Successfully loaded and validated state from localStorage
[Persistence] Schema validation failed, attempting migration
[Persistence] Attempting state migration...
[Persistence] Converting old Record-based history to array
[Persistence] Migration successful
[Persistence] Migration failed, resetting to default state
[Persistence] Fatal error during hydration: <error>
[Persistence] Refusing to persist invalid state
[ErrorBoundary] Caught error: <error>
```

## Performance Considerations

- **Validation Cost**: O(n) for plays + O(m) for history snapshots - negligible on app boot
- **Migration Cost**: O(n) one-time cost, only runs when schema mismatch detected
- **Storage Cost**: JSON.stringify on every state change - using useEffect debouncing (React default)

## Future Enhancements

1. **Incremental Migration**: Store migration checkpoints for large states
2. **Backup System**: Auto-backup before migration
3. **Version-specific Migrations**: Separate migration functions per version jump
4. **State Compression**: LZ-string compression for large playbooks
5. **IndexedDB**: Move to IndexedDB for larger storage capacity
6. **Telemetry**: Track migration success rates

## Troubleshooting

### Issue: State not persisting
**Check**: Console logs for validation errors
**Fix**: Ensure state matches PlaybookState schema

### Issue: App keeps resetting
**Check**: localStorage for corrupted data
**Fix**: Clear localStorage manually: `localStorage.removeItem("coachcore:playbook")`

### Issue: Migration loop
**Check**: Migration logic producing invalid state
**Fix**: Review `migrateState()` function, ensure output passes validation

### Issue: Error boundary triggered on every load
**Check**: Error details in boundary UI
**Fix**: Likely a deeper app issue, check component render logic

## Related Files

- `/src/hooks/usePlaybookPersistence.ts` - Validation and migration logic
- `/src/contexts/PlaybookDataContext.tsx` - Reducer with runtime guards
- `/src/components/ErrorBoundary.tsx` - Error boundary component
- `/src/types/index.ts` - Type definitions
- `/src/App.tsx` - Error boundary integration

## Migration History

| Version | Changes | Migration Required |
|---------|---------|-------------------|
| 9.0 | Changed history from Record to Array | Yes - Record → Array |
| Future | TBD | TBD |
