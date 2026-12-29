"use client";
// The studio reads the saved draft and draws on a canvas, so it only renders in the browser.
import dynamic from "next/dynamic";

export default dynamic(() => import("../../../components/studio/Studio.jsx"), { ssr: false, loading: () => <p className="loading">Opening the studio…</p> });
