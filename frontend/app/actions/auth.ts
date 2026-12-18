"use server"
import { LoginFormSchema, LoginFormState, SignupFormSchema, SignupFormState, UserEditFormSchema, UserEditFormState } from "@/app/lib/defs"
import * as z from 'zod'
import getDB from "../lib/db"
import { usersTable } from "../db/schema"
import * as crypto from "node:crypto"
import { getSession } from "../lib/session"
import { redirect } from "next/navigation"
import { eq } from "drizzle-orm"
import { executeTransaction } from "../lib/transaction"

export async function signup(state: SignupFormState, formData: FormData): Promise<SignupFormState> {
    const validatedFields = SignupFormSchema.safeParse({
        email: formData.get('email'),
        password: formData.get('password'),
        username: formData.get('username')
    })

    if (!validatedFields.success) {
        return {
            errors: Object.entries(z.treeifyError(validatedFields.error).properties || {}).reduce((p, [k, v]) => ({ ...p, [k]: v.errors }), {}),
            payload: formData
        }
    }

    const { email, password, username } = validatedFields.data


    const db = getDB()


    const existingUser = await db.query.usersTable.findFirst({
        where: {
            OR: [
                { email: email },
                { username: username }
            ]
        }
    })

    if (existingUser?.email == email) {
        return {
            errors: {
                email: ["Email is already in use"],
            },
            payload: formData
        }
    } else if (existingUser?.username == username) {
        return {
            errors: {
                username: ["Username is taken"],
            },
            payload: formData
        }
    }

    const hashedPassword = await hash(password)

    const data = await db
        .insert(usersTable)
        .values({
            email,
            password: hashedPassword,
            username
        }).returning()

    const user = data[0]

    if (!user) {
        return {
            message: 'An error occurred while creating your account.',
        }
    }
    await executeTransaction({
        amount: 500,
        type: "initial_balance",
        toUserId: user.userId
    })

    const session = await getSession();
    session.userId = user.userId;
    session.email = user.email;
    session.role = user.role;
    session.username = user.username;
    session.isLoggedIn = true;
    await session.save();
    redirect("/")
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
        where: {
            OR: [{ email: email }, { username: email }]
        }
    })


    if (!user) {
        formData.delete("password")
        return {
            message: "Invalid username or password",
            payload: formData
        }
    }

    const success = await verify(password, user.password)

    if (!success) {
        formData.delete("password")
        return {
            message: "Invalid username or password",
            payload: formData
        }
    }

    const session = await getSession();
    session.userId = user.userId;
    session.email = user.email;
    session.role = user.role;
    session.username = user.username;
    session.isLoggedIn = true;
    await session.save();
    redirect("/login/");
}


export async function editUser(state: UserEditFormState, formData: FormData): Promise<UserEditFormState> {

    const session = await getSession()
    if (!session.isLoggedIn) return {
        message: "Not logged in"
    }

    const validatedFields = UserEditFormSchema.safeParse({
        email: formData.get('email') || null,
        password: formData.get('password') || null,
        username: formData.get('username') || null,
    })

    if (!validatedFields.success) {
        return {
            errors: Object.entries(z.treeifyError(validatedFields.error).properties || {}).reduce((p, [k, v]) => ({ ...p, [k]: v.errors }), {}),
            payload: formData,
        }
    }

    const { email, password, username } = validatedFields.data
    if (!email && !username && !password) return { message: "Nothing to update" }

    const db = getDB()
    const existingUser = await db.query.usersTable.findFirst({
        where: {
            OR: [
                email ? { email: email } : {},
                username ? { username: username } : {}
            ],
            userId: { ne: session.userId }
        }
    })
    if (existingUser?.email == email && email) {
        return {
            errors: {
                email: ["Email is already in use"],
            },
            payload: formData,
        }
    } else if (existingUser?.username == username) {
        return {
            errors: {
                username: ["Username is taken"],
            },
            payload: formData,
        }
    }

    const hashedPassword = password && await hash(password)

    const [new_user] = await db.update(usersTable)
        .set({
            email: (session.email !== email && email) || undefined,
            username: (session.username !== username && username) || undefined,
            password: hashedPassword || undefined
        })
        .where(eq(usersTable.userId, session.userId!))
        .returning()

    session.userId = new_user.userId;
    session.email = new_user.email;
    session.role = new_user.role;
    session.username = new_user.username;
    session.isLoggedIn = true;
    await session.save();
    return {
        message: "Updated successfully"
    }
}


export async function logout() {
    const session = await getSession();
    session.destroy();
    redirect("/login/");
}

export async function deleteUser() {
    const session = await getSession();
    if (!session.isLoggedIn) return {
        message: "Not logged in"
    }
    const db = getDB()
    await db
        .delete(usersTable)
        .where(eq(usersTable.userId, session.userId!))
    session.destroy();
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

async function verify(password: string, hash: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
        const [salt, key] = hash.split(":")
        crypto.scrypt(password, salt, 64, (err, derivedKey) => {
            if (err) reject(err);
            resolve(key == derivedKey.toString('hex'))
        });
    })
}
