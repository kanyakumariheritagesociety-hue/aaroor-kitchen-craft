import PackThumb from "@/components/PackThumb";
import { FLAVOURS } from "@/data/products";

/** Three packs fanned symmetrically; decorative, so hidden from assistive tech. */
const PackTrio = ({ ids, className = "" }: { ids: [string, string, string]; className?: string }) => {
  const [left, centre, right] = ids.map((id) => FLAVOURS.find((f) => f.id === id)!);
  return (
    <div className={`pack-trio ${className}`} aria-hidden="true">
      <PackThumb flavour={left} className="pack-side pack-left" />
      <PackThumb flavour={right} className="pack-side pack-right" />
      <PackThumb flavour={centre} className="pack-centre" />
    </div>
  );
};

export default PackTrio;
