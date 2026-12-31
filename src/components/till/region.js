"use client";
import { useEffect, useState } from "react";

// The site is static, so a visitor's region is guessed from their time zone after the page loads.
export function useRegion() {
  const [region, setRegion] = useState("intl");
  useEffect(() => {
    try { if (/^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) setRegion("in"); } catch {}
  }, []);
  return [region, setRegion];
}

export const BRAND_SETUP = {
  in: { price: "₹2,999", each: "₹1,000" },
  intl: { price: "$149", each: "$50" },
};
