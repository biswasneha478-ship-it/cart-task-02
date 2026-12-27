# Cart Interactions Demo (Task 02)

Simulated retail storefront cart demo built with HTML, CSS, and Vanilla JavaScript using synthetic practice data.

## Tools & Setup
- Editor: Visual Studio Code
- Frontend: HTML5, CSS3, JavaScript (`src/index.html`, `src/styles.css`, `src/app.js`)
- Local server: Python (`py -m http.server 5500`)

## How to Run
1. Open a terminal inside the `cart-task-02` folder.
2. Run: `py -m http.server 5500`
3. Open `http://localhost:5500/src/index.html` in your browser.

## Input & Output Workflow
- **Original input:** `inputs/mock-input.json` (kept unmodified; synthetic data).
- **Working output:** Interactive cart page with add/remove, quantity limits, and real-time subtotal.
- **Validation & evidence:** Test cases recorded in `validation-results.csv` and screenshots stored in `evidence/tc01-normal.png`, `evidence/tc02-empty-missing.png`, and `evidence/tc03-constraint.png`.

## Assumptions
- Duplicate `product_id` records in `mock-input.json` are treated as separate entries using a composite key (`product_id`, `category`, `price`, index).
- Quantity is limited between `1` (removed at `0`) and `min(stock, MAX_PER_ITEM_CAP)`.
- Missing or invalid `price`/`stock` fields are flagged instead of silently replaced with default values.

## Limitations
- No backend, database, login, or payment integration.
- Uses synthetic data only.
-