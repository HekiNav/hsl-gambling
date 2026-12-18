"use client"
import { useRouter } from "vinext/shims/navigation"
import { deleteUser } from "../actions/auth"
import Button from "../components/button"
import { useModal } from "../hooks/modal"

export function UserDeleteForm() {
  const {openConfirmation, closeModal} = useModal()
  const router = useRouter()
  return (
    <form action={() => {openConfirmation("User deletion", "Are you sure you want to delete your user? This is not recoverable, your data is deleted immideately", "Delete", () => deleteUser().then(() => {closeModal(); router.refresh()}))}}>
      <p>This is permanent and non-reversible. All of your data will be deleted immideately.</p>
      <div className="flex md:flex-row flex-col gap-4 mt-8">
        <Button className="bg-error" type="submit">Delete user</Button>
      </div>
    </form>
  )
}