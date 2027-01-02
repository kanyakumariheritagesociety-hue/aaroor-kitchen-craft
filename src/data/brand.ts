import certFssai from "@/assets/cert-fssai.webp";
import certSpicesBoard from "@/assets/cert-spices-board.webp";
import certDgft from "@/assets/cert-dgft.webp";
import certMsme from "@/assets/cert-msme.webp";
import certGst from "@/assets/cert-gst.webp";
import granmaasLogo from "@/assets/logo-small.webp";

export interface CertificationItem {
  id: string;
  name: string;
  fullName: string;
  regNumber?: string;
  scope: string;
  logo: string;
}

export const BRAND = {
  name: "Aaroor Granmaas",
  shortName: "Granmaas",
  tagline: "Tradition. Perfected.",
  /** The three steps, always shown together. */
  steps: ["Cut it.", "Pour it.", "Sorted."],
  legalEntity: "The Culinarian Hospitality",
  legalEntityUpper: "THE CULINARIAN HOSPITALITY",
  establishedYear: 2015,
  founder: "Chef Senthilkumar",
  matriarch: "Mrs Anjammal",
  originVillage: "Aaroor village, Thiruvarur, Tamil Nadu, India",
  copyright: "© 2015 Granmaas. A brand of The Culinarian Hospitality.",
  website: "https://www.granmaas.org",
  fssaiNumber: "22423537000456",
  fssaiDisplay: "FSSAI LIC. NO.: 22423537000456",
  shelfLife: "18 months (Ambient)",
  logo: granmaasLogo,
  emails: {
    primary: "info@granmaas.org",
    india: "info@aaroorgranmaas.com",
  },
  indiaAddress: {
    label: "India Manufacturing & Export",
    company: "The Culinarian Hospitality",
    short: "12/29, (K.K Complex) Ist Floor, Choolaimedu High Road, Choolaimedu, Chennai - 600 094.",
    full: "Door No. 12/29, (K.K Complex) 1st Floor, Choolaimedu High Road, Choolaimedu, Chennai - 600 094, Tamil Nadu, India",
    street: "Door No. 12/29, (K.K Complex) 1st Floor, Choolaimedu High Road",
    locality: "Choolaimedu, Chennai - 600 094",
    stateCountry: "Tamil Nadu, India",
    phoneNote: "+91 (Chennai Factory & Export Desk)",
  },
  ukImporter: {
    label: "UK Importer",
    entity: "The Culinarian Hospitality (GRANMAAS)",
    contact: "Abishek Senthilkumar",
    address: "111 Gibbons Road, B75 5HB, United Kingdom",
    phone: "+44 7436 194653",
    email: "info@granmaas.org",
  },
} as const;

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "fssai",
    name: "FSSAI",
    fullName: "Food Safety & Standards Authority of India",
    regNumber: "FSSAI LIC. NO.: 22423537000456",
    scope: "Safe, hygienic food production",
    logo: certFssai,
  },
  {
    id: "spices-board",
    name: "Spices Board India",
    fullName: "Spices Board India — Ministry of Commerce & Industry",
    regNumber: "Spice Exporter Registered",
    scope: "Spice quality and export",
    logo: certSpicesBoard,
  },
  {
    id: "dgft",
    name: "DGFT",
    fullName: "Directorate General of Foreign Trade",
    regNumber: "IEC / Export Authorised",
    scope: "Approved to export worldwide",
    logo: certDgft,
  },
  {
    id: "msme",
    name: "MSME / Udyam",
    fullName: "Udyam / MSME Registered Enterprise",
    regNumber: "Govt. of India MSME",
    scope: "Recognised Indian food processing unit",
    logo: certMsme,
  },
  {
    id: "gst",
    name: "GST Compliant",
    fullName: "Goods & Services Tax Registered",
    regNumber: "Pan-India & Export Tax",
    scope: "Proper invoices for trade orders",
    logo: certGst,
  },
];

export const SUPPLY_CAPABILITIES = [
  { label: "Pack Formats", value: "1 kg pouches for homes and shops · 5 kg packs for hotels, restaurants and caterers" },
  { label: "Shelf Life", value: "18 months at room temperature · no artificial preservatives" },
  { label: "Who we supply", value: "Restaurants · Cloud kitchens · Retail chains · Exporters worldwide" },
  { label: "Shipped from", value: "Chennai, Tamil Nadu, India · UK Import Desk in Birmingham" },
] as const;

export const NAV_ROUTES = [
  { path: "/", label: "Home", note: "Watch a dish come together" },
  { path: "/products", label: "Our Sauces", note: "All 34, from biryani to Indo-Chinese" },
  { path: "/concept", label: "How It Works", note: "Cut, boil and serve" },
  { path: "/about", label: "Our Story", note: "A mother's kitchen in Aaroor" },
  { path: "/export", label: "Export & Bulk", note: "For restaurants, stores and importers" },
  { path: "/brochure", label: "Brochure", note: "Print it or save it" },
  { path: "/contact", label: "Contact", note: "We would love to hear from you" },
] as const;
