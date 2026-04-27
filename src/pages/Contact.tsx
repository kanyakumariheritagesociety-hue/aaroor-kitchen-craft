import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Mail, ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import SEO from "@/components/SEO";

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Thank you for your message! We'll respond soon.");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="pt-20">
      <SEO
        title="Contact Aaroor Granmaas — Bulk &amp; Export Inquiries | Chennai"
        description="Contact Aaroor Granmaas for bulk orders, export pricing, distribution &amp; partnership inquiries. Based in Choolaimedu, Chennai. Email info@aaroorgranmaas.com."
        keywords="contact Aaroor Granmaas, Granmaas Chennai, bulk Indian sauce inquiry, sauce manufacturer contact"
      />
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <SectionHeading title="Get In Touch" subtitle="We'd love to hear from you. Reach out for inquiries, partnerships, or just to say hello." />

          <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* Contact Info */}
            <motion.div {...fadeInUp} className="space-y-8">
              <div>
                <h3 className="font-display text-2xl font-bold text-primary mb-6">Contact Information</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <MapPin size={18} className="text-gold" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Address</p>
                      <p className="text-sm text-muted-foreground">12/29, (K.K Complex) Ist Floor,<br />Choolaimedu High Road,<br />Choolaimedu,<br />Chennai - 600 094.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shrink-0">
                      <Mail size={18} className="text-gold" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Email</p>
                      <p className="text-sm text-muted-foreground">info@aaroorgranmaas.com</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map Placeholder */}
              <div className="aspect-video bg-cream-dark border border-gold/20 rounded-xl flex items-center justify-center">
                <span className="text-sm text-muted-foreground font-medium">Google Map Embed</span>
              </div>
            </motion.div>

            {/* Form */}
            <motion.form {...fadeInUp} transition={{ delay: 0.2 }} onSubmit={handleSubmit} className="space-y-5">
              <h3 className="font-display text-2xl font-bold text-primary mb-2">Send a Message</h3>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gold/30 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50 transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gold/30 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50 transition"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Message</label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-gold/30 bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-gold/50 transition resize-none"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-lg hover:bg-maroon-light transition-colors flex items-center justify-center gap-2"
              >
                Send Message <ArrowRight size={18} />
              </button>
            </motion.form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
