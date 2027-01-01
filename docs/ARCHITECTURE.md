# ShopTally architecture

This note describes how the first version of ShopTally is laid out, and why.
The goal is that a change in one place stays in that place. A price rule lives
with the other sale rules. A SQL query lives with the other queries. A screen
does not open a database connection, and a route does not decide how stock is
counted.

Read this before changing behaviour. The product rules themselves are in
[PRODUCT.md](PRODUCT.md). Day to day commands are in [DEVELOPMENT.md](DEVELOPMENT.md).

## How a request moves

```
browser
  -> frontend page (what the shop sees)
    -> frontend state hook (load, save, error)
      -> frontend API client (HTTP, token, error text)
        -> FastAPI route (status codes, auth, request body)
          -> service (the shop rules)
            -> repository (SQL, always scoped to one shop)
              -> models and the database
```

Each step talks only to the step under it. The matcher and the statement
reader sit beside this path: they are pure functions, so they can be tested
without a database or a web server.

## Backend

The API lives in `backend/app`.

### Config (`config.py`)

Owns environment settings: database URL, JWT secret, CORS origins, the match
window, and whether this process is running in production. It also refuses to
start in production with a placeholder signing key.

Why it is separate: secrets and host names change between a laptop, CI, Docker
and the public demo. Nothing else should read `os.environ` for those values.

### Database (`db.py`)

Owns the SQLAlchemy engine, the session factory, and the request scoped
`get_db` helper. SQLite, MySQL and hosted Postgres are chosen here from the
URL in config.

Why it is separate: connection pooling and the serverless pool setting are
infrastructure. Sale rules should not know which database is underneath.

### Models (`models.py`)

Owns the tables: shop, product, sale, sale item, and stock movement. Money is
stored as whole pesewas. Datetimes are naive UTC.

Why one file: there are only a handful of tables, and they are read together.
Splitting them would add imports without making a change safer.

### Schemas (`schemas/`)

Owns the request and response shapes, grouped by job:

- `auth.py`: register, token, shop profile
- `products.py`: product in, product out, restock
- `sales.py`: sale in, sale out, and the back-fill date check
- `reports.py`: the daily summary
- `reconciliation.py`: matches, flags, and the reconciliation result

`schemas/__init__.py` re-exports every shape, so older imports still work.

Why they are split: a sale field and a statement field change for different
reasons. Keeping them in one file made that file the place every feature had
to touch.

### Repositories (`repositories/`)

Owns SQL. Each function takes a session and, when the row belongs to a shop,
the shop id. Queries that read shop data always filter by that id.

- `shops.py`: find or add a shop account
- `products.py`: list, lock, and load products
- `sales.py`: list sales for a day or a statement window
- `stock.py`: append a stock movement

Why this layer exists: a route or a service that writes its own `select(...)`
tends to forget the shop filter, or to lock rows in a different order from
the sale path. One place for the queries keeps isolation and locking honest.

Repositories do not raise HTTP errors and do not decide prices or stock rules.

### Services (`services/`)

Owns the shop rules.

- `auth.py`: create a shop, check a password, apply the login lock
- `products.py`: add a product, change it, restock, mark low stock
- `sales.py`: price a sale from the product table, refuse an oversell, write
  the stock movements
- `reports.py`: totals for one day, plus products that are running low
- `reconciliation.py`: read an uploaded statement, load the matching MoMo
  sales, and build the totals the Reconcile screen shows
- `statement.py`: turn a CSV export into credit rows (pure)
- `reconcile.py`: match those rows to sales (pure)

Why services sit above repositories: recording a sale is not "insert a row".
It locks products, checks stock, copies the server price, reduces stock, and
writes a movement, all in one transaction. That sequence is the rule. The
route only needs to know that it succeeded or why it failed.

Services raise `AppError` from `errors.py`. They do not import FastAPI.

### Routes (`routers/`)

Owns HTTP: path, method, status code, auth dependency, and the request body.

- `auth.py`
- `products.py`
- `sales.py`
- `reports.py`
- `reconciliation.py`

Health stays on the app in `main.py`, because it is one liveness check.

Why routes stay thin: a status code change should not risk the stock maths,
and a stock rule change should not risk the URL.

### Auth helpers (`security.py`, `throttle.py`)

`security.py` hashes passwords, signs JWTs, and loads the signed-in shop from
the bearer token. `throttle.py` counts failed logins in memory.

Why they are not inside the auth route: the token check is a dependency used
by every signed-in route. The lockout is a small store with its own tests.

### Errors (`errors.py`)

Owns `AppError` and the FastAPI handler that turns it into the same JSON
shape the app already returned: `{"detail": "..."}`.

Why: services can refuse a sale without importing the web framework.

### App entry (`main.py`) and seed (`seed.py`)

`main.py` builds the FastAPI app, CORS, the error handler, and the routers.
`seed.py` creates the demo shop. The Vercel function in `api/index.py` still
imports `app.main`, `app.db`, `app.config` and `app.seed`. Those names stay.

## Frontend

The web app lives in `frontend/src`.

### API client (`api/`)

- `types.ts`: the shapes the screens use
- `token.ts`: read and write the sign-in token
- `client.ts`: `fetch`, auth header, and turning an error body into a message
- `index.ts`: one function per API call

Why: a screen should ask for products, not build a URL and parse a 401.

### State (`state/`)

Hooks that load data and keep screen state:

- `session.ts`: signed in or not, shop name, demo flag, sign out
- `useProducts.ts`: the product list
- `useToday.ts`: one day's totals, receipts, and product names
- `useSell.ts`: cart quantities, payment method, submit
- `useStock.ts`: add product, restock
- `useReconcile.ts`: upload a statement and keep the result

Why: Today, Sell and Stock all need products, but they do not need each
other's form state. A hook owns one job, so a Sell change does not rewrite
the Stock sheet.

### Lib (`lib/`)

- `money.ts`: pesewas to cedis, and parsing a typed price
- `dates.ts`: day labels and receipt clocks
- `cart.ts`: cart lines and the item count
- `routing.ts`: hash routes for the four tabs and the privacy page
- `reconcileView.ts`: flag order and the plain language for each flag

Why: money maths and date labels are easy to get subtly wrong. They are
plain functions, so they can be tested without rendering a page.

### Components (`components/`)

Shared UI that is not a page: icons, the logo, the bottom sheet, the toast,
and the sliding thumb on segmented controls. Spring helpers live next to the
sheet and the thumb, because that is the only place they are used.

Why `ui.tsx` was split: an icon change should not sit in the same file as
the sheet drag physics.

### Pages (`pages/`)

Each page is the layout for one screen. It calls a state hook and renders.
Login, Today, Sell, Stock, Reconcile and Privacy stay as separate pages,
matching the product navigation.

### App shell (`App.tsx`, `main.tsx`)

`main.tsx` mounts React. `App.tsx` chooses the page from the hash, shows the
header and tab bar, and holds the toast.

## What this restructure does not change

- URLs, status codes, and JSON bodies
- Matching rules, statement parsing, and pesewa maths
- Docker, CI, and Vercel deploy settings
- The demo login and the sample statement

If a later change needs a new rule, add it to the service or lib function
that already owns that rule, then cover it with a test.
