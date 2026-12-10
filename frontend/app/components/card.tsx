import { HTMLProps, PropsWithChildren, ReactNode } from "react";

export default function Card(props: PropsWithChildren & HTMLProps<HTMLDivElement> & { header?: ReactNode }) {
    const { children, className, header, ...otherProps } = props
    return <div {...otherProps} className={`rounded-xl shadow-lg border-10 border-1 bg-white overflow-hidden flex flex-col ${className}`}>
        {header && <div className="w-full bg-blue text-white font-round text-xl font-medium p-4 pb-3">{header}</div>}
        <div className="p-4 grow flex flex-col">
            {children}
        </div>
    </div>
}