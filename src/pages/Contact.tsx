import { useState, FormEvent } from "react";
import { Mail, MapPin, Phone, ShieldCheck, CheckCircle2 } from "lucide-react";
import SEO from "@/components/SEO";
import { crumbs } from "@/data/schema";
import PackTrio from "@/components/PackTrio";
import { BRAND } from "@/data/brand";

const Contact = () => {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [buyerType, setBuyerType] = useState("Restaurant or caterer");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please add your name so we know who to reply to.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Enter a valid email address like name@example.com.");
      return;
    }
    setError("");
    try {
      const all = JSON.parse(localStorage.getItem("granmaas-enquiries") || "[]");
      all.push({
        name: name.trim(),
        company: company.trim(),
        email: email.trim(),
        type: buyerType,
        message: message.trim(),
        at: new Date().toISOString(),
      });
      localStorage.setItem("granmaas-enquiries", JSON.stringify(all));
    } catch {
      // ignore storage failure
    }
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen page-warm text-[#24120d] pt-24 pb-24">
      <SEO
        title="Contact Aaroor Granmaas: Wholesale, Export and Samples"
        description="Talk to Aaroor Granmaas in Chennai, India, or our UK importer, about wholesale prices, tasting boxes, private label and export."
        schema={[crumbs(["Contact", "/contact"])]}
      />

      <div className="max-w-[1320px] mx-auto px-5 md:px-10 space-y-16">
        <div className="border-b border-[#ecdfc9] pb-10 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
          <div>
          <p className="lab-eyebrow mb-3">
            We would love to hear from you
          </p>
          <h1 className="font-display text-5xl sm:text-7xl tracking-[-0.03em] leading-[0.94]">
            Start a{" "}
            <em className="italic" style={{ color: "var(--flav)" }}>
              conversation.
            </em>
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] text-[#553f35] leading-relaxed">
            Cooking for your family, or for a full restaurant? Ask us about wholesale prices, tasting boxes, sauces
            under your own label, or shipping to your country. A real person will write back.
          </p>
          </div>
          <PackTrio ids={["makkhani-gravy", "biryani", "green-gravy"]} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Addresses */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-[#ecdfc9] bg-[#faf1e1] p-6 md:p-7 space-y-3">
              <p className="lab-eyebrow">{BRAND.indiaAddress.label}</p>
              <h2 className="font-display text-3xl text-[#24120d]">
                {BRAND.legalEntityUpper}
              </h2>
              <div className="flex items-start gap-2.5 text-sm text-[#553f35] leading-relaxed">
                <MapPin className="w-4 h-4 text-[#7f6a5c] shrink-0 mt-0.5" />
                <span>{BRAND.indiaAddress.full}</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[#24120d] pt-1">
                <ShieldCheck className="w-4 h-4 text-[#B4471A] shrink-0" />
                <span className="text-[13px]">{BRAND.fssaiDisplay}</span>
              </div>
              <div className="flex flex-col gap-1.5 pt-2 border-t border-[#ecdfc9] text-sm">
                <a href={`mailto:${BRAND.emails.primary}`} className="inline-flex items-center gap-2 hover:underline">
                  <Mail className="w-4 h-4 text-[#7f6a5c]" /> {BRAND.emails.primary}
                </a>
                <a href={`mailto:${BRAND.emails.india}`} className="inline-flex items-center gap-2 hover:underline">
                  <Mail className="w-4 h-4 text-[#7f6a5c]" /> {BRAND.emails.india}
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-[#ecdfc9] bg-white p-6 md:p-7 space-y-3">
              <p className="lab-eyebrow">{BRAND.ukImporter.label}</p>
              <h2 className="font-display text-3xl text-[#24120d]">
                {BRAND.ukImporter.entity}
              </h2>
              <p className="text-[13px] text-[#7f6a5c]">
                Contact: <strong className="text-[#24120d]">{BRAND.ukImporter.contact}</strong>
              </p>
              <div className="flex items-start gap-2.5 text-sm text-[#553f35] leading-relaxed">
                <MapPin className="w-4 h-4 text-[#7f6a5c] shrink-0 mt-0.5" />
                <span>{BRAND.ukImporter.address}</span>
              </div>
              <div className="flex flex-col gap-1.5 pt-2 border-t border-[#ecdfc9] text-sm">
                <a
                  href={`tel:${BRAND.ukImporter.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-2 hover:underline"
                >
                  <Phone className="w-4 h-4 text-[#7f6a5c]" /> {BRAND.ukImporter.phone}
                </a>
                <a href={`mailto:${BRAND.ukImporter.email}`} className="inline-flex items-center gap-2 hover:underline">
                  <Mail className="w-4 h-4 text-[#7f6a5c]" /> {BRAND.ukImporter.email}
                </a>
              </div>
            </div>
          </div>

          {/* Enquiry Form Column */}
          <div className="lg:col-span-7 rounded-2xl border border-[#ecdfc9] bg-white p-6 md:p-9">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#24120d] mx-auto" />
                <h2 className="font-display text-4xl">Thank you!</h2>
                <p className="text-sm text-[#553f35] max-w-md mx-auto">
                  We have kept your message, {name}, on this device. To make sure it reaches us, please also send
                  it by email to{" "}
                  <a
                    href={`mailto:${BRAND.emails.primary}?subject=${encodeURIComponent(
                      `Granmaas Trade Enquiry — ${company || name}`
                    )}&body=${encodeURIComponent(message)}`}
                    className="underline font-medium text-[#24120d]"
                  >
                    {BRAND.emails.primary}
                  </a>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setCompany("");
                    setEmail("");
                    setMessage("");
                  }}
                  className="lab-pill mt-4"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="enq" noValidate>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label>
                    Your name *
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      required
                    />
                  </label>
                  <label>
                    Business or kitchen (optional)
                    <input
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Restaurant, retailer, or importer"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label>
                    Email *
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      required
                    />
                  </label>
                  <label>
                    I am a
                    <select value={buyerType} onChange={(e) => setBuyerType(e.target.value)}>
                      <option>Home cook</option>
                      <option>Restaurant or caterer</option>
                      <option>Retailer or distributor</option>
                      <option>Private-label partner</option>
                    </select>
                  </label>
                </div>

                <label>
                  What would you like to cook?
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us which sauces you like, 1 kg or 5 kg, your country, and roughly how much you need each month."
                  />
                </label>

                {error && <span className="err">{error}</span>}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button type="submit" className="lab-pill dark">
                    Send my message
                  </button>
                  <a
                    href={`mailto:${BRAND.emails.primary}`}
                    className="text-[13px] text-[#7f6a5c] hover:text-[#24120d]"
                  >
                    Or write to {BRAND.emails.primary}
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
