# Database

The database uses MongoDB through Prisma ORM.

## Models

- `Mess`: the only mess record.
- `Member`: participant and optional designated manager.
- `BazarEntry`: meal-related bazar purchases.
- `MealRecord`: integer meal units per member/date/type.
- `Deposit`: member credits.
- `Expense`: shared non-meal expense.
- `ExpenseShare`: finalized expense allocation snapshot.
- `MessMonth`: monthly accounting status and totals.
- `MemberSettlement`: immutable monthly member snapshot.
- `AuditLog`: important operation history.
- `AppSettings`: mess-wide settings and manager selection.

## Important indexes

Member phone is unique. Meal records are unique by memberId, date, and mealType. Mess month keys are unique. Settlements are unique by month and member. Secondary indexes cover member status/search, dates, payer IDs, and audit logs.

## Referential integrity

Prisma MongoDB relations do not guarantee referential integrity. Services validate member and expense references before writes.

## Money

Money is stored as signed? No: all money fields are non-negative integers in paisa and business services enforce valid ranges. Settlements may contain negative balances, so `balancePaisa` is intentionally allowed to be signed.

## Transactions

Monthly closing is wrapped in `prisma.$transaction`. For production, MongoDB must run as a replica set. Standalone MongoDB instances do not support interactive transactions.
