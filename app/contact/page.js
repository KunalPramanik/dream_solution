import { Suspense } from "react";
import { Head } from "../../components/UI";
import BookingForm from "../../components/BookingForm";

export const metadata = {
  title: "Book Surveillance Services & Contact – M/S Dream Solutions",
  description: "Request a booking or direct consultation for CCTV camera installations, IT webcasting, and site security visits.",
};

export default function ContactBookingPage() {
  return (
    <section>
      <Head
        k="BOOK NOW"
        t="Request a Surveillance Booking"
        p="Fill in the 4-step wizard. Once submitted, your order is logged into the command ledger with instant reference ID and direct WhatsApp confirmation."
      />
      <Suspense
        fallback={
          <div className="hud" style={{ textAlign: "center", padding: 32 }}>
            <p className="mono">Loading booking wizard...</p>
          </div>
        }
      >
        <BookingForm />
      </Suspense>
    </section>
  );
}
