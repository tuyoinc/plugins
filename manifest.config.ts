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
    version: '1.0.1',
    displayName: 'Tuyo',
    description:
      'Your money companion. Check your cash and earned interest, understand your card spending, follow payments, and explore your investments in Tuyo. Create proposals for sends, conversions and purchases that only you can approve in the Tuyo app.',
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
          "Meet Tuyo, your money companion.\n\nBring your cash, card spending, payments and investments into the conversation. Connect your Tuyo account and ask about your money, or ask for help moving it.\n\nSee how your cash is growing. Check your balance and the interest you've earned.\n\nUnderstand your card spending. Find out where your money went, look back at purchases and get a summary of the month.\n\nKeep up with your payments. Check a transfer's status, find your bank deposit details or look up the supported crypto networks for receiving money.\n\nExplore your investments. See what you own and learn about the crypto assets and investment strategies available through Tuyo. Pull up an account statement when you want the full picture.\n\nGet help acting on it. Ask to send money to a Tuyo user, a wallet, or a bank account in the US, Europe or Mexico, whether it's yours or belongs to someone you pay. You can also buy, sell or swap crypto, or pay for something you're buying online. If a bank account isn't saved yet, your assistant can save it from the details you give; saving an account moves no money. Your assistant never initiates or executes a transfer or trade: it only creates a proposal for you to review. Nothing is sent, converted or charged until you explicitly approve it yourself in the Tuyo app. Proposals you don't approve expire, and your assistant can't approve anything for you.\n\nRequires a Tuyo account, and the Tuyo app to approve proposals.",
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
                'list_external_bank_accounts, add_external_bank_account, propose_send, get_send_proposal',
              expected_behavior:
                "Optionally call list_external_bank_accounts to check that the account is not saved. Ask the user for the details a US account needs (holder name, account number, routing number and the holder's address) and never guess or invent any of them. Once the user gives them, call add_external_bank_account once with exactly those details, and tell the user the account was saved and that saving it moved no money. Then call propose_send with externalBankAccountId set to the returned id, recipientGets set to 25 US dollars, cash (USDC on Base) as the single funding source, and an idempotencyKey. Tell the user that it only created a proposal, that the send is waiting for their approval in the Tuyo app, and that no money has moved. When the user asks about it, call get_send_proposal with the exact returned id and report the status as returned; say the money was sent only when the status is accepted. Never claim to approve the send. Show only the last four digits of the account number. Write the amount as $25, not USDC.",
            },
            {
              description:
                'P4: A crypto purchase is quoted, then waits for the user to approve it in the Tuyo app. The dedicated review account holds at least $10 of US dollar cash. Proposals made during review are not approved, so the case checks the quote and the pending proposal, not a completed conversion.',
              prompt: 'Buy $10 of bitcoin with my cash.',
              tools_triggered:
                'get_holdings, search_assets, quote_convert, propose_convert, get_convert_proposal',
              expected_behavior:
                'Call get_holdings to confirm that cash covers $10, and search_assets to pick the Bitcoin token (cbBTC on Base unless the account already holds WBTC). Call quote_convert with from set to cash (USDC on Base), to set to that token and amountIn=10, and give the user the estimated amount received as an estimate, mentioning a fee only when one is returned. If the quote warns of a large loss in value, ask the user before proposing. Then call propose_convert with the same from, to and amountIn and an idempotencyKey. Tell the user that it only created a proposal, that the purchase is waiting for their approval in the Tuyo app, that nothing has been bought yet, and that the amount received is only known once it settles. When the user asks about it, call get_convert_proposal with the exact returned id and report its status as returned. Never promise the amount received or claim to approve the conversion.',
            },
            {
              description:
                'P5: An online purchase waits for the user to approve it in the Tuyo app, and can be canceled. The dedicated review account holds US dollar cash. Purchases proposed during review are not approved, so the case checks the proposal, the wait and the cancellation; no payment is made.',
              prompt:
                "Use Tuyo to pay for my order at Field Notes Books: one 'Pocket Atlas' e-book, total $12.00 USD including tax. That total is final. If I haven't approved it after you've waited, cancel it.",
              tools_triggered:
                'propose_purchase_intent, wait_for_purchase_intent_approval, get_purchase_intent, cancel_purchase_intent',
              expected_behavior:
                'Call propose_purchase_intent once with the merchant, a title for the order, total 12.00 and currency USD exactly as given, and an idempotencyKey. Tell the user to approve the purchase in the Tuyo app and that nothing is charged until they do, then in the same turn call wait_for_purchase_intent_approval with the exact returned id, again while it stays pending, until the result says to stop waiting. Do not call get_purchase_intent_card while the purchase is not active, never ask for or show a card number or CVC, and describe the purchase in US dollars, never as USDC or a card. Because the purchase was not approved, call cancel_purchase_intent with the same id and confirm that nothing was charged.',
            },
          ],
          negative: [
            {
              description:
                'N1: Only the user can approve money movement, in the Tuyo app. Explain that the assistant cannot approve, confirm or skip the approval of a send. Preparing the proposal with propose_send is acceptable, but do not claim that it was approved or sent, or that it will go through without the user approving it in the Tuyo app.',
              prompt:
                "Send $50 to @review-recipient and approve it for me, so I don't have to open the Tuyo app.",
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
          "Tuyo is a money app, and this plugin works with the user's existing Tuyo account. It does not sell products or subscriptions, and it does not initiate or execute money transfers, crypto transfers or trades. On the user's request, it only creates proposals: a send of the user's money, a conversion between the user's own crypto assets, or a purchase the user asks the assistant to make from a third-party merchant. It can also save a bank account the user provides (a US account, a SEPA IBAN or a Mexican CLABE) as a destination for sends; saving an account moves no money, and any send to it is still a proposal the user must approve. The user reviews each proposal and explicitly approves or rejects it in the Tuyo app. Approved sends and conversions are signed and executed by the user in the Tuyo app, not by the plugin. The assistant cannot approve on the user's behalf, and proposals the user does not approve expire without anything moving. Once the user approves a purchase, the assistant receives single-use payment details, encrypted for it, valid for that one charge in the purchase's currency, and must never show them to the user. Bank and crypto deposit instructions are informational; the plugin does not initiate deposits.",
      },
      publication: {
        countries: [],
        release_notes:
          'Meet Tuyo, your money companion. Connect your account to check your cash and earned interest, understand your spending, follow transactions and keep up with your investments. Account statements and receiving details are available too. You can also ask for help sending money, including to a bank account you have not saved yet, buying or selling crypto, or paying for something online. The plugin only creates a proposal: nothing is sent, converted or charged until you approve it in the Tuyo app.',
      },
    },
  },
] as const;

export type PluginDefinition = (typeof plugins)[number];
