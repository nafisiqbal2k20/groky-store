import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  Plus,
  Minus,
  X,
  CheckCircle2,
  GraduationCap,
  Calendar,
  MapPin,
  Stethoscope,
  Clock,
  UtensilsCrossed,
  Users,
  Vote,
  ArrowUpRight,
  Search,
} from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';

type NicheKey = 'ecommerce' | 'school' | 'election' | 'hospital' | 'restaurant';

const NICHE_META: Record<
  NicheKey,
  { title: string; subtitle: string; projectSlug: string }
> = {
  ecommerce: {
    title: 'ELEMENTS — Luxury Monochrome Commerce',
    subtitle: 'E-Commerce Website Live Demo',
    projectSlug: 'elements-monochrome-ecommerce',
  },
  school: {
    title: 'GLOBAL ACADEMY — Smart Campus Portal',
    subtitle: 'School Website Live Demo',
    projectSlug: 'global-academy-school-portal',
  },
  election: {
    title: 'ELIZA VANCE 2026 — Civic Campaign Hub',
    subtitle: 'Election Candidate Website Live Demo',
    projectSlug: 'vance-2026-election-campaign',
  },
  hospital: {
    title: 'MERCY GENERAL — Smart Hospital Portal',
    subtitle: 'Hospital Website Live Demo',
    projectSlug: 'mercy-general-hospital-portal',
  },
  restaurant: {
    title: 'NOCTURNE — Fine Dining Digital Menu',
    subtitle: 'Restaurant Menu Website Live Demo',
    projectSlug: 'nocturne-fine-dining-menu',
  },
};

