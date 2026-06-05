export default function GenerateButton({ onClick, loading }: { onClick: () => void; loading: boolean }) {
  return (
    <button onClick={onClick} disabled={loading}>
      {loading ? "Generating..." : "Generate Image"}
    </button>
  );
}
