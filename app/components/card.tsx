import { HTMLProps, PropsWithChildren } from "react";

export default function Card(props: PropsWithChildren & HTMLProps<HTMLDivElement>) {
    const {children, className ,...otherProps} = props
    return <div {...otherProps} className={`rounded-xl p-4 shadow-lg border-10 border-1 bg-white ${className}`}>
        {children}
    </div>
}