"use client"
import { editUser } from "@/app/actions/auth"
import Button from "../components/button"
import { redirect } from "vinext/shims/navigation";
import { useActionState } from "react";
import { UserEditFormState } from "../lib/defs";
import Input from "../components/input";
import { SessionData } from "../lib/session";
import { User } from "../db/schema";

export function UserEditForm({ data }: { data: User }) {
  const [state, formAction, pending] = useActionState<UserEditFormState, FormData>(editUser, { message: "" })

  return (
    <form action={formAction}>
      <p className="text-error">WARNING: All changes made in this menu are permanent. Do not change your email to an inaccessible address.</p>
      <div className="mt-4">
        <Input label="Change email" id="email" defaultValue={state?.payload?.get("email") as string | undefined} placeholder={data.email} autoComplete="off" name="email" type="email" />
        <p className="text-error">{state?.errors?.email?.join(", ")}</p>
      </div>
      <div className="mt-4">
        <Input label="Change username" id="username" defaultValue={state?.payload?.get("username") as string | undefined} placeholder={data.username} autoComplete="off" name="username" type="username" />
        <p className="text-error">{state?.errors?.username?.join(", ")}</p>
      </div>
      <div className="mt-4">
        <Input label="Change password" id="password" defaultValue={state?.payload?.get("password") as string | undefined} autoComplete="off" name="password" type="password" />
        {state?.errors?.password && <div className="text-error">
          The password has to:
          <ul className="list-disc ml-4">
            {state?.errors?.password?.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>}
      </div>
      <p className="mt-4">{state?.message}</p>
      <Button className="mt-4" loading={pending} type="submit">Save</Button>
    </form>
  )
}