export default function CreditPopup({ onClose }: { onClose: () => void }) {
  return (
    <div>
      <p>Not enough credits</p>
      <button onClick={onClose}>Close</button>
    </div>
  );
}
