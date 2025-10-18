# Payment Service


## Installation
```shell
 docker-compose up -d db
```

```shell
 cp .env.example .env
```

```bash
 npm install
```

## Database migration
```bash
 npx prisma migrate dev --name init
```
### Schema tables
![img.png](img.png)

- **Config** — stores global system settings: fixed fee `A`, gateway percentage `B` (bps), and temporary hold `D` (bps). Always a single row (`id = 1`).
- **Merchant** — represents a connected merchant (shop) with its own aggregator commission `C` (bps).
- **Payment** — individual customer payment; caches calculated fees and payout amounts. Status flow: `ACCEPTED → PROCESSED → COMPLETED → PAID`.
- **Payout** — single payout transaction to a merchant, created atomically during payout run.
- **PayoutItem** — links each paid payment to a specific payout and prevents double payment (unique `paymentId`).

All monetary values are stored in **cents** (integers),  
all percentage-based values (`B`, `C`, `D`) are stored in **basis points (bps)**.

## Running the app

# development mode
```bash
 npm run start
```

# watch mode
```bash
 npm run start:dev
```
# production mode
```bash
 npm run start:prod
```

## Test

```bash
# unit tests
 npm run test
```

## 💡 Financial precision notes

All monetary values in this service are stored in **cents** (integer numbers)  
to avoid floating-point rounding errors.

All percentage-based fees (`B`, `C`, `D`) are stored in **basis points (bps)**  
for the same reason:

- 1% = **100 bps**
- 0.01% = **1 bps**
- 10% = **1000 bps**

Example:

If `B = 200 bps` (2%) and payment amount = 10 000 cents (₴100.00):

fee = Math.floor(10_000 * 200 / 10_000) = 200 cents (₴2.00)

This way all calculations stay deterministic and consistent across databases,
services, and payout reports.

