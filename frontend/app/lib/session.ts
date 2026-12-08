import { getIronSession } from "iron-session";
import { cookies } from "next/headers"
import { ironConfig } from "./config";
import { Role } from "./defs";

export interface SessionData {
    userId?: number;
    email?: string;
    role?: Role;
    isLoggedIn: boolean;
    username?: string;
}

export async function getSession() {
    const session = await getIronSession<SessionData>(
        await cookies(),
        ironConfig
    );

    if (!session.isLoggedIn) {
        session.isLoggedIn = false;
    }

    return session;
}

export async function getPlainSession() {
    const { email, isLoggedIn, role, userId, username } = await getSession()
    return { email, isLoggedIn: isLoggedIn || false, role, userId, username }
}