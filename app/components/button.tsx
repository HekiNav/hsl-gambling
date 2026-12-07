import { HTMLProps, PropsWithChildren } from "react";

export default function Button(props: PropsWithChildren & HTMLProps<HTMLButtonElement> & {slim?: boolean}) {
    const {children, slim, type, className ,...otherProps} = props
    return <button type={type as "button" | "submit" | "reset"} {...otherProps} className={`font-round font-medium min-w-40 text-xl bg-blue text-white rounded-full cursor-pointer ${slim ? "py-1 px-4" : "py-2 px-4"} ${className}`}>
        {children}
    </button>
}