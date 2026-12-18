"use client";

import { createContext, useContext, ReactNode, useState, useCallback } from "react";
import { Modal } from "../components/modal";
import Button from "../components/button";

export interface ModalData {
  open: boolean,
  setOpen: (e: boolean) => void,
  content: ReactNode,
  setContent: (e: ReactNode) => void
}

const ModalContext = createContext<ModalData | null>(null);

interface ModalProviderProps {
  children: ReactNode;
}

export function ModalProvider({ children }: ModalProviderProps) {
  const [open, setOpen] = useState<boolean>(false)
  const [content, setContent] = useState<ReactNode>(null)

  return (
    <ModalContext.Provider value={{ open, setOpen, content, setContent }}>
      {children}
      <Modal className="p-4" open={open} onClose={() => setOpen(false)}>{content}</Modal>
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    return {
      openModal: () => {},
      closeModal: () => {},
      openConfirmation: () => {},
    }
    throw new Error("useModal must be used within a ModalProvider");
  }
  function openModal(node: ReactNode) {
    context!.setContent(node)
    context!.setOpen(true)
  }
  function closeModal() {
    context!.setOpen(false)
  }

  function openConfiramtion(title: ReactNode, desc: ReactNode, confirmButton: ReactNode, onConfirm: () => void) {
    context!.setContent(<>
      <h1 className="text-blue text-2xl font-medium">{title}</h1>
      <p className="my-4 w-120">{desc}</p>
      <div className="flex gap-4">
        <Button className="bg-white text-blue! border-30 border-1" onClick={() => context?.setOpen(false)}>Cancel</Button>
        <Button onClick={onConfirm}>{confirmButton}</Button>
      </div>
    </>)
    context!.setOpen(true)
  }

  return {
    openModal: useCallback(openModal, [context]),
    closeModal: useCallback(closeModal, [context]),
    openConfirmation: useCallback(openConfiramtion, [context]),
  };
}



