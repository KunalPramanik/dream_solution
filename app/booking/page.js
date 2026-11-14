import { Suspense } from "react";
import { Head } from "../../components/UI";
import BookingForm from "../../components/BookingForm";

export const metadata = {
  title: "Book CCTV Rental & Installation Wizard – M/S Dream Solutions",
  description: "4-Step online booking wizard for surveillance cameras, IT webcasting, and site security visits across West Bengal and Pan-India.",
};

export default function BookingPage() {
  return (
    <section>
      <Head
        k="ONLINE BOOKING WIZARD"
        t="Confirm Your Surveillance & IT Service"
        p="Fast 4-step booking: select your event sector, configure hardware channels, set location & schedule, and secure advance reservation."
      />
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
