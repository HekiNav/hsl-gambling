# Hsl Gambling Backend

Backend for the HSL Gambling project. responsible for:
1. Collecting HSL MQTT Data
2. Optimizing data, especially shapes
3. Serving collected trips
4. Generating race pairs (or groups of 3,4 or 5) for the frontend

API Docs are in [API.md](./API.md)
## Usage

### Dev

1. Set up .env file according to the template
2. Build db container `docker compose up db`
3. Initialize db `pnpm drizzle-kit generate` & `pnpm drizzle-kit migrate`
4. Run dev server `pnpm run dev`

### Prod

Complete the setup steps in the dev section before running prod

1. Start db and server `docker compose up`