"use client"
import { ReactNode, useState } from "react"

export interface HeaderCell {content: ReactNode, sortable?: boolean}

export interface BodyCell {sortKey?: number | string | null, content: ReactNode}

export default function Table<T extends string>({ header, rows, sort = false }: { header: Record<T, HeaderCell>, rows: Record<T, BodyCell>[], sort?: boolean | "asc" | "desc" }) {
    const [sorted, setSorted] = useState<[T, "asc" | "desc"] | null>(null)
    return <table>
        <thead>
            <tr>{(Object.entries(header) as [T, HeaderCell][]).map(([id, {content, sortable = true}], i) => <td key={i} onClick={() => {
                if (sort === false) return
                if (sorted && sorted[0] == id) setSorted([id, sort === true ? (sorted[1] == "asc" ? "desc" : "asc") : sort])
                else setSorted([id, sort === true ? "desc" : sort])
            }}>
                {content}
            </td>)}</tr>
        </thead>
        <tbody>
            {rows.map((r, i) => <tr key={i}>
                {(Object.entries(r) as [T, BodyCell][]).map(([id, {content}], j) => <td key={j} data-id={id}>
                    {content === null ? "-" : content}
                </td>)}
            </tr>)}
        </tbody>
    </table>
}