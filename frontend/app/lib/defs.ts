import * as z from 'zod'

export const SignupFormSchema = z.object({
    email: z.email({ error: 'Please enter a valid email.' }).trim(),
    username: z
        .string()
        .min(1, { message: "Please provide a username" })
        .max(50, { message: "Username cannot exceed 50 characters" })
        .regex(
            /^[a-zA-Z0-9]+$/,
            "Username must not contain special characters or spaces"
        ).trim(),
    password: z
        .string()
        .min(8, { error: 'Be at least 8 characters long' })
        .regex(/[a-zA-Z]/, { error: 'Contain at least one letter.' })
        .regex(/[0-9]/, { error: 'Contain at least one number.' })
        .regex(/[^a-zA-Z0-9]/, {
            error: 'Contain at least one special character.',
        })
        .trim(),
})

export type Role = "user" | "admin"

export type SignupFormState =
    {
        errors?: {
            email?: string[]
            password?: string[]
            username?: string[]
        }
        message?: string
        payload?: FormData
    }
    | undefined


export const LoginFormSchema = z.object({
    email: z
        .email({ error: 'Please enter a valid email or username.' })
        .trim()
        .or(
            z
                .string()
                .min(1, { message: "Please provide a username" })
                .max(50, { message: "Username cannot exceed 50 characters" })
                .regex(
                    /^[a-zA-Z0-9]+$/,
                    "Username must not contain special characters or spaces"
                ).trim()
        ),
    password: z.string({ error: "Please provide a password" })
})

export const UserEditFormSchema = z.object({
    email: z.email({ error: 'Please enter a valid email.' }).trim().nullable(),
    username: z
        .string()
        .min(1, { message: "Please provide a username" })
        .max(50, { message: "Username cannot exceed 50 characters" })
        .regex(
            /^[a-zA-Z0-9]+$/,
            "Username must not contain special characters or spaces"
        ).trim().nullable(),
    password: z
        .string()
        .min(8, { error: 'Be at least 8 characters long' })
        .regex(/[a-zA-Z]/, { error: 'Contain at least one letter.' })
        .regex(/[0-9]/, { error: 'Contain at least one number.' })
        .regex(/[^a-zA-Z0-9]/, {
            error: 'Contain at least one special character.',
        })
        .trim().nullable(),
})

export type UserEditFormState =
    {
        errors?: {
            email?: string[]
            password?: string[]
            username?: string[]
        }
        message?: string
        payload?: FormData
    }


export type LoginFormState =
    {
        errors?: {
            email?: string[]
            password?: string[],
        }
        message?: string
        payload?: FormData
    }
    | undefined