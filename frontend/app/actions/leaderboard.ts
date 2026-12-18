"use server"
import getDB from "../lib/db"

export interface LeaderboardItem {
    userId: number,
    username: string,
    winRate: number,
    gamesPlayed: number,
    profit: number
}
export type LeaderboardTimePeriod = "today" | "week" | "all_time"
export async function getLeaderboard(timePeriod: LeaderboardTimePeriod): Promise<LeaderboardItem[]> {
    const db = getDB()
    return (await (async () => {
        if (timePeriod == "all_time") {
            return (await db.query.usersTable.findMany({
                columns: {
                    gamesPlayed: true,
                    userId: true,
                    username: true,
                    gamesWon: true,
                    amountWon: true,
                    amountLost: true
                }
            })).filter(u => Object.entries(u).some(([k,v]) => ["userId", "username"].every(w => w !== k) && v !== 0)).map<LeaderboardItem>(u => ({
                profit: u.amountWon - u.amountLost,
                gamesPlayed: u.gamesPlayed,
                userId: u.userId,
                username: u.username,
                winRate: (u.gamesWon / (u.gamesPlayed || 1))
            }))
        } else {
            // THIS QUERY IS BROKEN!!!
            // ---------------------------------------
            // Somehow this query reads over 100k rows
            // which hits the D1 limit very quickly
            const games = await db.query.raceGameTable.findMany({
                columns: {
                    userId: true,
                    winState: true,
                    gameId: true
                },
                with: {
                    betTransaction: {
                        columns: {
                            amount: true,
                        }
                    },
                    payoutTransaction: {
                        columns: {
                            amount: true,
                        }
                    },
                    user: {
                        columns: {
                            username: true,
                            userId: true
                        }
                    }
                },
                where: {
                    startTime: {
                        gte: new Date(Date.now() - (timePeriod == "today" ? 1 : 7) * 24 * 3600 * 1000)
                    }
                }
            })
            return games.reduce<Map<number, { games: NonNullable<(Omit<typeof games[number], "user">)>[], user: typeof games[number]["user"] }>>((p, { user, ...game }) => {
                if (!p.has(game.userId)) p.set(game.userId, { user: user, games: [] })
                p.get(game.userId)?.games.push(game)
                return p
            }, new Map()).values().map<LeaderboardItem>(({ games, user }) => {
                let profit = 0
                let won = 0
                let played = games.length
                games.forEach(g => {
                    profit -= g.betTransaction?.amount || 0
                    profit += g.payoutTransaction?.amount || 0
                    if (g.winState) won++
                })
                return {
                    gamesPlayed: games.length,
                    profit,
                    winRate: (won / (played || 1)),
                    userId: user?.userId || 0,
                    username: user?.username || ""
                }
            }).toArray()
        }
    })()).sort((a,b) => b.profit - a.profit)
}