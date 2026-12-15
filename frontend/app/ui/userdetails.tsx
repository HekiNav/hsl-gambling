import { PlainUser, User } from "../db/schema";

export default function UserDetails({ data }: { data: PlainUser }) {
    return <>
        <h2 className="text-g font-medium text-2xl font-round mb-2 text-blue">{data.username}</h2>
        User created on {new Date(data.createdAt || Date.now()).toLocaleDateString()}
    </>
}