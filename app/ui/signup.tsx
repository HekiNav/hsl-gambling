import { signup } from "@/app/actions/auth"
import { useActionState } from "react"
import { SignupFormState } from "../lib/defs"

export function SignupForm() {

  const [state, formAction, pending] = useActionState<SignupFormState, FormData>(signup, {message: ""})

  return (
    <form action={formAction}>
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" placeholder="Email" />
        <p>{state?.errors?.email}</p>
      </div>
      <div>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" />
        <p>{state?.errors?.password}</p>
      </div>
        <p>{state?.message}</p>
      <button disabled={pending} type="submit">Sign Up</button>
    </form>
  )
}