"use server"
import { LoginFormState, SignupFormSchema, SignupFormState } from "@/app/lib/defs"
import * as z from 'zod'
import getDB from "../lib/db"
import { usersTable } from "../db/schema"
import * as argon2 from "argon2"
import { getSession } from "../lib/session"
import { redirect } from "next/navigation"

export async function signup(state: SignupFormState, formData: FormData): Promise<SignupFormState> {
    const validatedFields = SignupFormSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
    })

    if (!validatedFields.success) {
        return {
            errors: Object.entries(z.treeifyError(validatedFields.error).properties || {}).reduce((p, [k, v]) => ({ ...p, [k]: v.errors }), {})
        }
    }

    const { email, password } = validatedFields.data

    const hashedPassword = await argon2.hash(password)

    const db = getDB()

    const data = await db
        .insert(usersTable)
        .values({
            email,
            password: hashedPassword
        }).returning()

    const user = data[0]

    if (!user) {
        return {
            message: 'An error occurred while creating your account.',
        }
    }

    const session = await getSession();
    session.userId = user.id;
    session.email = user.email;
    session.role = user.role;
    session.isLoggedIn = true;
    await session.save();
}

export async function login(state: LoginFormState, formData: FormData): Promise<LoginFormState> {
    const validatedFields = SignupFormSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
    })

    if (!validatedFields.success) {
        return {
            errors: Object.entries(z.treeifyError(validatedFields.error).properties || {}).reduce((p, [k, v]) => ({ ...p, [k]: v.errors }), {})
        }
    }

    const { email, password } = validatedFields.data

    const db = getDB()

    const user = await db.query.usersTable.findFirst({
        where: {email}
    })

    if (!user) {
        return {
            message: "Invalid username or password"
        }
    }

    const success = await argon2.verify(user.password, password)

    if (!success) {
        return {
            message: "Invalid username or password"
        }
    }

    const session = await getSession();
    session.userId = user.id;
    session.email = user.email;
    session.role = user.role;
    session.isLoggedIn = true;
    await session.save();
}


export async function logout() {
    const session = await getSession();
    session.destroy();
    redirect("/login");
}