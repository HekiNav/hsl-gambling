import { logout } from "@/app/actions/auth"
import Button from "../components/button"
import { redirect } from "vinext/shims/navigation";

export function LogoutForm() {

  return (
    <form action={logout}>
      <p>Are you sure you want to log out?</p>
      <div className="flex md:flex-row flex-col gap-4 mt-8">
        <Button className="" type="submit">Log out</Button>
        <Button className="bg-white text-blue! border-30 border-1" onClick={(e) => { e.preventDefault(); redirect("/") }}>Cancel</Button>
      </div>
    </form>
  )
}