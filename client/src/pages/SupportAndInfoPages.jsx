import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, MapPin, ShieldCheck, CheckCircle2, Ruler, ChevronDown } from 'lucide-react';
import { apiFetch } from '../utils/api.js';

const FAQS = [
  {
    q: 'How do colorway switching and the Smart Fit Calculator work?',
    a: 'Select any color swatch directly on a product card or product page to preview the finish and pair it straight to your bag, or enter your height and weight in the Smart Fit Calculator for instant size guidance.'
  },
  {
    q: 'What is the return and exchange window?',
    a: 'Every VÉLOURA garment and accessory carries a 14-day complimentary pickup return or instant size exchange guarantee, provided tags remain intact.'
  },
  {
    q: 'Which promo codes are currently active?',
    a: 'Use VELOURA20 (20% off above ₹2,999), LUXE500 (₹500 off above ₹2,499), FIRST15 (15% welcome offer), or INDIE10 on artisan handloom edits.'
  },
  {
    q: 'Are handloom INDIE pieces authenticity-certified?',
    a: 'Yes. Every Kaveri Loom textile includes weaver cluster origin details and pure silk/khadi material verification.'
  }
];

export function HelpCenterPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [ticket, setTicket] = useState({ name: '', email: '', subject: 'Sizing & Fit Inquiry', orderNumber: '', message: '' });
  const [ticketResult, setTicketResult] = useState(null);
  const [error, setError] = useState('');

  const handleTicket = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const data = await apiFetch('/api/extras/support', { method: 'POST', body: JSON.stringify(ticket) });
      setTicketResult(data);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="max-w-2xl space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
          <HelpCircle className="w-4 h-4" /> Concierge &amp; Fit Desk
        </span>
        <h1 className="editorial-title text-4xl sm:text-5xl font-semibold">Help Center &amp; Size Guide</h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* FAQs & Size Chart */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-3">
            <h2 className="editorial-title text-2xl font-semibold">Frequently Asked Questions</h2>
            {FAQS.map((f, idx) => (
              <div key={f.q} className="surface-card rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 text-sm font-semibold"
                >
                  {f.q}
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180 text-[#C8A96A]' : ''}`} />
                </button>
                {openFaq === idx && <p className="px-5 pb-5 text-xs opacity-75 leading-relaxed">{f.a}</p>}
              </div>
            ))}
          </div>

          <div className="surface-card rounded-3xl p-6 space-y-4 overflow-x-auto">
            <h2 className="editorial-title text-2xl font-semibold flex items-center gap-2">
              <Ruler className="w-5 h-5 text-[#C8A96A]" /> International Size Conversion Chart
            </h2>
            <table className="w-full text-xs text-left">
              <thead className="border-b border-black/10 dark:border-white/10 opacity-65">
                <tr>
                  <th className="py-2">Atelier Size</th>
                  <th className="py-2">Chest (in)</th>
                  <th className="py-2">Waist (in)</th>
                  <th className="py-2">Footwear (UK / EU)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 dark:divide-white/10">
                <tr><td className="py-2.5 font-bold">XS / 36</td><td>34–36</td><td>26–28</td><td>UK 6 / EU 40</td></tr>
                <tr><td className="py-2.5 font-bold">S / 38</td><td>36–38</td><td>28–30</td><td>UK 7 / EU 41</td></tr>
                <tr><td className="py-2.5 font-bold">M / 40</td><td>38–40</td><td>30–32</td><td>UK 8 / EU 42</td></tr>
                <tr><td className="py-2.5 font-bold">L / 42</td><td>40–42</td><td>32–34</td><td>UK 9 / EU 43</td></tr>
                <tr><td className="py-2.5 font-bold">XL / 44</td><td>42–44</td><td>34–36</td><td>UK 10 / EU 44</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Support Ticket Form */}
        <div className="lg:col-span-5 surface-card rounded-3xl p-6 sm:p-8 h-fit">
          {ticketResult ? (
            <div className="space-y-4 py-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              <h2 className="editorial-title text-2xl font-semibold">Ticket Logged: {ticketResult.ticketId}</h2>
              <p className="text-xs opacity-75">{ticketResult.message}</p>
            </div>
          ) : (
            <form onSubmit={handleTicket} className="space-y-4">
              <h2 className="editorial-title text-2xl font-semibold">Message Fashion Concierge</h2>
              <input
                type="text"
                required
                value={ticket.name}
                onChange={(e) => setTicket({ ...ticket, name: e.target.value })}
                placeholder="Your Name"
                className="w-full px-4 py-3 rounded-xl surface-muted text-xs"
              />
              <input
                type="email"
                required
                value={ticket.email}
                onChange={(e) => setTicket({ ...ticket, email: e.target.value })}
                placeholder="Email Address"
                className="w-full px-4 py-3 rounded-xl surface-muted text-xs"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={ticket.subject}
                  onChange={(e) => setTicket({ ...ticket, subject: e.target.value })}
                  placeholder="Subject"
                  className="px-3.5 py-2.5 rounded-xl surface-muted text-xs"
                />
                <input
                  type="text"
                  value={ticket.orderNumber}
                  onChange={(e) => setTicket({ ...ticket, orderNumber: e.target.value })}
                  placeholder="Order ID (Optional)"
                  className="px-3.5 py-2.5 rounded-xl surface-muted text-xs"
                />
              </div>
              <textarea
                required
                rows={4}
                value={ticket.message}
                onChange={(e) => setTicket({ ...ticket, message: e.target.value })}
                placeholder="How can our stylists or fulfillment team assist you?"
                className="w-full px-4 py-3 rounded-xl surface-muted text-xs"
              />
              {error && <p className="text-xs text-[#E24E3B]">{error}</p>}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest"
              >
                Send Concierge Ticket
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function AboutPage() {
  const STORES = [
    { city: 'Mumbai Flagship', area: 'Kala Ghoda Heritage Precinct', hours: '11 AM – 9:30 PM', features: 'Personal Stylist & Couture Salon' },
    { city: 'New Delhi Atelier', area: 'Mehrauli Design District', hours: '11 AM – 9 PM', features: 'Handloom INDIE Archive' },
    { city: 'Bengaluru Studio', area: 'Indiranagar 100 Feet Road', hours: '10:30 AM – 9:30 PM', features: 'Sneaker Vault & Espresso Bar' },
    { city: 'Jaipur Craft House', area: 'C-Scheme', hours: '11 AM – 8:30 PM', features: 'Bespoke Tailoring & Zari Guild' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
      <div className="grid lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">Our Philosophy</p>
          <h1 className="editorial-title text-4xl sm:text-6xl font-semibold leading-tight">
            Reimagining Fashion Discovery Beyond Flat Grids.
          </h1>
          <p className="text-sm opacity-80 leading-relaxed">
            VÉLOURA was created to solve everything frustrating about traditional fashion megastores: visual clutter, uninspired static thumbnails, and opaque material origins. By unifying Indian handloom mastery with real-time colorway exploration and silky scroll storytelling, every visit feels like stepping into a private gallery.
          </p>
        </div>
        <div className="lg:col-span-6 rounded-3xl overflow-hidden shadow-2xl aspect-[16/10]">
          <img src="/images/hero-runway.jpg" alt="VÉLOURA Flagship" className="w-full h-full object-cover" />
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="editorial-title text-3xl font-semibold">Flagship Experience Centers</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STORES.map((s) => (
            <div key={s.city} className="surface-card rounded-2xl p-5 space-y-2">
              <MapPin className="w-5 h-5 text-[#C8A96A]" />
              <h3 className="text-base font-bold">{s.city}</h3>
              <p className="text-xs opacity-75">{s.area}</p>
              <p className="text-[11px] opacity-60">{s.hours}</p>
              <p className="text-[11px] font-semibold text-[#C8A96A] pt-1">{s.features}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function LegalPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C8A96A]">
          <ShieldCheck className="w-4 h-4" /> Transparency &amp; Policies
        </span>
        <h1 className="editorial-title text-4xl font-semibold">Privacy, Terms &amp; 14-Day Return Policy</h1>
      </div>

      <div className="space-y-6 text-sm opacity-85 leading-relaxed">
        <section className="surface-card rounded-2xl p-6 space-y-2">
          <h2 className="text-base font-bold">1. Data Privacy &amp; Security</h2>
          <p className="text-xs opacity-80">
            Member credentials are secured with salted cryptographic scrypt digests and signed httpOnly session tokens stored safely in our SQLite data layer. We never sell personal data to third-party ad brokers.
          </p>
        </section>
        <section className="surface-card rounded-2xl p-6 space-y-2">
          <h2 className="text-base font-bold">2. 14-Day Complimentary Returns</h2>
          <p className="text-xs opacity-80">
            Unworn garments with original tags and luxury packaging are eligible for complimentary courier return or instant size replacement within 14 days of delivery.
          </p>
        </section>
        <section className="surface-card rounded-2xl p-6 space-y-2">
          <h2 className="text-base font-bold">3. Authenticity Guarantee</h2>
          <p className="text-xs opacity-80">
            Every VÉLOURA LUXE and INDIE item is sourced directly from the parent design house or master artisan cooperative.
          </p>
        </section>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-5">
      <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#C8A96A]">404 Archive Miss</p>
      <h1 className="editorial-title text-5xl font-semibold">Silhouette Not Found</h1>
      <p className="text-sm opacity-75">The runway route you requested has moved or been archived.</p>
      <Link
        to="/"
        className="inline-block px-7 py-3.5 rounded-xl bg-[#0D0D10] dark:bg-[#FAF9F6] text-white dark:text-[#0D0D10] text-xs font-bold uppercase tracking-widest"
      >
        Return Home
      </Link>
    </div>
  );
}
