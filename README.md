# UP Health

**Paste a Universal Profile address. See which keys, devices and apps can act on it, what each is allowed to do, and, if it's yours, what needs your attention.**

UP Health is a read-only diagnostic tool for [LUKSO](https://lukso.network) Universal Profiles. It reads a profile's on-chain permission data (LSP6 Key Manager) and translates it into a plain-language breakdown of who controls the profile, what each controller can actually do, and whether anything about the current setup looks risky, stale, or misconfigured.

It doesn't manage, edit, or fix anything — it diagnoses. For remediation, it links out to the existing [LSP6 permission manager](https://permissioncontrol.app) already available in the LUKSO ecosystem, and to [UP Authorize](https://authorize.universalprofile.cloud/authorize) for removing controllers tied to LUKSO's November 2026 recovery incident.

🔗 **Live:** [up-health.zero-prestige.workers.dev](https://up-health.zero-prestige.workers.dev)
🧩 Also works as a **Mini-App** on [Universal Everything Grid](https://universaleverything.io) — add `https://up-health.zero-prestige.workers.dev` to your Grid.

---

## What it does

- **Plain-language permission breakdown** — every controller's raw LSP6 bitfield decoded into readable statements ("can transfer LYX," "can call external contracts"), not technical jargon.
- **Risk flags**, shown only to a profile's verified owner:
  - A controller can both govern permissions (add controllers / edit permissions) *and* move funds or make arbitrary calls
  - No recovery path — the profile has exactly one controller
  - A configured automatic-reaction contract (Universal Receiver Delegate) doesn't implement the interface it's supposed to
  - The profile has zero controllers
  - The profile's owner isn't actually a genuine LSP6 Key Manager — meaning none of its permission data is actually being enforced
  - A controller can add new controllers (`ADDCONTROLLER` / `EDITPERMISSIONS`) without any power to move funds. This is a normal shape for a recovery controller, so it's a prompt to check you recognize and trust it, not a fault
  - A controller from LUKSO's [November 2026 email-recovery incident](https://medium.com/lukso/post-mortem-security-incident-in-the-email-based-recovery-system-029f6f241e2b) is on the profile. UP Health checks the 11 addresses LUKSO published (the attacker key and ten `recovery-up` profiles) by reading their permission keys directly, since the attacker key can be missing from a profile's controller list. It separates a controller that still holds permissions from one that's only left in the list with none. It checks only those addresses and isn't a general safety check
- **Restriction visibility** — surfaces when a "powerful" permission (like `CALL` or `SETDATA`) is actually inert because nothing is allow-listed for it
- **Contract vs. wallet detection** for every controller, shown to everyone
- **Last-activity / staleness** per controller, shown only to the verified owner
- **Vault support** — LSP9 Vaults work identically to Profiles, using the same underlying data model
- **Works in two contexts**: as a standalone site, and embedded as a Mini-App inside a user's Grid, with wallet connection handled appropriately in each

## Identity-matched access, not wallet-gating

This is the core design principle, and it's stricter than typical "connect wallet to unlock" patterns:

- **Anyone**, without connecting anything, can see: basic profile info, the plain-language permission breakdown, contract-vs-wallet detection, restriction data, and whether automatic reaction code is configured.
- **Only the verified owner** — someone whose connected wallet address matches the profile being viewed — sees risk flags, staleness data, and next-step guidance.

Looking up someone else's profile, connected or not, never surfaces risk framing about it. The gate checks for a match between the connected identity and the profile being examined, not merely the presence of a connection. This means the tool can't be used as a public vulnerability-disclosure mechanism against a stranger's profile.

## Why it exists

LSP6 permissions are stored on-chain as bitfields. Tools like [permissioncontrol.app](https://permissioncontrol.app) already show them in readable form and let you change them. What was missing is the step in between: reading a profile as a whole and saying what its setup adds up to.

A list of controllers can each look reasonable and still add up to something risky. Several controllers that can each add controllers *and* spend funds are several separate ways to take a profile, and no single controller card shows that. LUKSO's November 2026 email-recovery incident worked through a controller that was allowed to add controllers. UP Health reads across the whole list and flags those combinations, along with missing recovery paths, a misconfigured receiver delegate, and controllers that have gone quiet.

It's the diagnose step. Fixing things stays with the tools built for it.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) + TypeScript + Tailwind v4
- [Cloudflare Workers](https://workers.cloudflare.com/) for production hosting, with [OpenNext](https://opennext.js.org/cloudflare) adapting Next.js for the Workers runtime
- [viem](https://viem.sh) for on-chain reads, [@erc725/erc725.js](https://github.com/lukso-network/tools-erc725js) for LSP6/LSP3 decoding with LUKSO's official schemas
- [wagmi](https://wagmi.sh) + [RainbowKit](https://www.rainbowkit.com) for standalone wallet connection (including WalletConnect, for UP Mobile)
- [@lukso/up-provider](https://www.npmjs.com/package/@lukso/up-provider) for Grid-embedded Mini-App context and one-click connection
- [Vitest](https://vitest.dev) for testing
- No database or separate application backend — every diagnostic result is read live from the chain at lookup time

## Getting started

```bash
git clone https://github.com/MikkyPrestige/up-health.git
cd up-health
npx --yes npm@11.19.1 ci
```

Copy `.env.example` to `.env.local` and adjust the values for your local setup. The app has defaults for the LUKSO RPC, chain ID, Blockscout API and IPFS gateway. A real Reown/WalletConnect Project ID is needed for WalletConnect and UP Mobile; the injected desktop-wallet path still works without one.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Testing

```bash
npm test          # run once
npm run test:watch
```

Vitest covers pure logic including risk-flag evaluation, permission decoding and categorization, identity matching, and summary generation. The unit-test suite does not replace checking live-chain behavior against real profiles.

### Build and preview

```bash
npm run build     # Next.js production build
npm run lint
npm run preview   # OpenNext Cloudflare build + local Worker preview
```

`npm run preview` validates the Cloudflare-specific OpenNext output, not just the standard Next.js build.

### Deploying to Cloudflare

Production is hosted on Cloudflare Workers. The Worker is named `up-health`; its deployment settings and runtime bindings are defined in `wrangler.jsonc`, while the OpenNext adapter is configured in `open-next.config.ts`.

For a manual deployment, authenticate Wrangler with your Cloudflare account and run:

```bash
npx wrangler login
npm run deploy
```

`npm run deploy` builds the OpenNext Worker and deploys it. Keep the public environment values used by the app aligned between your local `.env.local` setup and the Cloudflare build/Worker configuration. Variables prefixed with `NEXT_PUBLIC_` are public and must not contain secrets.

## Scope

- **Network:** LUKSO Mainnet only.
- **Read-only.** No transactions are ever sent, no permissions are ever edited from within the tool.
- Not yet built: true multisig-pattern recognition (beyond basic contract-vs-wallet detection), ecosystem-wide baseline comparisons, and historical permission tracking over time. Multisig-as-controller is already real and used in LUKSO's own official recovery infrastructure, so recognizing it is a real future direction, not a dismissed one.

## Contributing

This is currently a solo project. Bug reports and feedback are welcome via [Issues](https://github.com/MikkyPrestige/up-health/issues).