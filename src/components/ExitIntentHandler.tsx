"use client";

import { useEffect, useState } from "react";
import ExitFeedbackModal from "./ExitFeedbackModal";

type Props = {
  user?: { id: string; name: string; email: string } | null;
};

function isTouchDevice() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

export default function ExitIntentHandler({ user }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("editx_exit_feedback_done")) return;
    // Auto popup on mobile was blocking taps (visibility / pagehide). Desktop only.
    if (isTouchDevice()) return;

    const tryShow = () => {
      if (sessionStorage.getItem("editx_exit_feedback_done")) return;
      setShow(true);
    };

    const onMouseOut = (e: MouseEvent) => {
      if (e.clientY <= 8 && e.relatedTarget === null) tryShow();
    };

    document.addEventListener("mouseout", onMouseOut);
    return () => document.removeEventListener("mouseout", onMouseOut);
  }, []);

  if (!show) return null;

  return (
    <ExitFeedbackModal
      userId={user?.id}
      userName={user?.name}
      onClose={() => setShow(false)}
    />
  );
}
