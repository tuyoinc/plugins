---
name: get-paid
description: Find the Tuyo username, bank details or crypto address a payer needs, or check whether an expected payment arrived. Use whenever the user wants to receive money, share how to be paid, or know if a particular person's or client's payment has landed.
---

# Help me get paid

Giving someone a way to pay and confirming a payment arrived are separate jobs. Reading details moves nothing. Opening an account or address changes Tuyo, so do it only for the scope the user asked.

## Receiving details

For another Tuyo user, share the username from `get_account_status` and never invent one.

For bank transfers, use `list_bank_deposit_accounts` for the receiving account, share the details for the requested currency and rail, and explain any returned restriction. Open a missing deposit account with `create_bank_deposit_account` when the user wants one.

For crypto, use `list_crypto_deposit_options` and then `get_crypto_deposit_address` for the exact asset and network, passing a pod's `accountId` if needed. Offer only returned networks. On a conversion network, requesting the address opens it for that asset, so request only what the user asked for. Relay the returned disclosure in your own words. Never share a wallet address for a conversion network, or the reverse.

## Did it arrive?

A higher balance can't show who paid or that a transfer happened. Only an incoming transaction you can identify as that payment does. A host with MCP event subscriptions can watch for it with `transaction.created` (filter by `kinds`, and by `accountIds` for a pod), then open the new transaction with `get_transaction`. Otherwise search with `search_transactions` now and again later. Either way, open the match with `get_transaction`. Match on amount, currency, date, rail and any sender or reference shown. Report its state as returned, including pending. If nothing matches, say what you checked. If several could match, list them and don't pick.
