import { Suspense } from "react";
import { Headset, Mail, MapPin, ShieldCheck } from "lucide-react";
import ContactPageContent from "../../components/contact/ContactPageContent";

export const metadata = {
  title: "Contact & Technical Inquiries – M/S Dream Solutions",
  description:
    "Direct consultation, official tenders, and inquiry desk for CCTV camera rental, election webcasting, university examination security, and enterprise IT infrastructure across West Bengal and India.",
};

export default function ContactPage() {
  return (
    <div className="art-page">
      <div className="art-page-inner">
        <header className="board-page-hero">
          <div className="board-page-hero-inner">
            <div className="board-page-hero-copy">
              <div className="board-page-eyebrow">
                <span>06</span> CONTACT US
              </div>
              <h1>
                Get in Touch
                <br />
                with Us
              </h1>
              <p>We’re here to help with CCTV, deployment, IT rental and support enquiries.</p>
            </div>
            <div className="board-page-visual" aria-label="Procedural location and support visual">
              <div className="board-globe-art" />
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="board-card-strip">
            <article className="board-card">
              <span className="board-card-icon" aria-hidden="true">
                <Headset size={18} />
              </span>
              <span>CALLBACK</span>
              <h3>Callback Desk</h3>
              <p>Request a call back via form or WhatsApp</p>
            </article>
            <article className="board-card board-card--compact">
              <span className="board-card-icon" aria-hidden="true">
                <Mail size={18} />
              </span>
              <span>EMAIL</span>
              <h3>dreamsolution97@gmail.com</h3>
              <p>Official email enquiries</p>
            </article>
            <article className="board-card">
              <span className="board-card-icon" aria-hidden="true">
                <MapPin size={18} />
              </span>
              <span>LOCATION</span>
              <h3>Purbasthali, WB</h3>
              <p>West Bengal operations</p>
            </article>
            <article className="board-card">
              <span className="board-card-icon" aria-hidden="true">
                <ShieldCheck size={18} />
              </span>
              <span>PORTAL</span>
              <h3>Secure Support</h3>
              <p>Portal workflows for authorized users</p>
            </article>
          </div>
        </section>
        <section className="art-section">
          <Suspense
            fallback={
              <div className="hud" style={{ textAlign: "center", padding: 40 }}>
                Loading technical inquiry desk...
              </div>
            }
          >
            <ContactPageContent />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
