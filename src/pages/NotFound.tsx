import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SEO from "@/components/SEO";
import { dish } from "@/data/products";

const NotFound = () => {
  return (
    <div className="min-h-screen page-warm text-[#24120d] flex items-center justify-center px-6 pt-20 pb-20">
      <SEO title="Page not found | Aaroor Granmaas" description="We could not find that page." hidden />
      <div className="text-center max-w-md space-y-5">
        <img {...dish("green-gravy")} alt="" className="dish turn w-52 mx-auto" />
        <p className="lab-eyebrow">Page not found</p>
        <h1 className="font-display text-6xl sm:text-7xl tracking-[-0.03em] leading-none">
          Off the{" "}
          <em className="italic" style={{ color: "var(--flav)" }}>
            menu.
          </em>
        </h1>
        <p className="text-sm text-[#553f35] leading-relaxed">
          We looked in every pot and could not find that page. Head back home, or see what else is cooking.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          <Link to="/" className="lab-pill dark">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back home</span>
          </Link>
          <Link to="/products" className="lab-pill">
            See all 34 sauces
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
