import { drizzle, DrizzleD1Database } from 'drizzle-orm/d1';
import relations from "@/app/db/relations";
import { env } from 'cloudflare:workers';


export interface Env {
    DATABASE: D1Database;
}
let db: DrizzleD1Database<typeof relations> | null = null

export default function getDB() {
    if (!db) {
        db = drizzle(env.DATABASE, {relations});
    }
    return db
};
