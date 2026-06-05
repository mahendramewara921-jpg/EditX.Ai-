export default function Loading() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4 px-4">
      <div className="text-4xl animate-pulse">🎨</div>
      <p className="text-white font-medium">EditX.AI loading…</p>
      <p className="text-zinc-500 text-sm text-center max-w-xs">
        Pehli baar 10–15 sec lag sakta hai. Please wait.
      </p>
    </div>
  );
}
