
import Link from "vinext/shims/link"
import Table from "../components/table"
import { getLeaderboard, LeaderboardItem, LeaderboardTimePeriod } from "../actions/leaderboard"
import { useEffect, useState } from "react"
import { faBusSimple } from "@fortawesome/free-solid-svg-icons"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { useSession } from "../hooks/session"
import Button from "../components/button"

const fallbackData: LeaderboardItem[] = []

export function Leaderboard() {
    const [data, setData] = useState<LeaderboardItem[] | null>(null)
    const [timePeriod, setTimePeriod] = useState<LeaderboardTimePeriod>("all_time")
    const session = useSession()
    useEffect(() => {
        getLeaderboard(timePeriod).then((e) => setData(e))
    }, [timePeriod])

    return <>
        <div className="flex flex-row gap-2">
            <Button onClick={() => setTimePeriod("all_time")} slim className={`w-min border-1 text-md! transition-500 transition-all ${timePeriod == "all_time" ? "bg-blue! text-white! border-transparent" : "border-30 bg-white! text-blue!"}`}>All time</Button>
            {/* <Button onClick={() => setTimePeriod("week")} slim className={`w-min border-1 text-md! transition-500 transition-all ${timePeriod == "week" ? "bg-blue! text-white! border-transparent" : "border-30 bg-white! text-blue!"}`}>This week</Button>
            <Button onClick={() => setTimePeriod("today")} slim className={`w-min border-1 text-md! transition-500 transition-all ${timePeriod == "today" ? "bg-blue! text-white! border-transparent" : "border-30 bg-white! text-blue!"}`}>24 hours</Button> */}
        </div>
        <Table index limit={10} sort header={{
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
    </>
}