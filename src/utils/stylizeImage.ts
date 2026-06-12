type Rgb = [number, number, number];

const STYLE_LABELS: Record<string, string> = {
  Anime: "Anime",
  "3D": "3D",
  Cyberpunk: "Cyberpunk",
  Realistic: "Realistic",
  Watercolor: "Watercolor",
};

function clamp(v: number) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h, s, l];
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  if (s === 0) {
    const v = clamp(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    clamp(hue2rgb(p, q, h + 1 / 3) * 255),
    clamp(hue2rgb(p, q, h) * 255),
    clamp(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

function posterize(v: number, levels: number) {
  const step = 255 / (levels - 1);
  return clamp(Math.round(v / step) * step);
}

function stylizePixel(style: string, r: number, g: number, b: number, x: number, y: number, w: number): Rgb {
  const [h, s, l] = rgbToHsl(r, g, b);

  switch (style) {
    case "Anime": {
      let nr = posterize(r, 6);
      let ng = posterize(g, 6);
      let nb = posterize(b, 6);
      const sat = 1.45;
      nr = clamp(mix(nr, 255, 0) * sat);
      ng = clamp(ng * sat);
      nb = clamp(nb * 0.92);
      return [nr, ng, nb];
    }
    case "3D": {
      const boost = l < 0.5 ? 0.85 : 1.15;
      return [
        clamp(r * boost + 18),
        clamp(g * boost + 12),
        clamp(b * boost + 28),
      ];
    }
    case "Cyberpunk": {
      const [nr, ng, nb] = hslToRgb((h + 0.58) % 1, Math.min(1, s * 1.6), mix(l, 0.45, 0.35));
      return [clamp(nr * 1.1), clamp(ng * 0.75), clamp(nb * 1.25)];
    }
    case "Watercolor": {
      const soft = 0.65;
      return [
        clamp(mix(r, 245, soft * 0.15)),
        clamp(mix(g, 240, soft * 0.12)),
        clamp(mix(b, 250, soft * 0.1)),
      ];
    }
    case "Realistic":
    default: {
      return [
        clamp(r * 1.08 + 5),
        clamp(g * 1.06 + 4),
        clamp(b * 1.04 + 3),
      ];
    }
  }
}

function drawVignette(ctx: CanvasRenderingContext2D, w: number, h: number, strength: number) {
  const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.75);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawTint(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, alpha: number) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
}

export function stylizeImageData(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  style: string,
) {
  const imageData = ctx.getImageData(0, 0, w, h);
  const d = imageData.data;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const [nr, ng, nb] = stylizePixel(style, d[i], d[i + 1], d[i + 2], x, y, w);
      d[i] = nr;
      d[i + 1] = ng;
      d[i + 2] = nb;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  if (style === "Cyberpunk") {
    drawTint(ctx, w, h, "#7c3aed", 0.12);
    drawTint(ctx, w, h, "#06b6d4", 0.08);
    drawVignette(ctx, w, h, 0.35);
  }
  if (style === "Watercolor") {
    ctx.filter = "blur(1.2px)";
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.filter = "none";
    drawTint(ctx, w, h, "#fef3c7", 0.06);
  }
  if (style === "Anime") {
    drawTint(ctx, w, h, "#fce7f3", 0.05);
  }
}

export async function stylizeImage(
  imageSrc: string,
  style: string,
): Promise<string> {
  const label = STYLE_LABELS[style] ? style : "Realistic";

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const max = 768;
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (w > max || h > max) {
        const scale = max / Math.max(w, h);
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas not supported"));
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);
      stylizeImageData(ctx, w, h, label);
      resolve(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = imageSrc;
  });
}
