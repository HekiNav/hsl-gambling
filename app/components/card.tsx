import { HTMLProps, PropsWithChildren } from "react";

export default function Card(props: PropsWithChildren & HTMLProps<HTMLDivElement>) {
    const {children, className ,...otherProps} = props
    return <div {...otherProps} className={`rounded-xl p-4 shadow bg-white ${className}`}>
        {children}
    </div>
}