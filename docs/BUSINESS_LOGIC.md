# Business Logic

## Money

All monetary values are stored and calculated as integer paisa. One BDT is 10000 paisa. JavaScript floating-point values are not used for financial calculations.

## Meals

Two integer meal units equal one full meal. Meal records may use 0, 1, or 2 units. Duplicate records are prevented for the same member, date, and meal type. The monthly meal pool is total bazar paisa divided by total meal units.

## Meal cost and rounding

Each member receives a deterministic allocation of bazar paisa proportional to their meal units. `allocateInteger` gives whole-paisa floors, then distributes remainders to the largest fractions in member-index order. The sum of member meal costs always equals total bazar paisa. If total units are zero, every meal cost is zero.

## Bazar credit

All bazar entries contribute to the meal pool. MEMBER-paid entries also credit the payer. CASHBOX-paid entries create no personal credit.

## Deposits

Deposits are member credits and are never counted as expenses.

## Other expenses

- EQUAL: eligible members receive deterministic equal shares.
- MEAL_BASED: shares use member meal units for the relevant month.
- CUSTOM: supplied shares must exactly equal the expense amount and only eligible members may receive shares.

Personal payment of an expense gives the payer a credit equal to the full expense amount. Expense shares determine costs independently and are never deducted from personal payment credits twice.

## Membership eligibility

A member is eligible on or after joiningDate and, if present, through leavingDate. Inactive members retain their historical records and may remain eligible historically based on these dates.

## Balance

Member cost = meal cost + allocated other expenses.

Member credit = deposits + personal bazar payments + personal expense payments.

Balance = cost - credit. Positive means owing money; negative means receivable; zero is settled.

## Monthly closing

Closing requires a valid `YYYY-MM` key and executes in a MongoDB transaction: validate month, gather eligible members and transactions, calculate allocations, write MemberSettlement snapshots, and set MessMonth to CLOSED. MongoDB transactions require replica-set deployment.
