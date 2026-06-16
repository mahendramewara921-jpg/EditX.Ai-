"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDebouncedCallback } from "@/lib/useDebouncedCallback";

export type MemeLayerId = "top" | "bottom";

type LayerState = {
  pos: { x: number; y: number };
  rotation: number;
  color: string;
};

type MemeEditorProps = {
  imageUrl: string;
  topText: string;
  bottomText: string;
  onRendered: (dataUrl: string) => void;
};

const DEFAULT_COLOR = "#ffffff";
const MAX_EXPORT_SIZE = 1024;

const COLOR_PRESETS = [
  { name: "White", value: "#ffffff" },
  { name: "Black", value: "#000000" },
  { name: "Yellow", value: "#FFE135" },
  { name: "Red", value: "#FF3333" },
  { name: "Cyan", value: "#00E5FF" },
  { name: "Lime", value: "#ADFF2F" },
  { name: "Pink", value: "#FF69B4" },
  { name: "Orange", value: "#FF8C00" },
];

const DEFAULT_LAYERS: Record<MemeLayerId, LayerState> = {
  top: { pos: { x: 50, y: 12 }, rotation: 0, color: DEFAULT_COLOR },
  bottom: { pos: { x: 50, y: 88 }, rotation: 0, color: DEFAULT_COLOR },
};

