import { ImageIcon } from "lucide-react";

interface ImagePlaceholderProps {
  label?: string;
  className?: string;
  aspectRatio?: string;
}

const ImagePlaceholder = ({ label = "Image Placeholder", className = "", aspectRatio = "aspect-video" }: ImagePlaceholderProps) => (
  <div className={`${aspectRatio} bg-cream-dark border border-gold/20 rounded-lg flex flex-col items-center justify-center gap-2 ${className}`}>
    <ImageIcon size={32} className="text-gold/50" />
    <span className="text-xs text-muted-foreground font-medium">{label}</span>
  </div>
);

export default ImagePlaceholder;
