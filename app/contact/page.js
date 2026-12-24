import { Suspense } from "react";
import { Head } from "../../components/UI";
import ContactPageContent from "../../components/contact/ContactPageContent";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";

export const metadata = {
  title: "Contact & Technical Inquiries – M/S Dream Solutions",
  description:
    "Direct consultation, official tenders, and inquiry desk for CCTV camera rental, election webcasting, university examination security, and enterprise IT infrastructure across West Bengal and India.",
};

export default function ContactPage() {
  return (
    <section>
      <Head
        k="CONTACT"
        t="Start a conversation."
        p="Tell us what you need. We’ll help you find the right surveillance, election webcasting, or IT infrastructure setup across West Bengal and Pan-India."
      />
      <Reveal>
        <div style={{ marginBottom: 24 }}>
          <Route3DBanner
            variant="about"
            kicker="DIRECT TECHNICAL DESK"
            caption="Consultation, tenders & support dispatch"
            height={170}
          />
        </div>
      </Reveal>
      <Suspense
        fallback={
          <div className="hud" style={{ textAlign: "center", padding: 40 }}>
            <p className="mono">Loading technical inquiry desk...</p>
          </div>
        }
      >
        <ContactPageContent />
      </Suspense>
    </section>
  );
}
