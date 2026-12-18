import Card, { CardProps } from "./card";

export interface ModalProps extends CardProps {
    open?: boolean,
    onClose?: () => void
}
export function Modal(props: ModalProps) {
    const { open, onClose, ...cardProps } = props
    return <div onClick={() => onClose && onClose()} hidden={!open} className="bg-[#fff8] absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center">
        <Card {...cardProps}></Card>
    </div>
}