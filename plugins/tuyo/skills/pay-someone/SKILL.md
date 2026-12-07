---
name: pay-someone
description: Pay a person or business from Tuyo by username, wallet or bank transfer. Use for a new payment, saving its recipient or tracing a send. Use whenever the user wants to send, wire or pay someone, including from a pod, but not for a merchant checkout or converting their own assets.
---

# Pay someone

Use a proposal when the user asks to review the payment, when Main pays, or when the agent lacks its original signer or an active grant for the paying pod. The owner approves the payment in Tuyo. For a managed send, verify the paying pod appears in `list_managed_pods` with that signer and connection. Use proposals for one-off payments that need approval without suggesting management setup.

1. Pin down who, how much and which account pays. Ask for what's missing.
2. Resolve the destination. Use the recipient’s Tuyo username, the wallet address and its network, or a matching saved bank recipient from `list_external_bank_accounts`. Ask when the recipient is ambiguous.
3. If the bank recipient is missing, ask for their bank details. Save only details supplied by the user with `add_external_bank_account`, then use the returned ID in `propose_send`. Saving the recipient moves no money.
4. Confirm with `get_holdings` that the paying account covers it.
5. For a bank payment, read `managerExecutionEligibility.eligible` on the matched recipient. A recipient originally saved by the owner in Tuyo can qualify on the first payment. `user_added_recipient_required` means an agent saved it. If eligibility is false or unknown, use `propose_send` with the existing ID and tell the user to review this payment in Tuyo. Past payments and re-entering the same bank details leave eligibility unchanged.
6. For a direct payment covered by the active grant and its mandate, use `prepare_send`. A bank recipient also needs `eligible: true`. Sign the unchanged prepared payload and call `submit_execution` with its execution ID.

## Evidence

Use `get_proposal` for an owner-approved send and `get_execution` for a managed send. Follow the exact returned `transactionId` in the payer’s scope. Report bank delivery from the payout status. Once you have a `transactionId`, a host with MCP event subscriptions can follow it with `transaction.updated` (include the pod's `accountId` for a pod payment) and read `get_transaction` on each new event. Without subscriptions, read it again periodically. Approval of a proposal has no event, so read `get_proposal`.

After a lost response, recover a managed execution with `list_executions` and `get_execution`. For a proposal, check `list_proposals` for a pending match and recheck shortly if absent. Report ambiguity before creating another payment.
