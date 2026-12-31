import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { SITE, ogImage, organization, website } from "@/data/schema";

interface SEOProps {
  title: string;
  description: string;
  /** Name of a picture in public/og, without .jpg */
  image?: string;
  type?: "website" | "article";
  schema?: object[];
  /** For pages that should stay out of search results. */
  hidden?: boolean;
}

const SEO = ({ title, description, image = "home", type = "website", schema = [], hidden }: SEOProps) => {
  const { pathname } = useLocation();
  const url = SITE + (pathname === "/" ? "/" : pathname.replace(/\/+$/, ""));
  const picture = ogImage(image);

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={hidden ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"} />
      {!hidden && <link rel="canonical" href={url} />}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={picture} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title} />
      <meta property="og:site_name" content="Aaroor Granmaas" />
      <meta property="og:locale" content="en_IN" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={picture} />
      {!hidden && (
        <script type="application/ld+json">
          {JSON.stringify({ "@context": "https://schema.org", "@graph": [organization, website, ...schema] })}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
