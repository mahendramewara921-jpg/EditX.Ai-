export default function ImagePreview({ src }: { src?: string }) {
  return <div>{src ? <img src={src} alt="Generated" /> : "No image yet"}</div>;
}
