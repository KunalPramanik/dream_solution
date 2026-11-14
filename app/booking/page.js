import { Suspense } from "react";
import { Head } from "../../components/UI";
import PackageBuilder from "../../components/PackageBuilder";

export const metadata = {
  title: "Book CCTV Rental & Installation – M/S Dream Solutions",
  description: "Book CCTV cameras, IT equipment, and surveillance systems with live availability and instant online estimate.",
};

export default function BookingPage() {
  return (
    <section>
      <Head
        k="ONLINE BOOKING"
        t="Book Your Security & IT System"
        p="Select your cameras, storage, power backup, and technicians. Real-time availability check, instant transparent quotation, and secure advance booking."
      />
      <Suspense
        fallback={
          <div className="hud" style={{ textAlign: "center", padding: 40 }}>
            <p className="mono">Loading booking configuration tools...</p>
          </div>
        }
      >
        <PackageBuilder />
      </Suspense>
    </section>
  );
}
