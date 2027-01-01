"use client";
import { useState } from "react";
import Nav from "./Nav.jsx";

const CONTACT = "mailto:nirmalsujit981@gmail.com?subject=DataViz%20AI";
const PLANS = [
  { name: "Self-serve", price: "$0", points: ["3 video exports a month", "The full studio, voice-over and music", "Runs on your device"], href: "/studio", action: "Start now" },
  { name: "Brand setup", price: "$149", unit: "once", points: ["Your colours, logo and tone set up", "3 finished ads from your data", "One round of changes"], href: "https://nirmalsujit.gumroad.com/l/dataviz-brand-setup", action: "Order on Gumroad" },
  { name: "Done for you", price: "$249", unit: "/ month", hot: true, points: ["20 ads a month from your data", "Vertical, square or landscape", "One round of changes each"] },
  { name: "Distribution partner", price: "$2,500", unit: "+ 30% of sales", points: ["Localisation for one market", "Hosted deployment under your brand", "Scope agreed before work starts"] },
];

export default function Pricing() {
  const [ads, setAds] = useState(20);
  const total = Math.max(99, Math.round(ads * 12.45));
  return (
    <>
      <Nav current="pricing" cta />
      <main className="wrap">
        <section className="head"><h1>Pricing</h1><p className="muted">Early-access prices in US dollars. Brand setup can be ordered on Gumroad, with 50% paid upfront and 50% on delivery. Businesses in India can <a href="https://nirmalsujit.gumroad.com/l/dataviz-brand-setup-india">order it for ₹2,999</a>. Other paid plans are agreed directly.</p></section>
        <section className="cards">
          {PLANS.map((p) => (
            <article className={p.hot ? "card hot" : "card"} key={p.name}>
              <h3>{p.name}</h3>
              <div className="price">{p.price} <small>{p.unit}</small></div>
              <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
              <a className={p.hot ? "btn primary" : "btn"} href={p.href || `${CONTACT}%20${encodeURIComponent(p.name)}`}>{p.action || "Get in touch"}</a>
            </article>
          ))}
        </section>
        <section className="card">
          <h3>Estimate a monthly plan</h3>
          <label htmlFor="ads">Ads per month: <b>{ads}</b></label>
          <input id="ads" type="range" min="5" max="100" step="5" value={ads} onChange={(e) => setAds(Number(e.target.value))} />
          <div className="price">${total.toLocaleString("en")} <small>/ month</small></div>
          <p>$12.45 per ad, with a $99 monthly minimum.</p>
        </section>
        <p className="muted">The source code is under an MIT-based licence, so you can also run it yourself. Paid plans are for our time: setup, production and localisation.</p>
      </main>
    </>
  );
}
