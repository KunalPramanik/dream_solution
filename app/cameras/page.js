import React from "react";
import Link from "next/link";
import { Head } from "../../components/UI";
import CameraCatalogClient from "../../components/catalog/CameraCatalogClient";
import Route3DBanner from "../../components/3d/Route3DBanner";
import { Reveal } from "../../components/motion/MotionKit";
import { listCameras } from "../../lib/catalog/camera-catalog";

export const metadata = {
  title: "Cameras – Verified CCTV Hardware & Datasheets",
  description:
    "Browse real CCTV dome, bullet, PTZ, and Wi-Fi camera hardware supplied and installed by Dream Solutions across West Bengal and pan-India.",
};

export const dynamic = "force-dynamic";

export default function CamerasPage() {
  let cameras = [];
  try {
    cameras = listCameras();
  } catch {
    cameras = [];
  }

  return (
    <div className="art-page">
      <div className="art-page-inner">
        <header className="board-page-hero">
          <div className="board-page-hero-inner">
            <div className="board-page-hero-copy">
              <div className="board-page-eyebrow">
                <span>03</span> OUR CCTV CAMERAS
              </div>
              <h1>
                Advanced CCTV
                <br />
                Intelligent Protection
              </h1>
              <p>Find the right camera for the entry, perimeter or control room.</p>
              <div className="board-page-actions">
                <Link href="/packages" className="ds-btn-signal art-btn-lg">
                  Get Quote
                </Link>
                <Link href="/booking" className="ds-btn-glass art-btn-lg">
                  View Details
                </Link>
              </div>
            </div>
            <div className="board-page-visual" aria-label="Procedural CCTV camera visual">
              <div className="board-camera-art" />
            </div>
          </div>
        </header>
        <section className="art-section">
          <div className="board-card-strip">
            <article className="board-card">
              <span>01</span>
              <h3>Dome Cameras</h3>
              <p>Indoor and architectural coverage</p>
            </article>
            <article className="board-card">
              <span>02</span>
              <h3>Bullet Cameras</h3>
              <p>Outdoor and perimeter coverage</p>
            </article>
            <article className="board-card">
              <span>03</span>
              <h3>PTZ Cameras</h3>
              <p>Motorized tracking and zoom</p>
            </article>
            <article className="board-card">
              <span>04</span>
              <h3>Wireless / 4G</h3>
              <p>Remote and temporary deployment</p>
            </article>
          </div>
        </section>
        <section className="art-section">
          <CameraCatalogClient cameras={cameras} />
        </section>
        <section className="art-band">
          <div className="art-page-inner art-two-col">
            <div>
              <div className="board-page-eyebrow">Smart vision</div>
              <h2 className="art-section-title">Choose the right camera for complete security.</h2>
            </div>
            <div className="board-page-actions">
              <Link href="/packages" className="ds-btn-signal">
                Get Quote
              </Link>
              <Link href="/booking" className="ds-btn-glass">
                Schedule Survey
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
