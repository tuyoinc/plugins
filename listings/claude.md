# Tuyo Claude listing

Public copy and settings for the existing Claude directory connector. Apply
edits through the portal at https://claude.ai/directory/manage/tuyo/ following
the release guide in Tuyo's private `mcp` repository
(`publishing/claude-connector`); this file is not an import manifest or a
record of approval status.

## Identity and connection

| Field                   | Value                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| Name                    | Tuyo                                                                                     |
| Directory slug          | `tuyo`                                                                                   |
| Author / company        | Tuyo Inc.                                                                                |
| Category                | Financial Services                                                                       |
| Server URL              | `https://mcp.tuyo.com/mcp`                                                               |
| URL type                | Universal URL                                                                            |
| Authentication          | OAuth 2.0 with client credentials held by Anthropic (`oauth_anthropic_creds`)            |
| Required scope          | `account:read`                                                                           |
| Capabilities            | Read; saves bank accounts the user provides; proposals the user approves in the Tuyo app |
| Website                 | https://tuyo.com                                                                         |
| Documentation / support | https://help.tuyo.com/                                                                   |
| Support email           | support@tuyo.com                                                                         |
| Privacy policy          | https://about.tuyo.com/Privacy-Policy-ab80528d2dfa4860854dee593fbad459                   |
| Terms of service        | https://about.tuyo.com/Terms-of-Service-1f5bde14709281b2a8fff4a20910b4ed                 |

Keep the existing Tuyo branding. The portal's server-favicon option uses the
existing server assets; if a replacement upload is needed, use the production
mobile app icon already mirrored at
[`plugins/tuyo/assets/icon.png`](../plugins/tuyo/assets/icon.png).

## One-line description

Your money companion. Understand your cash, interest earned, spending, and investments, and prepare payments that only you can approve in the Tuyo app.

## Full description

Meet Tuyo, your money companion.

Ask about your cash, spending, and investments in plain language. See how much interest your cash has earned, find out where your money went this month, or check the status of a recent payment.

Get a clear view of your balances, look into individual transactions, and pull up an account statement when you need the full picture. You can also find your bank details and supported crypto networks for receiving money into Tuyo.

Ask Claude for help acting on it: send money to a Tuyo user, a wallet, or a bank account in the US, Europe or Mexico, whether it's yours or belongs to someone you pay; buy, sell or swap crypto; or pay for something you're buying online. If a bank account isn't saved yet, Claude can save it from the details you give, which moves no money. Claude never initiates or executes a transfer or trade. It only creates a proposal for you to review, and nothing is sent, converted or charged until you explicitly approve it yourself in the Tuyo app. Proposals you don't approve expire, and Claude can't approve anything for you.

Connect your existing Tuyo account to get started. You'll need the Tuyo app to approve the connection and any proposals.

## Example use cases

| Use case                                         | Prompt                                     |
| ------------------------------------------------ | ------------------------------------------ |
| Understand cash interest and current balances.   | How much interest has my Tuyo cash earned? |
| Break down card spending by category and month.  | What did I spend the most on this month?   |
| Prepare a crypto buy to approve in the Tuyo app. | Buy $20 of bitcoin with my cash.           |

## Editing constraints

Keep the name within 100 characters, the one-line description within 200 and
the full description within 2,000. Keep each of the three use-case descriptions
within 100 characters and its prompt within 500. Confirm the live form when
editing; see Claude's [submission guide](https://claude.com/docs/connectors/building/submission).

Requires a Tuyo account and access to the mobile app to approve the connection.
Keep examples within production's capabilities: reads, and proposals that the
user approves in the Tuyo app. Never promise that Claude moves money itself. OAuth client secrets,
demo recovery phrases and private reviewer instructions stay outside these files.
