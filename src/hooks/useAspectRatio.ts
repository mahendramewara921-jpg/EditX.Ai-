"use client";
import { useState } from "react";
import { AspectRatio, aspectRatios } from "@/lib/aspectRatio";

export function useAspectRatio() {
  const [ratio, setRatio] = useState<AspectRatio>("1:1");
  return { ratio, setRatio, aspectRatios };
}
