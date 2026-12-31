import { Camera } from "lucide-react";

interface ImagePlaceholderProps {
  label?: string;
  className?: string;
  aspect?: string;
}

const ImagePlaceholder = ({
  label = "Kitchen Visual",
  className = "",
  aspect = "aspect-square",
}: ImagePlaceholderProps) => {
  return (
    <div
      className={`${aspect} rounded-2xl border border-dashed border-[#ecdfc9] bg-[#faf1e1] flex flex-col items-center justify-center p-6 text-center ${className}`}
    >
      <Camera className="w-6 h-6 text-[#7f6a5c] mb-2" />
      <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#7f6a5c]">
        {label}
      </p>
    </div>
  );
};

export default ImagePlaceholder;
