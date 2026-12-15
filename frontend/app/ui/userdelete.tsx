"use client"
import Button from "../components/button"

export function UserDeleteForm() {

  return (
    <form action={() => {alert("Not implemented")}}>
      <p>This is permanent and non-reversible. All of your data will be deleted immideately.</p>
      <div className="flex md:flex-row flex-col gap-4 mt-8">
        <Button className="bg-error" type="submit">Delete user</Button>
      </div>
    </form>
  )
}