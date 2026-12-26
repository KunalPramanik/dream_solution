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
    <div className="art-page">
      <div className="art-page-inner">
        <header className="board-page-hero">
          <div className="board-page-hero-inner">
            <div className="board-page-hero-copy">
              <div className="board-page-eyebrow">
                <span>08</span> BOOK A SERVICE
              </div>
              <h1>
                Schedule Your
                <br />
                Service Easily
              </h1>
              <p>Choose a service, select date and time, and confirm the existing validated booking workflow.</p>
            </div>
            <div className="board-page-visual" aria-label="Procedural booking calendar visual">
              <div className="board-globe-art" />
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="board-card-strip">
            <article className="board-card">
              <span>01</span>
              <h3>Choose Service</h3>
              <p>Installation, rental or inspection</p>
            </article>
            <article className="board-card">
              <span>02</span>
              <h3>Select Date and Time</h3>
              <p>Existing availability workflow</p>
            </article>
            <article className="board-card">
              <span>03</span>
              <h3>Confirm Booking</h3>
              <p>Validated real submission</p>
            </article>
          </div>
        </section>
        <section className="art-section">
          <Suspense
            fallback={
              <div className="hud" style={{ textAlign: "center", padding: 40 }}>
                Loading booking wizard...
              </div>
            }
          >
            <BookingForm />
          </Suspense>
        </section>
      </div>
    </div>
  );
}
