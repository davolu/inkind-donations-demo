"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";

/** Fires a one-time success toast when a page is reached via a flag. */
export function ToastOnMount({ message }: { message: string }) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    toast.success(message);
  }, [message]);
  return null;
}
