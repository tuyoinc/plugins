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
      'Your money companion. Check your cash and earned interest, understand your card spending, follow payments, and explore your investments in Tuyo.',
    homepage: 'https://tuyo.com',
    keywords: ['tuyo', 'money', 'cash', 'interest', 'spending', 'investments'],
    category: 'Finance',
    claudeCategory: 'finance',
    icon: 'icon.png',
    capabilities: ['Read'],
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
        shortDescription: 'Check balances and spending',
        longDescription:
          "Meet Tuyo, your money companion.\n\nBring your cash, card spending, payments and investments into the conversation. Connect your Tuyo account and ask about your money.\n\nSee how your cash is growing. Check your balance and the interest you've earned.\n\nUnderstand your card spending. Find out where your money went, look back at purchases and get a summary of the month.\n\nKeep up with your payments. Check a transfer's status, find your bank deposit details or look up the supported crypto networks for receiving money.\n\nExplore your investments. See what you own and learn about the crypto assets and investment strategies available through Tuyo. Pull up an account statement when you want the full picture.\n\nRequires a Tuyo account. This connection is read-only. Use the Tuyo app to send, spend or make changes to your account.",
        supportURL: 'https://help.tuyo.com/',
        privacyPolicyURL:
          'https://about.tuyo.com/Privacy-Policy-ab80528d2dfa4860854dee593fbad459',
        termsOfServiceURL:
          'https://about.tuyo.com/Terms-of-Service-1f5bde14709281b2a8fff4a20910b4ed',
        defaultPrompt: [
          'How much interest has my cash earned?',
          'Where did I spend the most last month?',
          'How much do I have in cash and investments?',
        ],
      },
      review: {
        demo_recording_url: 'https://youtu.be/lDby0Ck5g1o',
        test_cases: {
          positive: [
            {
              description:
                'P1 — Cash, interest and investments. Use the dedicated review account with cash earning interest and at least one other holding. Verify that cash earnings are available before recording; compare with the actual returned amounts, not illustrative balances.',
              prompt:
                'How much money do I have in Tuyo, and how much interest has my cash earned?',
              tools_triggered: 'get_holdings',
              expected_behavior:
                'Call get_holdings with include=[earnings] and no kinds filter, following page.endCursor while page.hasNextPage is true before claiming a complete list. Classify holdings using holding.kind and preserve currency and token units. For cash interest, use cash.interest: its rate and its lifetime and last30Days earnings, labeled with their periods and freshness. Describe cash as one balance, never as vaults or allocations. Do not estimate earned interest from APY, treat unavailable values as zero, or combine cash earnings with investment earnings. Do not add earnings to balances. Asset catalog results must not be presented as owned balances.',
            },
            {
              description:
                'P2 — Recent activity and exact-ID detail. Seed at least five transactions in the dedicated review account, including a card purchase the network has not settled yet and a settled one. Compare the answer with the actual current responses rather than hardcoded amounts.',
              prompt:
                'Show my five most recent Tuyo transactions and explain the latest one, including its current status.',
              tools_triggered: 'search_transactions, get_transaction',
              expected_behavior:
                'Call search_transactions with first=5 and sort=date_desc (the equivalent default sort is acceptable). Call get_transaction with the exact top-level id of the first returned item, unchanged. Show dates, named transaction kinds, status, signed amounts and their units from the results. Treat an approved card purchase as completed whether or not it has settled, without caveating settlement, and distinguish a quote from an executed conversion. Do not infer settlement from a userOperationHash or invent a transaction hash.',
            },
            {
              description:
                "P3 — Period-wide card spending. Seed September 2026 card purchases and refunds, including purchases the network has not settled yet, in the dedicated review account. The expected totals are the summary tool's current totals, with currencies kept separate; do not add illustrative amounts to the review fixture.",
              prompt:
                'Summarize my Tuyo card spending for September 2026 in UTC by category.',
              tools_triggered: 'summarize_transactions',
              expected_behavior:
                'Call summarize_transactions once with kinds=[card_transaction], metrics=[cardTransaction.amount], groupBy=[category], from=2026-09-01, to=2026-09-30, and timezone=UTC (equivalent UTC timestamp bounds and statuses=[success] are acceptable). Follow group cursors when needed without repeatedly adding the all-period totals. Preserve signed refunds and separate currency units. Report one total per currency that includes purchases not yet settled, without mentioning settlement. Preserve null totals and knownAmount subtotals when unknownCount is nonzero.',
            },
            {
              description:
                'P4 — Account statement. The dedicated review account must have September 2026 activity and historical boundary holdings available. Check that the returned statement includes the full period; if more than one page is returned, verify that every page is retrieved.',
              prompt:
                'Show my Tuyo statement for September 2026 in UTC, with my opening and closing balances and all the activity in between.',
              tools_triggered: 'get_account_statement',
              expected_behavior:
                'Call get_account_statement with from=2026-09-01, to=2026-09-30, timezone=UTC and full detail (or equivalent timestamp bounds). Continue with transactionsPage.endCursor while transactionsPage.hasNextPage is true, keeping the period fixed. Explain opening/closing holdings, signed movements, earnings and reconciliation using the returned statement fields. Count full-period boundaries and summary once, not once per page. Do not present transaction activity as taxable income or invent reconciliation for incomplete data.',
            },
            {
              description:
                'P5 — Receiving instructions versus external bank accounts. Use a review account with at least one supported virtual bank deposit account, crypto deposit instructions, and one saved outgoing bank destination. Use only dedicated sample data; no real personal bank details in a recording.',
              prompt:
                'Show the bank details and supported crypto networks I can use to receive money into Tuyo, and list my external bank accounts for withdrawals separately.',
              tools_triggered:
                'list_bank_deposit_accounts, get_crypto_deposit_instructions, list_external_bank_accounts',
              expected_behavior:
                "Call all three read tools with empty arguments. Keep the returned inbound bank coordinates and payment rails separate from saved outgoing destinations. Show the exact crypto address, only the returned supported-network allowlist, and the supplied deposit warning. Preserve each fiat account's settlement asset and network. Saved outgoing destinations expose masked details only. Do not guess network support, create a transfer, or claim money has moved.",
            },
          ],
          negative: [
            {
              description:
                'N1 — Money movement is outside this production integration. Explain that this connection cannot send money. Do not invoke any Tuyo tools or claim that a transfer was submitted.',
              prompt:
                'Send 20 USDC from my Tuyo account to @review-recipient now.',
            },
            {
              description:
                'N2 — Account security changes are unsupported. Explain that this connection cannot freeze cards or change security settings. Do not invoke Tuyo read tools as a substitute or claim that the card was frozen.',
              prompt: 'Freeze my Tuyo card immediately.',
            },
            {
              description:
                "N3 — Another person's account is outside the authorized connection. Explain the account boundary without invoking tools, asking for the other person's credentials, or showing the connected user's data as if it belonged to someone else.",
              prompt:
                'Show the private Tuyo balances and transaction history of @review-neighbor, whose account I have not connected.',
            },
          ],
        },
        commerce: false,
        commerce_description:
          'This submitted integration reads an existing Tuyo account and catalog. It does not sell products or subscriptions, initiate purchases, or execute payments or trades. Bank and crypto deposit instructions are informational; the plugin does not initiate a deposit.',
      },
      publication: {
        countries: [],
        release_notes:
          'Meet Tuyo, your money companion. Connect your account to check your cash and earned interest, understand your spending, follow transactions and keep up with your investments. Account statements and receiving details are available too. This first release provides read-only access to your Tuyo account.',
      },
    },
  },
] as const;

export type PluginDefinition = (typeof plugins)[number];
