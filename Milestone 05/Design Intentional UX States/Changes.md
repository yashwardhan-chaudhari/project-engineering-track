# Changes

## What was broken
The Orders Dashboard component fetched data but rendered only a placeholder JSON dump. It had no meaningful handling for:
- loading state
- success state with a clean orders table
- empty state
- error state

Users could see a blank or confusing page with no guidance.

## What I changed
- Implemented separate UI states for `Loading`, `Success`, `Empty`, and `Error`.
- Added a skeleton table on load that mirrors the final table layout and avoids a blank screen.
- Replaced the raw JSON placeholder with a scannable order table showing:
  - Order ID
  - Customer
  - Product
  - Amount
  - Status
  - Priority
  - Date
- Added summary metrics and a status breakdown so users understand workload at a glance.
- Added a minimal status filter to support meaningful empty-state scenarios and a clear filter action.
- Implemented helpful empty messaging for filtered results and when no orders exist.
- Implemented error messaging that derives user-facing context from the API error and provides a retry action.

## Why this improves the experience
- Loading is now explicit and reassuring instead of silent.
- Success shows a real table with important order fields and a visible priority flag.
- Empty states now explain the reason and give users a next action instead of leaving them confused.
- Error states no longer say "Something went wrong." They tell users what happened and how to recover.

## Validation
- Built successfully with `npm install` and `npm run build`.
