import { HTMLProps, PropsWithChildren } from "react";
import Card from "./card";

export default function PageCard(props: PropsWithChildren & HTMLProps<HTMLDivElement>) {
    const {children, className ,...otherProps} = props
    return <Card {...otherProps} className={`my-8 md:my-16 w-8/10 max-w-160 mx-auto rounded-3xl p-8 md:px-16 md:py-14 ${className}`}>
        {children}
    </Card>
}