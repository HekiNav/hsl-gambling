
import Link from "vinext/shims/link"
import Table from "../components/table"
import { getLeaderboard, LeaderboardItem, LeaderboardTimePeriod } from "../actions/leaderboard"
import { useEffect, useState } from "react"
import { faBusSimple } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { useSession } from "../hooks/session"

const fallbackData: LeaderboardItem[] = []

export function Leaderboard({ timePeriod }: { timePeriod: LeaderboardTimePeriod }) {
    const [data, setData] = useState<LeaderboardItem[] | null>(null)
    const session = useSession()
    useEffect(() => {
        if (!data) getLeaderboard(timePeriod).then((e) => setData(e))
    })

    return <Table index limit={10} sort header={{
        user: { content: "User", sortable: false },
        profit: { content: "Profit" },
        gamesPlayed: { content: "Games played" },
        winRate: { content: "Win rate" }
    }}
        rows={(data || fallbackData).map(({ userId, username, gamesPlayed, profit, winRate }) => ({
            user: { content: <Link className={`font-medium ${userId == session.userId ? "text-blue!" : "text-80!"} truncate max-w-30 block`} href={`/user/${userId}/`}>{username}{userId == session.userId && " (you)"}</Link>, sortKey: username },
            profit: { content: <><span className="text-blue">{profit}</span><FontAwesomeIcon className="text-blue" size="sm" icon={faBusSimple}></FontAwesomeIcon></>, sortKey: profit },
            gamesPlayed: { content: gamesPlayed },
            winRate: { content: <>{Math.round(winRate * 100)}%</>, sortKey: winRate },
        }))} />
}