function EcommerceDemo() {
  const products = [
    { id: 1, name: 'Chrono No. 08 Timepiece', category: 'Timepieces', price: 495, stock: 'In Stock' },
    { id: 2, name: 'Alpha 35mm Rangefinder', category: 'Optics', price: 1250, stock: 'Limited' },
    { id: 3, name: 'Architectural Leather Sneaker', category: 'Footwear', price: 380, stock: 'In Stock' },
    { id: 4, name: 'Monolith Matte Backpack', category: 'Carry', price: 250, stock: 'In Stock' },
    { id: 5, name: 'Heavyweight Merino Knit', category: 'Apparel', price: 260, stock: 'In Stock' },
    { id: 6, name: 'Obsidian Desk Lamp', category: 'Objects', price: 340, stock: 'In Stock' },
  ];

  const [cat, setCat] = useState('All');
  const [cart, setCart] = useState<{ id: number; name: string; price: number; qty: number }[]>([
    { id: 1, name: 'Chrono No. 08 Timepiece', price: 495, qty: 1 },
  ]);
  const [bagOpen, setBagOpen] = useState(false);
  const [ordered, setOrdered] = useState(false);

  const categories = ['All', 'Timepieces', 'Optics', 'Apparel', 'Carry', 'Footwear', 'Objects'];
  const visible = cat === 'All' ? products : products.filter((p) => p.category === cat);

  const addToCart = (p: (typeof products)[number]) => {
    setOrdered(false);
    setCart((prev) => {
      const existing = prev.find((item) => item.id === p.id);
      if (existing) {
        return prev.map((item) => (item.id === p.id ? { ...item, qty: item.qty + 1 } : item));
      }
      return [...prev, { id: p.id, name: p.name, price: p.price, qty: 1 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalAmount = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-xs tracking-[0.2em] text-zinc-400 uppercase">Flagship Storefront</p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white">ELEMENTS</h1>
        </div>
        <button
          type="button"
          onClick={() => setBagOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Bag ({totalCount})</span>
        </button>
      </div>

      <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
              cat === c
                ? 'bg-white text-black'
                : 'border border-white/12 bg-white/[0.04] text-zinc-300 hover:text-white'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between rounded-2xl border border-white/12 bg-white/[0.04] p-5"
          >
            <div>
              <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-white/10 bg-[#121212] p-6 text-center">
                <div>
                  <p className="font-mono-tabular text-xs text-zinc-500">{p.category}</p>
                  <p className="mt-2 font-display text-lg font-semibold text-white">{p.name}</p>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="font-medium text-white">{p.name}</span>
                <span className="font-mono-tabular text-zinc-300">${p.price}</span>
              </div>
              <p className="mt-1 text-xs text-zinc-500">{p.stock}</p>
            </div>
            <button
              type="button"
              onClick={() => addToCart(p)}
              className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] text-xs font-medium text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add to Bag</span>
            </button>
          </div>
        ))}
      </div>

      {bagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setBagOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#111111] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-display text-lg font-semibold text-white">Shopping Bag</h2>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto py-5">
              {cart.length === 0 ? (
                <p className="text-sm text-zinc-400">Your bag is empty.</p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-white">{item.name}</p>
                      <p className="font-mono-tabular text-xs text-zinc-400">${item.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        className="rounded-md border border-white/15 p-1 text-zinc-300 hover:text-white cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center font-mono-tabular text-xs">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        className="rounded-md border border-white/15 p-1 text-zinc-300 hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>Subtotal</span>
                <span className="font-mono-tabular">${totalAmount.toLocaleString()}</span>
              </div>
              {ordered ? (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-3 text-xs text-white">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Demo order confirmed! Full checkout integrates with your gateway.</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={() => setOrdered(true)}
                  className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-white text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-40 cursor-pointer"
                >
                  Simulate Checkout
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SchoolDemo() {
  const [division, setDivision] = useState<'undergrad' | 'ib' | 'graduate'>('undergrad');
  const [applied, setApplied] = useState(false);
  const [applicantName, setApplicantName] = useState('');

  const programs = {
    undergrad: [
      { code: 'CS-401', title: 'Computer Science & AI Systems', seats: '120 Seats', duration: '4 Years' },
      { code: 'AR-210', title: 'Architectural Design & Urbanism', seats: '60 Seats', duration: '4 Years' },
      { code: 'EC-305', title: 'Quantitative Economics', seats: '90 Seats', duration: '4 Years' },
    ],
    ib: [
      { code: 'IB-DP', title: 'International Baccalaureate Diploma', seats: '80 Seats', duration: '2 Years' },
      { code: 'STEM-X', title: 'Honors Robotics & Sciences Track', seats: '45 Seats', duration: '4 Years' },
      { code: 'HUM-12', title: 'Global Leadership & Humanities', seats: '60 Seats', duration: '4 Years' },
    ],
    graduate: [
      { code: 'MS-AI', title: 'M.Sc. Applied Machine Learning', seats: '40 Seats', duration: '2 Years' },
      { code: 'MBA-T', title: 'Executive Technology MBA', seats: '50 Seats', duration: '18 Months' },
      { code: 'PHD-R', title: 'Doctoral Research Fellowship', seats: '15 Seats', duration: '4 Years' },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-black">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">GLOBAL ACADEMY</h1>
              <p className="text-xs text-zinc-400">Admissions Open for 2026–2027 Academic Session</p>
            </div>
          </div>
          <div className="flex gap-2">
            {(
              [
                ['undergrad', 'Undergraduate'],
                ['ib', 'K-12 & IB'],
                ['graduate', 'Graduate'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDivision(key)}
                className={`rounded-full px-4 py-2 text-xs font-medium cursor-pointer ${
                  division === key
                    ? 'bg-white text-black'
                    : 'border border-white/12 bg-white/[0.04] text-zinc-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {programs[division].map((prog) => (
            <div key={prog.code} className="rounded-2xl border border-white/10 bg-[#111111] p-5">
              <span className="font-mono-tabular text-xs text-zinc-400">{prog.code}</span>
              <h3 className="mt-2 font-display text-base font-semibold text-white">{prog.title}</h3>
              <p className="mt-3 font-mono-tabular text-xs text-zinc-400">
                {prog.duration} · {prog.seats}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-6">
          <h2 className="font-display text-lg font-semibold text-white">Academic Calendar</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <span className="text-zinc-200">Early Decision Applications</span>
              <span className="font-mono-tabular text-xs text-zinc-400">Jan 15</span>
            </li>
            <li className="flex items-center justify-between border-b border-white/[0.08] pb-2.5">
              <span className="text-zinc-200">Scholarship Assessment</span>
              <span className="font-mono-tabular text-xs text-zinc-400">Feb 20</span>
            </li>
            <li className="flex items-center justify-between">
              <span className="text-zinc-200">Campus Orientation Week</span>
              <span className="font-mono-tabular text-xs text-zinc-400">Aug 28</span>
            </li>
          </ul>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (applicantName.trim()) setApplied(true);
          }}
          className="rounded-2xl border border-white/12 bg-white/[0.04] p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-white">Quick Admission Inquiry</h2>
          <input
            value={applicantName}
            onChange={(e) => {
              setApplicantName(e.target.value);
              setApplied(false);
            }}
            placeholder="Student Full Name"
            required
            className="h-11 w-full rounded-xl border border-white/12 bg-[#111111] px-3.5 text-sm text-white placeholder:text-zinc-500"
          />
          {applied ? (
            <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-3 text-xs text-white">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Admissions packet requested for {applicantName}.</span>
            </div>
          ) : (
            <button
              type="submit"
              className="h-11 w-full rounded-full bg-white text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
            >
              Request Prospectus &amp; Apply
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

function ElectionDemo() {
  const [selectedPolicy, setSelectedPolicy] = useState(0);
  const [volunteerEmail, setVolunteerEmail] = useState('');
  const [pledged, setPledged] = useState(false);

  const policies = [
    {
      title: 'Education & Youth Innovation',
      metric: '$420M Modern School Fund',
      detail: 'Upgrading STEM laboratories, digital connectivity, and teacher compensation across every district.',
    },
    {
      title: 'Affordable Housing & Transit',
      metric: '18,000 New Urban Units',
      detail: 'Fast-tracking mixed-income housing permits paired with clean electric commuter corridors.',
    },
    {
      title: 'Healthcare Access & Clinics',
      metric: '24/7 Neighborhood Care',
      detail: 'Expanding community diagnostic clinics and reducing prescription out-of-pocket costs by 35%.',
    },
    {
      title: 'Transparent Digital Governance',
      metric: '100% Open Public Budgets',
      detail: 'Real-time municipal spending dashboards so every citizen can audit public contracts.',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div className="rounded-3xl border border-white/12 bg-white/[0.04] p-8 sm:p-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-zinc-400">
              <Vote className="h-3.5 w-3.5" />
              <span>Campaign 2026</span>
            </span>
            <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-white">
              ELIZA VANCE
            </h1>
            <p className="mt-2 max-w-xl text-sm text-zinc-300">
              Accountable leadership focused on public schools, clean infrastructure, and transparent local governance.
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-[#111111] px-6 py-4 text-right">
            <p className="font-mono-tabular text-2xl font-bold text-white">14,820</p>
            <p className="text-xs text-zinc-400">Verified District Supporters</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-white">Policy Manifesto</h2>
          {policies.map((p, idx) => (
            <button
              key={p.title}
              type="button"
              onClick={() => setSelectedPolicy(idx)}
              className={`w-full rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                selectedPolicy === idx
                  ? 'border-white bg-white text-black'
                  : 'border-white/12 bg-white/[0.04] text-white hover:border-white/25'
              }`}
            >
              <p className="font-display text-sm font-semibold">{p.title}</p>
              <p
                className={`mt-1 font-mono-tabular text-xs ${
                  selectedPolicy === idx ? 'text-zinc-700' : 'text-zinc-400'
                }`}
              >
                {p.metric}
              </p>
            </button>
          ))}
        </div>

        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-white/12 bg-[#111111] p-6 sm:p-8">
            <p className="font-mono-tabular text-xs text-zinc-400">
              Target Milestone · {policies[selectedPolicy].metric}
            </p>
            <h3 className="mt-2 font-display text-2xl font-bold text-white">
              {policies[selectedPolicy].title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              {policies[selectedPolicy].detail}
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (volunteerEmail.trim()) setPledged(true);
            }}
            className="rounded-2xl border border-white/12 bg-white/[0.04] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">Join Town Hall &amp; Volunteer</h3>
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                <MapPin className="h-3.5 w-3.5" />
                <span>District Civic Hall · Sat 5 PM</span>
              </span>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                value={volunteerEmail}
                onChange={(e) => {
                  setVolunteerEmail(e.target.value);
                  setPledged(false);
                }}
                placeholder="Enter your email to RSVP..."
                required
                className="h-11 flex-1 rounded-xl border border-white/12 bg-[#111111] px-3.5 text-sm text-white placeholder:text-zinc-500"
              />
              <button
                type="submit"
                className="h-11 rounded-full bg-white px-6 text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
              >
                Count Me In
              </button>
            </div>
            {pledged && (
              <p className="text-xs text-white">
                Confirmed! Campaign schedule sent to {volunteerEmail}.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

function HospitalDemo() {
  const doctors = [
    { id: 1, name: 'Dr. Anya Sharma', dept: 'Cardiology', slots: ['10:00 AM', '02:30 PM', '04:15 PM'] },
    { id: 2, name: 'Dr. David Chen', dept: 'Neurology', slots: ['09:30 AM', '11:45 AM', '03:00 PM'] },
    { id: 3, name: 'Dr. Sarah Lee', dept: 'Pediatrics', slots: ['10:15 AM', '01:00 PM', '05:00 PM'] },
    { id: 4, name: 'Dr. Imran Karim', dept: 'Orthopedics', slots: ['08:45 AM', '12:30 PM', '04:45 PM'] },
  ];

  const [deptFilter, setDeptFilter] = useState('All');
  const [selectedDoc, setSelectedDoc] = useState(doctors[0]);
  const [selectedSlot, setSelectedSlot] = useState(doctors[0].slots[0]);
  const [booked, setBooked] = useState(false);

  const visibleDoctors =
    deptFilter === 'All' ? doctors : doctors.filter((d) => d.dept === deptFilter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-black">
            <Stethoscope className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold text-white">MERCY GENERAL HOSPITAL</h1>
            <p className="text-xs text-zinc-400">24/7 Emergency Care &amp; Specialist Appointment Portal</p>
          </div>
        </div>
        <div className="flex gap-6 font-mono-tabular text-xs">
          <div>
            <p className="text-zinc-500">ER Wait Avg</p>
            <p className="text-base font-semibold text-white">18 min</p>
          </div>
          <div>
            <p className="text-zinc-500">Doctors On Duty</p>
            <p className="text-base font-semibold text-white">34</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {['All', 'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics'].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDeptFilter(d)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer ${
              deptFilter === d
                ? 'bg-white text-black'
                : 'border border-white/12 bg-white/[0.04] text-zinc-300'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          {visibleDoctors.map((doc) => (
            <button
              key={doc.id}
              type="button"
              onClick={() => {
                setSelectedDoc(doc);
                setSelectedSlot(doc.slots[0]);
                setBooked(false);
              }}
              className={`flex w-full items-center justify-between rounded-2xl border p-5 text-left transition-colors cursor-pointer ${
                selectedDoc.id === doc.id
                  ? 'border-white bg-white/[0.08]'
                  : 'border-white/12 bg-white/[0.04] hover:border-white/25'
              }`}
            >
              <div>
                <p className="font-display text-base font-semibold text-white">{doc.name}</p>
                <p className="mt-1 text-xs text-zinc-400">{doc.dept} Specialist</p>
              </div>
              <span className="font-mono-tabular text-xs text-zinc-300">
                {doc.slots.length} Slots Open
              </span>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-white/12 bg-[#111111] p-6 lg:col-span-5 space-y-5">
          <h2 className="font-display text-lg font-semibold text-white">Book Consultation</h2>
          <div>
            <p className="text-xs text-zinc-400">Selected Specialist</p>
            <p className="mt-1 font-medium text-white">
              {selectedDoc.name} · {selectedDoc.dept}
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs text-zinc-400">Available Time Slots</p>
            <div className="grid grid-cols-3 gap-2">
              {selectedDoc.slots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    setSelectedSlot(slot);
                    setBooked(false);
                  }}
                  className={`rounded-xl border py-2.5 font-mono-tabular text-xs cursor-pointer ${
                    selectedSlot === slot
                      ? 'border-white bg-white text-black font-semibold'
                      : 'border-white/12 bg-white/[0.03] text-zinc-300'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          {booked ? (
            <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-3.5 text-xs text-white">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Appointment confirmed with {selectedDoc.name} at {selectedSlot}.
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setBooked(true)}
              className="h-11 w-full rounded-full bg-white text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
            >
              Confirm Appointment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function RestaurantDemo() {
  const menuItems = [
    { id: 1, course: 'Starters', name: 'Seared Hokkaido Scallops', price: 28, notes: 'Saffron emulsion, pickled fennel, herb oil', tag: 'GF' },
    { id: 2, course: 'Starters', name: 'Charred Maitake Tartlet', price: 22, notes: 'Black truffle custard, aged parmesan crisp', tag: 'V' },
    { id: 3, course: 'Mains', name: 'Dry-Aged Wagyu Striploin', price: 68, notes: 'Smoked bone marrow jus, pomme purée', tag: 'GF' },
    { id: 4, course: 'Mains', name: 'Wild Turbot Meunière', price: 54, notes: 'Brown butter capers, sea asparagus', tag: 'GF' },
    { id: 5, course: 'Desserts', name: '70% Valrhona Dark Soufflé', price: 19, notes: 'Tahitian vanilla bean gelato', tag: 'V' },
    { id: 6, course: 'Tasting', name: 'Seven-Course Chef Nocturne', price: 145, notes: 'Full seasonal progression with optional pairing', tag: 'Chef' },
  ];

  const [course, setCourse] = useState('All');
  const [guests, setGuests] = useState(2);
  const [timeSlot, setTimeSlot] = useState('7:30 PM');
  const [reserved, setReserved] = useState(false);

  const visible = course === 'All' ? menuItems : menuItems.filter((m) => m.course === course);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-black">
            <UtensilsCrossed className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-white">NOCTURNE</h1>
            <p className="text-xs text-zinc-400">Contemporary Tasting Room &amp; Digital Menu</p>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          {['All', 'Starters', 'Mains', 'Desserts', 'Tasting'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCourse(c)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer ${
                course === c
                  ? 'bg-white text-black'
                  : 'border border-white/12 bg-white/[0.04] text-zinc-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {visible.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.04] p-5"
            >
              <div>
                <div className="flex items-center gap-2.5 text-xs text-zinc-400">
                  <span>{item.course}</span>
                  <span>·</span>
                  <span className="font-mono-tabular">{item.tag}</span>
                </div>
                <h3 className="mt-1 font-display text-lg font-semibold text-white">{item.name}</h3>
                <p className="mt-1 text-sm text-zinc-400">{item.notes}</p>
              </div>
              <span className="font-mono-tabular text-base font-semibold text-white">
                ${item.price}
              </span>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-white/12 bg-[#111111] p-6 lg:col-span-4 space-y-5 h-fit">
          <h2 className="font-display text-lg font-semibold text-white">Reserve a Table</h2>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs text-zinc-400">
              <Users className="h-3.5 w-3.5" />
              <span>Guests</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[2, 4, 6, 8].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    setGuests(g);
                    setReserved(false);
                  }}
                  className={`rounded-xl border py-2 font-mono-tabular text-xs cursor-pointer ${
                    guests === g
                      ? 'border-white bg-white text-black font-semibold'
                      : 'border-white/12 bg-white/[0.03] text-zinc-300'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs text-zinc-400">
              <Clock className="h-3.5 w-3.5" />
              <span>Evening Seating</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {['6:30 PM', '7:30 PM', '8:30 PM', '9:15 PM'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTimeSlot(t);
                    setReserved(false);
                  }}
                  className={`rounded-xl border py-2 font-mono-tabular text-xs cursor-pointer ${
                    timeSlot === t
                      ? 'border-white bg-white text-black font-semibold'
                      : 'border-white/12 bg-white/[0.03] text-zinc-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {reserved ? (
            <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-3.5 text-xs text-white">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                Table for {guests} confirmed at {timeSlot}.
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setReserved(true)}
              className="h-11 w-full rounded-full bg-white text-xs font-semibold text-black hover:bg-zinc-200 cursor-pointer"
            >
              Book Table
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function LiveDemoPage() {
  const { niche } = useParams<{ niche: string }>();
  const key = (niche && niche in NICHE_META ? niche : 'ecommerce') as NicheKey;
  const meta = NICHE_META[key];

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <SeoHead
        title={`${meta.title} — GROKY Live Demo`}
        description={`Interactive live demonstration of ${meta.title} engineered by GROKY.`}
        noIndex={true}
      />

      {/* Top Interactive Demo Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#0c0c0c]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Catalog</span>
            </Link>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{meta.title}</p>
              <p className="hidden sm:block text-[11px] text-zinc-400">{meta.subtitle}</p>
            </div>
          </div>

          <Link
            to={`/projects/${meta.projectSlug}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-black whitespace-nowrap shrink-0 hover:bg-zinc-200"
          >
            <span>Order / Customize</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="pb-16">
        {key === 'ecommerce' && <EcommerceDemo />}
        {key === 'school' && <SchoolDemo />}
        {key === 'election' && <ElectionDemo />}
        {key === 'hospital' && <HospitalDemo />}
        {key === 'restaurant' && <RestaurantDemo />}
      </main>
    </div>
  );
}
