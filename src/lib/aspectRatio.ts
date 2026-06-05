export const aspectRatios = ["1:1", "16:9", "9:16", "4:3"] as const;
export type AspectRatio = typeof aspectRatios[number];
