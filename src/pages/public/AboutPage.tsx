import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PublicLayout } from '../../components/public/PublicLayout';
import { SeoHead } from '../../components/common/SeoHead';
import { BrandLogo } from '../../components/common/BrandLogo';

const METHODOLOGY = [
  {
    step: '01',
    name: 'Think',
    summary:
      'Every product starts with rigorous architectural clarity. We map customer journeys, operational bottlenecks, and commercial metrics before designing a single screen.',
  },
  {
    step: '02',
    name: 'Create',
    summary:
      'Our design language strips away visual noise. High-contrast monochrome surfaces, crisp typographic hierarchy, and purposeful motion give your brand immediate authority.',
  },
  {
    step: '03',
    name: 'Execute',
    summary:
      'We build with modern full-stack engineering—TypeScript, React, Next.js, Cloud Firestore, and resilient security architecture designed to scale cleanly from day one.',
  },
  {
    step: '04',
    name: 'Grow',
    summary:
      'From search-engine optimization to conversion-tuned WhatsApp lead pipelines, our platforms are engineered to turn visitor attention into concrete business inquiries.',
  },
];

export function AboutPage() {
  return (
    <PublicLayout>
      <SeoHead
        title="About GROKY — Digital Engineering & Creative Store"
        description="Think. Create. Execute. Grow. Learn how GROKY designs and engineers high-contrast digital products for ambitious brands."
        canonicalPath="/about"
      />

      <section className="border-b border-white/[0.08]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mb-6">
            <BrandLogo size="lg" suffix="Store" />
          </div>
          <p className="text-xs font-medium tracking-[0.18em] text-zinc-400 uppercase">
            About the Store
          </p>
          <h1
            className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            Built for founders and teams who refuse generic software.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
            GROKY is a specialized digital product store combining interface
            architecture, full-stack engineering, and conversion strategy. Rather
            than selling bloated agency retainers, we maintain a curated catalog
            of battle-tested digital systems that we customize or engineer fresh
            for ambitious brands.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              to="/projects"
              className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-sm font-semibold text-black hover:bg-zinc-200"
            >
              <span>Explore Our Work</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-7 text-sm font-medium text-white hover:bg-white/[0.08]"
            >
              <span>Contact GROKY</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Think. Create. Execute. Grow.
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Four disciplined phases guiding every engagement from discovery to launch.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {METHODOLOGY.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-white/[0.12] bg-white/[0.04] p-8 backdrop-blur-md"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <h3 className="font-display text-xl font-semibold text-white">
                  {item.name}
                </h3>
                <span className="font-mono-tabular text-xs text-zinc-400">
                  {item.step}
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
