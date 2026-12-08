import { logout } from "@/app/actions/auth"
import Button from "../components/button"
import { redirect } from "vinext/shims/navigation";

export function LogoutForm() {

  return (
    <form action={logout}>
      <p>Are you sure you want to log out?</p>
      <Button className="mt-8" type="submit">Log out</Button>
      <Button className="mt-8 ml-4 bg-white text-blue! border-30 border-1" onClick={(e) => { e.preventDefault(); redirect("/") }}>Cancel</Button>
    </form>
  )
}