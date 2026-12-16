
import Link from "vinext/shims/link"
import Table from "../components/table"
import { getLeaderboard, LeaderboardItem, LeaderboardTimePeriod } from "../actions/leaderboard"
import { useEffect, useState } from "react"

const fallbackData: LeaderboardItem[] = []

export function Leaderboard({ timePeriod }: { timePeriod: LeaderboardTimePeriod }) {
    const [data, setData] = useState<LeaderboardItem[] | null>(null)
    useEffect(() => {
        if (!data) getLeaderboard(timePeriod).then((e) => setData(e))
    })
console.log(data)
     
    return <Table header={{
        user: { content: "User" },
        profit: { content: "Profit" },
        gamesPlayed: { content: "Games played" },
        winRate: { content: "Win rate" }
    }}
        rows={(data || fallbackData).map(({ userId, username, gamesPlayed, profit, winRate }) => ({
            user: {content: <Link href={`/user/${userId}/`}>{username}</Link>},
            profit: {content: profit},
            gamesPlayed: {content: gamesPlayed},
            winRate: {content: <>{Math.round(winRate*100)}%</>},
        }))} />
}