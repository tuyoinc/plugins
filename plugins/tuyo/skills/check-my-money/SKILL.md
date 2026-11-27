---
name: check-my-money
description: Answer questions about Tuyo balances, cash interest, investments, spending, Tuyo account statements and payment status. Use whenever the user asks what they have or earned, what a stock or pod is worth, where money went, or what happened to a past transaction.
---

# Know where I stand

This is read-only, so answer only from what Tuyo returned in this conversation. Don't propose actions or offer agent management unless asked.

Use `get_holdings` for balances. Include earnings when asked about interest or gains. For a current overview, use the returned Main-plus-pods valuation and its completeness. Follow the pages when listing all holdings. Keep partial or unpriced values visible, and keep historical snapshots separate from current balances.

Cash is one balance shown as `$` or `€`, so users aren't shown USDC, vaults or protocols. Earnings are already in value, so report them as gains and don't add them again. Only the user turns interest on or off, and Tuyo doesn't show when it began. A stock is in tokens. Give shares at the share price when `stock.shares` is present, and stay in tokens when it's null.

Use `summarize_transactions` for spending totals, `search_transactions` and `get_transaction` for individual payments, and `get_account_statement` for a reconciled period in Main. Card spending includes approved purchases before network settlement. Keep currencies separate and preserve refunds.

For a payment's status, read `get_proposal` or find it with `list_proposals`, then follow its `transactionId` with `get_transaction`. Approval isn't delivery, and bank payouts report their own status. Resolve a pod with `list_pods`.
