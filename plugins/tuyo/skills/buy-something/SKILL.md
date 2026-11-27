---
name: buy-something
description: Complete an online merchant checkout for the user with Tuyo cash, including purchases from a pod the agent manages. Use whenever the user gives a store, cart or checkout link, or asks for tickets, an order, a flight or a subscription to be bought with Tuyo.
---

# Buy something for me

Tuyo issues a single-use card and you pay the merchant with it. You need code execution, secure key storage and the ability to finish checkout, or you stop and say so.

## Choose the path

Identify the payer and check its dollar cash. Use `propose_purchase` for Main, an unmanaged pod, a host without a manager signer, or when the user requests individual approval. Tell the user to review the merchant and total in Tuyo. Use `prepare_purchase` only for an eligible purchase covered by the active grant and mandate on the paying pod. Verify this with `list_managed_pods` for the same signer and connection.

## Checkout and payment

Finish shipping, contact and delivery choices first. Use the real `checkoutUrl` and final total including tax and shipping, in the merchant’s currency. For non-USD totals include a current, attributable USD estimate rounded up to cents. If the final merchant total exceeds the user’s cap, ask before creating the purchase.

Approval and card issuance are asynchronous. If the host supports MCP event subscriptions, subscribe to `purchase_intent.updated` for the returned purchase id, then read `get_purchase` right away and again after each new event or reconnect. Events are not replayed, so deduplicate by `eventId` and treat each as a reason to read. Only the connection that created the purchase receives them, and the task must be able to resume the same checkout. Without subscriptions, check `get_purchase` periodically until payment details are active, the purchase ends, or Tuyo’s wait limit is reached. End the subscription when the purchase is terminal, the task ends or the user asks. Before revealing details or submitting, recheck the merchant, items, final total and currency against the user’s request, including their cap and any required grant. If anything changed, stop and reconcile the existing purchase before considering a replacement.

Retrieve the encrypted details with `get_purchase_payment_details` and decrypt in secure code. Keep card details and keys out of chat and logs. Submit checkout once. Verify the merchant’s order status before reporting that the order was placed.

## Unclear outcomes

Recover an uncertain creation with `list_purchases` and `get_purchase`. After a checkout timeout, check the original order and purchase before any further action. An ambiguous result cannot justify a second charge.
