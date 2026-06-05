"use client";
import { useState, useEffect } from "react";

export function useCredits(ip: string) {
  const [credits, setCredits] = useState(0);

  useEffect(() => {
    fetch(`/api/check-credits?ip=${ip}`)
      .then((r) => r.json())
      .then((d) => setCredits(d.credits));
  }, [ip]);

  return { credits, setCredits };
}
