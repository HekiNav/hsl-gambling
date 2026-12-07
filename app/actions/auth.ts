"use server"
import { LoginFormSchema, LoginFormState, SignupFormSchema, SignupFormState } from "@/app/lib/defs"
import * as z from 'zod'
import getDB from "../lib/db"
import { usersTable } from "../db/schema"
import * as crypto from "node:crypto"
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

    const hashedPassword = await hash(password)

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
    const validatedFields = LoginFormSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
    })

    if (!validatedFields.success) {
        return {
            errors: Object.entries(z.treeifyError(validatedFields.error).properties || {}).reduce((p, [k, v]) => ({ ...p, [k]: v.errors }), {}),
            payload: formData
        }
    }

    const { email, password } = validatedFields.data

    const db = getDB()

    const user = await db.query.usersTable.findFirst({
        where: {email}
    })

    if (!user) {
        formData.delete("password")
        return {
            message: "Invalid username or password",
            payload: formData
        }
    }

    const success = await verify(user.password, password)

    if (!success) {
        formData.delete("password")
        return {
            message: "Invalid username or password",
            payload: formData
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


async function hash(password: string): Promise<string> {
    return new Promise((resolve, reject) => {
        const salt = crypto.randomBytes(16).toString("hex")
        crypto.scrypt(password, salt, 64, (err, derivedKey) => {
            if (err) reject(err);
            resolve(salt + ":" + derivedKey.toString('hex'))
        });
    })
}

async function verify(password: string, hash: string) {
    return new Promise((resolve, reject) => {
        const [salt, key] = hash.split(":")
        crypto.scrypt(password, salt, 64, (err, derivedKey) => {
            if (err) reject(err);
            resolve(key == derivedKey.toString('hex'))
        });
    })
}
