"use client"
import { useState } from "react";
import Button from "../components/button";
import Card from "../components/card";
import Input from "../components/input";
import { User } from "../db/schema";
import UserDetails from "../ui/userdetails";
import { executeTransaction } from "../lib/transaction";
import { useRouter } from "vinext/shims/navigation";
import Link from "vinext/shims/link";

export function AdminUser({ user }: { user: User }) {
    const [grantValue, setGrantValue] = useState<number>(500)
    const router = useRouter()
    return <Card className="w-120 p-4">
        <UserDetails data={user}></UserDetails>
        <Link href={`/user/${user.userId}/transactions/`}><Button className="min-w-min! mt-4">View transactions</Button></Link>
        <div className="px-4 pt-2 pb-4 my-4 rounded-2xl bg-blue">
            <h2 className="text-white font-medium text-xl mb-2">Grant tokens to user</h2>
            <p className="text-white font-medium text-xl mb-2">Current balance: {user.balance}</p>
            <div className="w-full flex gap-4">
                <Input id="grant_amount" value={grantValue} onChange={(e) => setGrantValue(e.target.valueAsNumber)} type="number" className="bg-white rounded-full border-0! text-xl w-40 px-4"></Input>
                <Button className="shrink grow min-w-min! bg-white text-blue!" onClick={() => {
                    executeTransaction({
                        toUserId: user.userId,
                        amount: grantValue,
                        type: "admin_grant"
                    })
                    router.replace("/admin")
                }}>Grant</Button>
                <Button className="shrink grow min-w-min! bg-white text-blue!" onClick={() => {
                    executeTransaction({
                        toUserId: user.userId,
                        amount: -grantValue,
                        type: "admin_grant"
                    })
                    router.replace("/admin")
                }}>Take</Button>
            </div>
        </div>

    </Card>
}