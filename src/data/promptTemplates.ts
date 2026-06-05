export type PromptTemplate = {
  label: string;
  emoji: string;
  prompt: string;
  style: string;
  ratio?: string;
};

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    label: "Anime Hero",
    emoji: "⚔️",
    prompt: "brave anime warrior standing on a cliff at sunset, dynamic pose, wind in hair",
    style: "Anime",
    ratio: "9:16",
  },
  {
    label: "Cyber City",
    emoji: "🌃",
    prompt: "futuristic cyberpunk city street at night, neon signs, rain reflections, cinematic",
    style: "Cyberpunk",
    ratio: "16:9",
  },
  {
    label: "3D Mascot",
    emoji: "🧸",
    prompt: "cute 3D cartoon mascot character, big eyes, soft lighting, Pixar style",
    style: "3D",
    ratio: "1:1",
  },
  {
    label: "Realistic Portrait",
    emoji: "📸",
    prompt: "professional headshot portrait, natural lighting, shallow depth of field, 85mm lens",
    style: "Realistic",
    ratio: "1:1",
  },
  {
    label: "Watercolor Dream",
    emoji: "🎨",
    prompt: "peaceful mountain lake at dawn, watercolor painting, soft pastel colors",
    style: "Watercolor",
    ratio: "16:9",
  },
  {
    label: "Meme Background",
    emoji: "😂",
    prompt: "funny exaggerated reaction face, simple background, high contrast, meme worthy",
    style: "Realistic",
    ratio: "1:1",
  },
  {
    label: "Wallpaper",
    emoji: "🖼️",
    prompt: "epic space nebula with planets, vibrant colors, 8k wallpaper, ultra wide",
    style: "Cyberpunk",
    ratio: "16:9",
  },
  {
    label: "Product Shot",
    emoji: "✨",
    prompt: "luxury product on marble surface, studio lighting, clean minimal background",
    style: "Realistic",
    ratio: "1:1",
  },
];
