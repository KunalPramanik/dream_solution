import { Suspense } from "react";
import { Head } from "../../components/UI";
import ContactPageContent from "../../components/contact/ContactPageContent";

export const metadata = {
  title: "Contact & Technical Inquiries – M/S Dream Solutions",
  description:
    "Direct consultation, official tenders, and inquiry desk for CCTV camera rental, election webcasting, university examination security, and enterprise IT infrastructure across West Bengal and India.",
};

export default function ContactPage() {
  return (
    <section>
      <Head
        k="CONTACT &amp; INQUIRIES"
        t="Direct Technical Consultation &amp; Head Office Desk"
        p="Headquartered in Purbasthali, Purba Bardhaman. Serving election offices, universities, schools, industrial facilities, and puja committees across all 23 districts of West Bengal and Pan-India deployment zones."
      />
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
