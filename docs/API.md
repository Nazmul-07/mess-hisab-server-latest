# API Reference

Base URL: `/api/v1`

All successful responses:

```json
{"success":true,"message":"Operation successful","data":{}}
```

All errors:

```json
{"success":false,"message":"Something went wrong","errors":[]}
```

Money fields are integer paisa. ObjectIds are 24-character hexadecimal strings.

## Mess

### GET /mess
Retrieve the mess. Response: mess object.

### POST /mess/setup
Create the one mess record.

```json
{"name":"Green House Mess","address":"Dhaka","currency":"BDT","timezone":"Asia/Dhaka","contact":"01700000000"}
```

### PATCH /mess
Update the mess. Body is a partial setup object.

## Members

### POST /members
Create a member. The first member becomes MANAGER if role is omitted.

```json
{"name":"Rafi","phone":"01700000000","email":"rafi@example.com","role":"MEMBER","status":"ACTIVE","joiningDate":"2026-11-01","notes":"Optional"}
```

### GET /members
Query: `status=ACTIVE|INACTIVE`, `search`, `page`, `limit`.

### GET /members/:id
Retrieve a member.

### PATCH /members/:id
Partial member update.

### PATCH /members/:id/status

```json
{"status":"INACTIVE","leavingDate":"2026-11-30"}
```

### DELETE /members/:id
Soft-deactivates a member. Historical records remain.

## Bazar

Create body:

```json
{"title":"Vegetables","description":"Monthly market","amountPaisa":25000,"purchaseDate":"2026-11-02","category":"GROCERIES","paymentSource":"MEMBER","paidByMemberId":"507f1f77bcf86cd799439011","paymentMethod":"CASH","receiptUrl":"https://example.com/receipt.jpg"}
```

- `POST /bazar`
- `GET /bazar`: query `month=YYYY-MM`, `startDate`, `endDate`, `page`, `limit`
- `GET /bazar/:id`
- `PATCH /bazar/:id`
- `DELETE /bazar/:id`

CASHBOX records must omit `paidByMemberId`. MEMBER records require it.

## Meals

Create body:

```json
{"memberId":"507f1f77bcf86cd799439011","date":"2026-11-02","mealType":"DINNER","quantityUnits":2,"note":""}
```

- `POST /meals`
- `POST /meals/bulk`: `{"meals":[...]}`
- `GET /meals`: query `memberId`, `date`, `month=YYYY-MM`, `page`, `limit`
- `GET /meals/:id`
- `PATCH /meals/:id`
- `DELETE /meals/:id`

quantityUnits accepts 0, 1, or 2. The unique constraint rejects duplicate member/date/mealType records.

## Deposits

Body:

```json
{"memberId":"507f1f77bcf86cd799439011","amountPaisa":500000,"depositDate":"2026-11-05","paymentMethod":"BANK","note":"November deposit"}
```

- `POST /deposits`
- `GET /deposits`: query `memberId`, `month`, `page`, `limit`
- `GET /deposits/:id`
- `PATCH /deposits/:id`
- `DELETE /deposits/:id`

## Expenses

Body:

```json
{"title":"Rent","description":"November rent","category":"RENT","amountPaisa":300000,"expenseDate":"2026-11-01","allocationMethod":"EQUAL","paymentSource":"CASHBOX","paymentMethod":"CASH"}
```

CUSTOM:

```json
{"title":"Water","category":"WATER","amountPaisa":10000,"expenseDate":"2026-11-10","allocationMethod":"CUSTOM","paymentSource":"MEMBER","paidByMemberId":"507f1f77bcf86cd799439011","paymentMethod":"CASH","customShares":[{"memberId":"507f1f77bcf86cd799439011","amountPaisa":6000},{"memberId":"507f1f77bcf86cd799439012","amountPaisa":4000}]}
```

- `POST /expenses`
- `GET /expenses`: query `month`, `page`, `limit`
- `GET /expenses/:id`
- `PATCH /expenses/:id`
- `DELETE /expenses/:id`

CUSTOM shares must sum exactly to amountPaisa.

## Settlements

- `GET /settlements`
- `GET /settlements/:monthKey`
- `POST /settlements/close`

```json
{"monthKey":"2026-11"}
```

- `GET /settlements/:monthKey/members/:memberId`

Closed months reject direct edits of financial transactions.

## Dashboard

- `GET /dashboard/manager`
- `GET /dashboard/member/:memberId`

Manager output contains active-member count, monthly bazar, meal count/rate, deposits, expense total, settlement balances, and recent transactions.

## Reports

- `GET /reports/monthly?monthKey=2026-11`
- `GET /reports/member/:memberId?monthKey=2026-11`
- `GET /reports/bazar?monthKey=2026-11`
- `GET /reports/expenses?monthKey=2026-11`
- `GET /reports/balances?monthKey=2026-11`

## Settings

- `GET /settings`
- `PATCH /settings`

```json
{"messDetails":{"name":"Green House Mess"},"managerMemberId":"507f1f77bcf86cd799439011","defaultCurrency":"BDT","timezone":"Asia/Dhaka","mealTrackingConfig":{"unitsPerFullMeal":2}}
```

## Pagination

Paginated responses use:

```json
{"items":[],"pagination":{"page":1,"limit":20,"total":0,"totalPages":0}}
```
