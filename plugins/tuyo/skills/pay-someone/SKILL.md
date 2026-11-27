---
name: pay-someone
description: Pay a person or business from Tuyo by username, wallet or bank transfer. Use for a new payment, saving its recipient or tracing a send. Use whenever the user wants to send, wire or pay someone, including from a pod, but not for a merchant checkout or converting their own assets.
---

# Pay someone

Choose the authority path before creating anything. On a proposal, the user approves in the Tuyo app and nothing moves until then. Use it when they want to approve each payment, when main pays, or when no active grant covers the paying pod. If one does, an agent can prepare and submit from that pod. Check `list_managed_pods`. Preparing to find out would start a real payment. This holds for one-off payments, and don't suggest a grant for one.

1. Pin down who, how much and which account pays. Ask for what's missing.
2. Resolve the destination. Use the recipient’s Tuyo username, the wallet address and its network, or a matching saved bank recipient from `list_external_bank_accounts`. Ask when the recipient is ambiguous.
3. If the bank recipient isn't saved, ask for that recipient's own details and never invent a number. `add_external_bank_account` saves at once and moves no money.
4. Confirm with `get_holdings` that the paying account covers it.
5. Use `propose_send` for owner approval and tell the user where to review it. Under an active grant covering this payment, and within its mandate if it has one, use `prepare_send`. A saved bank recipient must have `managerExecutionEligibility.eligible` set to true for this path. Otherwise use the proposal. Sign the unchanged prepared payload and call `submit_execution` with its execution ID.

## Evidence

Use `get_proposal` for an owner-approved send and `get_execution` for a managed send. Follow the exact returned `transactionId` in the payer’s scope. Report bank delivery from the payout status. Once you have a `transactionId`, a host with MCP event subscriptions can follow it with `transaction.updated` (include the pod's `accountId` for a pod payment) and read `get_transaction` on each new event. Without subscriptions, read it again periodically. Approval of a proposal has no event, so read `get_proposal`.

After a lost response, recover a managed execution with `list_executions` and `get_execution`. For a proposal, check `list_proposals` for a pending match and recheck shortly if absent. Report ambiguity before creating another payment.