function drawMemeText(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  rotation: number,
  fontSize: number,
  fillColor: string
) {
  ctx.font = `bold ${fontSize}px Impact, Arial Black, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = Math.max(2, Math.floor(fontSize / 8));

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.strokeText(label, 0, 0);
  ctx.fillText(label, 0, 0);
  ctx.restore();
}

function overlayTextStyle(
  fontScale: number,
  rotation: number,
  pos: { x: number; y: number },
  color: string,
  lite: boolean
) {
  return {
    left: `${pos.x}%`,
    top: `${pos.y}%`,
    transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
    fontFamily: "Impact, Arial Black, Arial, sans-serif",
    fontWeight: 700,
    fontSize: `clamp(12px, ${3.5 * fontScale}vw, ${28 * fontScale}px)`,
    color,
    WebkitTextStroke: lite ? "1px black" : "2px black",
    paintOrder: "stroke fill" as const,
    textShadow: lite ? "1px 1px 0 #000" : "2px 2px 0 #000",
    textAlign: "center" as const,
    maxWidth: "90%",
    lineHeight: 1.1,
    wordBreak: "break-word" as const,
  };
}

export default function MemeEditor({
  imageUrl,
  topText,
  bottomText,
  onRendered,
}: MemeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const draggingLayer = useRef<MemeLayerId | null>(null);
  const lastExportRef = useRef("");
  const onRenderedRef = useRef(onRendered);
  const cachedImageRef = useRef<HTMLImageElement | null>(null);
  const cachedSrcRef = useRef("");

  // Keep ref up-to-date when onRendered prop changes
  useEffect(() => {
    onRenderedRef.current = onRendered;
  }, [onRendered]);

  const [layers, setLayers] = useState<Record<MemeLayerId, LayerState>>(DEFAULT_LAYERS);
  const [activeLayer, setActiveLayer] = useState<MemeLayerId>("bottom");
  const [fontScale, setFontScale] = useState(1);
  const [liteEffects] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches
  );

  useEffect(() => {
    setLayers({
      top: { ...DEFAULT_LAYERS.top },
      bottom: { ...DEFAULT_LAYERS.bottom },
    });
    setFontScale(1);
    setActiveLayer("bottom");
    cachedImageRef.current = null;
    cachedSrcRef.current = "";
  }, [imageUrl]);

  const layerColor = (id: MemeLayerId) => layers[id].color ?? DEFAULT_COLOR;
  const active = { ...layers[activeLayer], color: layerColor(activeLayer) };

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const top = topText.trim();
    const bottom = bottomText.trim();
    if (!top && !bottom) return;

    const draw = (img: HTMLImageElement) => {
      let w = img.width;
      let h = img.height;
      if (w > MAX_EXPORT_SIZE || h > MAX_EXPORT_SIZE) {
        const scale = MAX_EXPORT_SIZE / Math.max(w, h);
        w = Math.floor(w * scale);
        h = Math.floor(h * scale);
      }

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, w, h);
      const fontSize = Math.floor((w / 10) * fontScale);

      if (top) {
        const t = layers.top;
        drawMemeText(
          ctx,
          top.toUpperCase(),
          (t.pos.x / 100) * w,
          (t.pos.y / 100) * h,
          t.rotation,
          fontSize,
          layerColor("top")
        );
      }
      if (bottom) {
        const b = layers.bottom;
        drawMemeText(
          ctx,
          bottom.toUpperCase(),
          (b.pos.x / 100) * w,
          (b.pos.y / 100) * h,
          b.rotation,
          fontSize,
          layerColor("bottom")
        );
      }

      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
      if (dataUrl !== lastExportRef.current) {
        lastExportRef.current = dataUrl;
        onRenderedRef.current(dataUrl);
      }
    };

    if (cachedImageRef.current && cachedSrcRef.current === imageUrl) {
      draw(cachedImageRef.current);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      cachedImageRef.current = img;
      cachedSrcRef.current = imageUrl;
      draw(img);
    };
    img.onerror = () => console.error("MemeEditor: failed to load image");
    img.src = imageUrl;
  }, [imageUrl, topText, bottomText, layers, fontScale]);

  const debouncedExport = useDebouncedCallback(renderCanvas, 350);

  useEffect(() => {
    if (draggingLayer.current) return;
    debouncedExport();
  }, [debouncedExport, topText, bottomText, layers, fontScale, imageUrl]);

  const flushExport = () => {
    if (draggingLayer.current) return;
    renderCanvas();
  };

  const updateLayerPos = (layerId: MemeLayerId, clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;
    setLayers((prev) => ({
      ...prev,
      [layerId]: {
        ...prev[layerId],
        pos: {
          x: Math.min(98, Math.max(2, x)),
          y: Math.min(98, Math.max(2, y)),
        },
      },
    }));
  };

  const onLayerPointerDown = (layerId: MemeLayerId, e: React.PointerEvent) => {
    const text = layerId === "top" ? topText : bottomText;
    if (!text.trim()) return;
    setActiveLayer(layerId);
    draggingLayer.current = layerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const layer = layers[layerId];
    const px = (layer.pos.x / 100) * rect.width + rect.left;
    const py = (layer.pos.y / 100) * rect.height + rect.top;
    dragOffset.current = { x: e.clientX - px, y: e.clientY - py };
  };

  const onLayerPointerMove = (e: React.PointerEvent) => {
    const id = draggingLayer.current;
    if (!id) return;
    updateLayerPos(id, e.clientX - dragOffset.current.x, e.clientY - dragOffset.current.y);
  };

  const onLayerPointerUp = (e: React.PointerEvent) => {
    draggingLayer.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
    flushExport();
  };

  const patchActiveLayer = (patch: Partial<LayerState>) => {
    setLayers((prev) => ({
      ...prev,
      [activeLayer]: { ...prev[activeLayer], ...patch },
    }));
  };

  const renderOverlay = (layerId: MemeLayerId, text: string, borderColor: string) => {
    if (!text.trim()) return null;
    const layer = layers[layerId];
    const isActive = activeLayer === layerId;
    return (
      <div
        key={layerId}
        role="button"
        tabIndex={0}
        onPointerDown={(e) => onLayerPointerDown(layerId, e)}
        onPointerMove={onLayerPointerMove}
        onPointerUp={onLayerPointerUp}
        onPointerCancel={onLayerPointerUp}
        onClick={() => setActiveLayer(layerId)}
        className={`absolute cursor-grab active:cursor-grabbing select-none px-2 py-1 rounded border-2 border-dashed ${
          liteEffects ? "" : "transition-colors"
        } ${isActive ? "border-white/90" : borderColor}`}
        style={overlayTextStyle(fontScale, layer.rotation, layer.pos, layerColor(layerId), liteEffects)}
      >
        {text.toUpperCase()}
      </div>
    );
  };

  return (
    <div className="w-full grid gap-4">
      <p className="text-zinc-500 text-xs text-center">
        Drag · rotate · color (export updates after you release)
      </p>

      <div
        ref={containerRef}
        className="relative inline-block max-w-full mx-auto rounded-2xl overflow-hidden shadow-2xl touch-none"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt="Meme base"
          className="block max-w-full h-auto select-none pointer-events-none"
          draggable={false}
          decoding="async"
        />
        {renderOverlay("top", topText, "border-sky-400/50")}
        {renderOverlay("bottom", bottomText, "border-amber-400/50")}
      </div>

      <div className="bg-black/40 border border-zinc-800 rounded-2xl p-4 grid gap-4">
        <div className="flex gap-2 justify-center flex-wrap">
          {(["top", "bottom"] as MemeLayerId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveLayer(id)}
              className={`text-xs px-4 py-2 min-h-[44px] rounded-lg border touch-manipulation ${
                activeLayer === id
                  ? "bg-white text-black border-white font-semibold"
                  : "border-zinc-700 text-zinc-400"
              }`}
            >
              Edit {id === "top" ? "Top" : "Bottom"}
            </button>
          ))}
        </div>

        <div>
          <p className="text-sm text-zinc-400 mb-2">
            Text color — <span className="text-white capitalize">{activeLayer}</span>
          </p>
          <div className="flex flex-wrap gap-2 justify-center mb-3">
            {COLOR_PRESETS.map((c) => (
              <button
                key={c.value}
                type="button"
                title={c.name}
                onClick={() => patchActiveLayer({ color: c.value })}
                className={`w-9 h-9 rounded-full border-2 touch-manipulation ${
                  active.color.toLowerCase() === c.value.toLowerCase()
                    ? "border-white"
                    : "border-zinc-600"
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
          <label className="flex items-center justify-center gap-3 text-sm text-zinc-400">
            <span>Custom</span>
            <input
              type="color"
              value={active.color}
              onChange={(e) => patchActiveLayer({ color: e.target.value })}
              className="w-12 h-10 rounded-lg cursor-pointer border border-zinc-600 bg-black"
            />
          </label>
        </div>

        <label className="grid gap-1 text-sm text-zinc-400">
          <span className="flex justify-between">
            <span>Rotate ({activeLayer})</span>
            <span className="text-white">{active.rotation}°</span>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            value={active.rotation}
            onChange={(e) => patchActiveLayer({ rotation: Number(e.target.value) })}
            onPointerUp={flushExport}
            className="w-full accent-white"
          />
        </label>

        <label className="grid gap-1 text-sm text-zinc-400">
          <span className="flex justify-between">
            <span>Text size</span>
            <span className="text-white">{Math.round(fontScale * 100)}%</span>
          </span>
          <input
            type="range"
            min={0.5}
            max={2.5}
            step={0.05}
            value={fontScale}
            onChange={(e) => setFontScale(Number(e.target.value))}
            onPointerUp={flushExport}
            className="w-full accent-white"
          />
        </label>
      </div>

      <canvas ref={canvasRef} className="hidden" aria-hidden />
    </div>
  );
}
