import { drizzle } from 'drizzle-orm/node-postgres';
import relations from "./db/relations.js"
import { config } from "dotenv"
config()

export const db = drizzle(`postgresql://${process.env.POSTGRES_USER}:${process.env.POSTGRES_PASSWORD}@${process.env.POSTGRES_HOST}:${process.env.POSTGRES_PORT}/hsl-gambling`, { relations });
