import { LABEL_ART, LABEL_ART_SMALL, type FlavourItem } from "@/data/products";

interface PackThumbProps {
  flavour: FlavourItem;
  className?: string;
  /** Load straight away, for the main picture of a page. */
  eager?: boolean;
}

const PackThumb = ({ flavour, className = "", eager }: PackThumbProps) => (
  <img
    src={LABEL_ART_SMALL[flavour.id]}
    srcSet={`${LABEL_ART_SMALL[flavour.id]} 420w, ${LABEL_ART[flavour.id]} 800w`}
    sizes={eager ? "(min-width: 1024px) 400px, 60vw" : "210px"}
    alt={`${flavour.name} pouch by Aaroor Granmaas`}
    width={800}
    height={1200}
    loading={eager ? "eager" : "lazy"}
    decoding="async"
    className={className}
  />
);

export default PackThumb;
