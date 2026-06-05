"use client";
import { useState } from "react";

export function useGenerate() {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  const generate = async (prompt: string, style: string, ratio: string) => {
    setLoading(true);
    const res = await fetch("/api/generate", {
      method: "POST",
      body: JSON.stringify({ prompt, style, ratio }),
    });
    const data = await res.json();
    setImageUrl(data.imageUrl ?? "");
    setLoading(false);
  };

  return { loading, imageUrl, generate };
}
