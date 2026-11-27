---
name: move-my-money
description: Move money between Tuyo accounts or pods, buy or sell a Tuyo asset, exchange dollars and euros, or deposit into or withdraw from an investment vault. Use whenever the user wants Tuyo to actually convert, swap, buy or sell crypto or stocks, or shift their own money between main, pods and vaults, but not to pay another person or merchant or to answer a rate or market question.
---

# Move my money where I need it

Choose the authority path first. On a proposal, the user approves in the Tuyo app and nothing moves until then. Use it when they want that or no active grant covers the source pod. If one does, an agent can prepare and submit instead. Check `list_managed_pods`. Preparing to find out would start a real move. Don't suggest a grant for one move.

## Conversions

Read `get_holdings`. A buy spends cash, so ask before selling another asset. Conversions spend an exact input and return an estimate, so for "buy 1 BTC" or some shares, estimate the spend and confirm it. Run `quote_convert` and give the estimate. Get agreement if it warns of more than 5% loss. Then use `propose_convert` or `prepare_convert`.

Stocks are named in shares. After a quote in shares, both paths use its `quotedInput` tokens, never the shares again. Quote again if they no longer match the request. To sell everything, use the exact token quantity. Without share facts, work in tokens.

## Other moves

Main to a pod and back is a `propose_send` to the pod or main. Vaults use `propose_vault_deposit` or `propose_vault_withdrawal`, or the prepare versions under a grant. Check availability and balance in the same account first.

On the managed path, sign the unchanged payload and call `submit_execution`. After a lost result, read `list_executions` and `get_execution` first.

## Evidence

Read `get_proposal` or `get_execution` for the path used, then follow its exact `transactionId` in the payer’s scope for settlement and the amount received. If a proposal response is lost, check `list_proposals` for a pending match, including its kind for vault moves. Recheck shortly before considering another proposal. A host with MCP event subscriptions can follow that transaction with `transaction.updated` and read `get_transaction` on each new event. Without subscriptions, read it periodically. Proposal approval has no event, so read `get_proposal`.
