"use client";
import { useEffect, type ReactNode } from "react";

export function Sheet({ open, onClose, title, children, center }: { open: boolean; onClose?: () => void; title?: ReactNode; children: ReactNode; center?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  if (!open) return null;
  return (
    <div className={`backdrop ${center ? "center" : ""}`} onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="sheet" role="dialog" aria-modal>
        {onClose && <button className="x" aria-label="close" onClick={onClose}>✕</button>}
        {title && <h2>{title}</h2>}
        {children}
      </div>
    </div>
  );
}
