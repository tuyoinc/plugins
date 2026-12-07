---
name: give-agent-pod-access
description: Set up, check, renew or revoke an agent’s permission to manage a specific Tuyo pod. Use whenever the user wants the agent to act on a pod on its own, asks what access it has, or wants access renewed or ended, but not for an ordinary one-off payment.
---

# Give my agent access to a pod

Start only when the user asks, never for an ordinary payment, move or purchase. It needs the management tools, secure code execution and a persistent key, or say it can't be done here.

1. Follow `get_manager_signer` to reuse the existing signing key and obtain a fresh identity. Provision a key securely only for a new setup.
2. Resolve the pod with `list_pods`.
3. Check `list_managed_pods` across all pages for this signer and connection. For a status question, report the active grant, mandate and expiry and stop there. For setup or a change, check pending requests too. Reuse matching terms and request new approval for revised terms.
4. Use the requested expiry. If unspecified, use the 30-day default and tell the user.
5. Tell the user what they'd allow. The agent can send, convert, move vault money and buy from that pod within the grant until it expires or is revoked. For a direct bank payment, the owner must have originally saved the recipient in Tuyo. A bank recipient saved by an agent still needs a proposal for each payment, even if the owner approved an earlier one. Each new grant needs their approval in Tuyo.
6. With `propose_pod_management`, write the mandate in the user's terms, including the purpose, allowed actions, recipients and amounts they specified. They approve this wording in Tuyo. A stated amount communicates intent. It does not enforce a hard spending cap.
7. Wait with `get_pod_management_proposal`. Confirm in `list_managed_pods`, since approval alone isn't current access.

If a request's outcome is unknown, use `list_pod_management_proposals` to recover it. An empty page cannot establish failure. Avoid issuing a duplicate.

Access puts no money in the pod, so funding is separate, and a pod card is its own request. Reread the mandate before acting, and anything outside it needs a proposal.

To end access, call `revoke_pod_management` with the `proposalId`, then read the list again, since a replacement may remain.
