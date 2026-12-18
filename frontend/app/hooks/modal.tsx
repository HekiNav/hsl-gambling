"use client";

import { createContext, useContext, ReactNode, useState, useCallback } from "react";
import { useSession } from "./session";
import { Modal } from "../components/modal";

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
      <Modal open={open} onClose={() => setOpen(false)}>{content}</Modal>
    </ModalContext.Provider>
  );
}

export function useModal() {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  } 
  function openModal(node: ReactNode) {
    context!.setContent(node)
    context!.setOpen(true)
  }
  function closeModal() {
    context!.setOpen(false)
  }

  function openConfiramtion(title: ReactNode, desc: ReactNode, onConfirm: () => void) {
    context!.setContent(<>
      <h1>{title}</h1>
    </>)
    context!.setOpen(true)
  }

  return {
    openModal: useCallback(openModal, [context]),
    closeModal: useCallback(closeModal, [context]),
    openConfirmation: useCallback(openConfiramtion, [context]),
  };
}



