# HSL Gambling Frontend

A full stack react app built with Vinext. Uses data from Digitransit and from the backend in `../backend`

## Features
- User login and user editing
- Profiles and statistics
- Transaction logging and transaction history view
- Trip race game
    - User bets on one of the trips
    - The user can watch as the trips race
    - Up to 4 trips
- Daily bonuses

## Usage

1. Make sure to fill out .dev.vars and .env according to their templates
2. Initialize db `pnpm drizzle-kit generate` & `pnpm drizzle-kit migrate`

- `pnpm run dev` starts the vinext dev server.
- `pnpm run build` builds the Cloudflare Worker output.
- `pnpm run start` previews the built Worker locally.
- `pnpm run deploy` deploys the Cloudflare Worker.

