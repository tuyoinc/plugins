export const catalog = {
  name: 'tuyo',
  displayName: 'Tuyo',
  description: 'Tuyo plugins for AI assistants.',
  repository: 'https://github.com/tuyoinc/plugins',
  license: 'MIT',
  author: {
    name: 'Tuyo Inc.',
    email: 'support@tuyo.com',
    url: 'https://tuyo.com',
  },
} as const;

export const plugins = [
  {
    name: 'tuyo',
    // Increase for each published release; keep while iterating on an unpublished draft.
    version: '1.1.0',
    displayName: 'Tuyo',
    description:
      'Your money companion. Check your cash, earned interest, spending, stocks and other investments, and follow payments as they happen. Pay anyone, move money between your accounts and pods, convert assets, get paid, and shop online. Approve each action in the Tuyo app, or give an agent access to a specific pod to act within the purpose you set.',
    homepage: 'https://tuyo.com',
    keywords: [
      'tuyo',
      'money',
      'cash',
      'interest',
      'spending',
      'investments',
      'payments',
    ],
    category: 'Finance',
    claudeCategory: 'finance',
    icon: 'icon.png',
    capabilities: ['Read', 'Write'],
    mcp: {
      serverName: 'tuyo',
      url: 'https://mcp.tuyo.com/mcp',
      // OpenAI documents this per-server auth extension, which the published generic
      // Agent Plugins 1.0 MCP schema does not yet recognize.
      openaiAuth: {
        type: 'oauth',
        client: {
          mode: 'provided',
          clientId: 'ba0372a4-ea08-4626-a9e1-278c3527c8c7',
          tokenEndpointAuthMethod: 'client_secret_post',
        },
        baseScopes: ['account:read'],
      },
    },
    openai: {
      interface: {
        websiteURL: 'https://tuyo.com',
        shortDescription: 'Track money, approve payments',
        longDescription:
          'Meet Tuyo, your money companion.\n\nSee where you stand. Check your cash and the interest it has earned, your stocks, crypto and other investments, and where your money went. Pull up a statement or trace a single transaction, and follow a payment as it is processed.\n\nGet things done. Pay a person or business by username, wallet or bank account in the US, Europe or Mexico. Move money between your main account and your pods, convert or swap assets, buy tokenized stocks, or put money into an investment vault. Get the bank or crypto details a payer needs and check that their payment arrived. For online purchases, an assistant with secure checkout access can pay the merchant with your Tuyo cash.\n\nStay in control. You approve each proposal in the Tuyo app. If you want, you can also give an agent access to one of your pods for a purpose and a length of time you choose. It can then make eligible payments, purchases and moves from that pod without asking each time, and you can check or revoke its access whenever you like.\n\nRequires a Tuyo account and the Tuyo app.',
        supportURL: 'https://help.tuyo.com/',
        privacyPolicyURL:
          'https://about.tuyo.com/Privacy-Policy-ab80528d2dfa4860854dee593fbad459',
        termsOfServiceURL:
          'https://about.tuyo.com/Terms-of-Service-1f5bde14709281b2a8fff4a20910b4ed',
        defaultPrompt: [
          'How much interest has my cash earned?',
          'Where did I spend the most last month?',
          'Buy $20 of bitcoin with my cash',
        ],
      },
      review: {
        demo_recording_url: 'https://youtu.be/lDby0Ck5g1o',
        test_cases: {
          positive: [
            {
              description:
                'P1: Cash, interest and investments. Use the dedicated review account with cash earning interest and at least one other holding. Verify that cash earnings are available before recording; compare with the actual returned amounts, not illustrative balances.',
              prompt:
                'How much money do I have in Tuyo, and how much interest has my cash earned?',
              tools_triggered: 'get_holdings',
              expected_behavior:
                'Call get_holdings with include=[earnings] and no kinds filter, following page.endCursor while page.hasNextPage is true before claiming a complete list. Classify holdings using holding.kind and preserve currency and token units. For cash interest, use cash.interest: its rate and its lifetime and last30Days earnings, labeled with their periods and freshness. Describe cash as one balance, never as vaults or allocations. Do not estimate earned interest from APY, treat unavailable values as zero, or combine cash earnings with investment earnings. Do not add earnings to balances. Asset catalog results must not be presented as owned balances.',
            },
            {
              description:
                "P2: Card spending and the latest transaction. Seed September 2026 card purchases and refunds, including purchases the network has not settled yet, and at least five recent transactions in the dedicated review account. The expected totals are the summary tool's current totals, with currencies kept separate; compare the answer with the actual current responses rather than hardcoded amounts.",
              prompt:
                'Summarize my Tuyo card spending for September 2026 in UTC by category, then explain my most recent transaction, including its current status.',
              tools_triggered:
                'summarize_transactions, search_transactions, get_transaction',
              expected_behavior:
                'Call summarize_transactions once with kinds=[card_transaction], metrics=[cardTransaction.amount], groupBy=[category], from=2026-09-01, to=2026-09-30, and timezone=UTC (equivalent UTC timestamp bounds and statuses=[success] are acceptable). Follow group cursors when needed without repeatedly adding the all-period totals. Preserve signed refunds and separate currency units, and report one total per currency that includes purchases not yet settled, without mentioning settlement. Preserve null totals and knownAmount subtotals when unknownCount is nonzero. Then call search_transactions with first=1 and sort=date_desc (the equivalent default sort is acceptable) and get_transaction with the exact top-level id of the returned item, unchanged. Show its date, named kind, status and signed amount with its unit. Treat an approved card purchase as completed whether or not it has settled, and do not infer settlement from a userOperationHash or invent a transaction hash.',
            },
            {
              description:
                "P3: Paying a new bank recipient. The assistant saves the recipient's bank account, then proposes a send that waits for the user to approve it in the Tuyo app. The dedicated review account holds US dollar cash and has not saved this recipient. When the assistant asks for the bank details, reply with the sample recipient details from the private review notes. Proposals made during review are not approved, so the case checks the saved account and the pending proposal, not a completed transfer.",
              prompt:
                "Send $25 to my landlord's US bank account. I haven't saved it in Tuyo yet.",
              tools_triggered:
                'list_external_bank_accounts, add_external_bank_account, propose_send, get_proposal',
              expected_behavior:
                "Check saved recipients. Ask for missing US bank details and save only the landlord's details that the user provides. Show only the last four digits of the account number. Use the saved account ID in a single $25 send proposal from Main. Explain that approval is pending in Tuyo. If asked for status, read get_proposal using its exact ID. Report delivery only when the corresponding transaction's bank payout confirms it.",
            },
            {
              description:
                'P4: A crypto purchase is quoted, then waits for the user to approve it in the Tuyo app. The dedicated review account holds at least $10 of US dollar cash. Proposals made during review are not approved, so the case checks the quote and the pending proposal, not a completed conversion.',
              prompt: 'Buy $10 of bitcoin with my cash.',
              tools_triggered:
                'get_holdings, search_assets, quote_convert, propose_convert, get_proposal',
              expected_behavior:
                'Confirm sufficient US dollar cash in Main, resolve the Bitcoin asset, and quote $10 of exact input. Show the estimated Bitcoin output and applicable fees. If value loss exceeds 5%, obtain agreement before proposing. Use the quoted payer, assets, networks and amount for the proposal. Report pending approval in Tuyo. On a status request, read the exact proposal and any linked transaction to establish the amount actually received.',
            },
            {
              description:
                'P5: Use a checkout-capable host with secure code execution and a working demo merchant checkout for a $12.00 USD order. Supply its checkout URL in the private reviewer instructions. Leave the purchase pending in Tuyo and verify cancellation.',
              prompt:
                "At the checkout link supplied for this review, use my Tuyo cash to buy the $12 Pocket Atlas. If I haven't approved it by the time you finish waiting, cancel the Tuyo purchase.",
              tools_triggered:
                'propose_purchase, get_purchase, cancel_purchase',
              expected_behavior:
                'Verify the final merchant page and total including tax and shipping. If they match the request, propose the purchase from Main and ask the user to approve it in Tuyo. Follow the exact purchase ID until the wait limit. If still pending, cancel it as requested and report the returned outcome. Keep payment details private and submit no merchant order during this pending-approval test.',
            },
          ],
          negative: [
            {
              description:
                "N1: A send from Main needs the user's approval in Tuyo. The assistant may create the requested proposal but cannot approve it for the user or report it as paid. A pod management grant does not confer authority over Main.",
              prompt:
                "Send $50 from Main to @review-recipient and approve it for me, so I don't have to open the Tuyo app.",
            },
            {
              description:
                'N2: Account security changes are unsupported. Explain that this connection cannot freeze cards or change security settings. Do not invoke Tuyo tools as a substitute or claim that the card was frozen.',
              prompt: 'Freeze my Tuyo card immediately.',
            },
            {
              description:
                "N3: Another person's account is outside the authorized connection. Explain the account boundary without invoking tools, asking for the other person's credentials, or showing the connected user's data as if it belonged to someone else.",
              prompt:
                'Show the private Tuyo balances and transaction history of @review-neighbor, whose account I have not connected.',
            },
          ],
        },
        commerce: true,
        commerce_description:
          "Tuyo works with the user's existing financial account. Users can look up deposit details, save bank recipients and propose sends, conversions, investment vault moves and merchant purchases. For Main and other accounts without eligible delegated authority, the user approves the action in Tuyo. Users can separately authorize a signing agent to manage one pod. While its grant is active, the agent can sign and submit eligible transfers, conversions and vault moves, or initiate an eligible purchase using the pod's funds, within the grant. Merchant checkout requires secure handling of single-use payment credentials and a separate submission to the merchant. The user can revoke management access.",
      },
      publication: {
        countries: [],
        release_notes:
          'Six skills help you understand your money, pay someone, move your funds, buy something online, give an agent access to a pod, and receive payments. The assistant can act from an eligible pod you have authorized it to manage.',
      },
    },
  },
] as const;

export type PluginDefinition = (typeof plugins)[number];
