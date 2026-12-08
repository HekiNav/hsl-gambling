import { signup } from "@/app/actions/auth"
import { useActionState } from "react"
import { SignupFormState } from "../lib/defs"
import Input from "../components/input"
import Button from "../components/button"

export function SignupForm() {

  const [state, formAction, pending] = useActionState<SignupFormState, FormData>(signup, { message: "" })

  return (
    <form action={formAction}>
      <div className="mt-4">
        <Input label="Email" id="email" defaultValue={state?.payload?.get("email") as string | undefined} autoComplete="email" name="email" type="email" />
        <p className="text-error">{state?.errors?.email?.join(", ")}</p>
      </div>
      <div className="mt-4">
        <Input label="Username" id="username" defaultValue={state?.payload?.get("username") as string | undefined} autoComplete="username" name="username" type="username" />
        <p className="text-error">{state?.errors?.username?.join(", ")}</p>
      </div>
      <div className="mt-4">
        <Input label="Password" id="password" defaultValue={state?.payload?.get("password") as string | undefined} name="password" type="password" />
        {state?.errors?.password && <div className="text-error">
          The password has to:
          <ul className="list-disc ml-4">
            {state?.errors?.password?.map((s, i) => <li key={i}>{s}</li>)}
          </ul>
        </div>}
      </div>
      <p className="mt-4">{state?.message}</p>
      <Button className="mt-4" loading={pending} type="submit">Sign up</Button>
    </form>
  )
}