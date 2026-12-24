import { Suspense } from "react";
import { Head } from "../../components/UI";
import BookingForm from "../../components/BookingForm";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";

export const metadata = {
  title: "Book CCTV Rental & Site Visit – M/S Dream Solutions",
  description:
    "3-Step online booking wizard for surveillance cameras, IT webcasting, and site security visits across West Bengal and Pan-India.",
};

export default function BookingPage() {
  return (
    <section>
      <Head
        k="BOOKING"
        t="Let’s plan your next step."
        p="Request a site visit or arrange an equipment rental with our 3-step online booking across West Bengal and Pan-India."
      />
      <Reveal>
        <div style={{ marginBottom: 24 }}>
          <Route3DBanner
            variant="booking"
            kicker="SITE SURVEY & DISPATCH"
            caption="Geofenced field engineering & deployment"
            height={180}
          />
        </div>
      </Reveal>
      <Suspense
        fallback={
          <div className="hud" style={{ textAlign: "center", padding: 40 }}>
            <p className="mono">Loading booking wizard...</p>
          </div>
        }
      >
        <BookingForm />
      </Suspense>
    </section>
  );
}
