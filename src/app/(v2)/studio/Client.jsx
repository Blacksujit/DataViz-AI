"use client";
import dynamic from "next/dynamic";

// The studio reads the saved draft from the browser, so it is not prerendered.
export default dynamic(() => import("../../../components/app/Studio.jsx"), { ssr: false, loading: () => <p className="p-6">Opening the studio…</p> });
