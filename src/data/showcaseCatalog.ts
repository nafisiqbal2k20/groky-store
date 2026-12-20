import type { Category, CategoryInput, Project, ProjectInput } from '../types';

function getOrigin(): string {
  return typeof window !== 'undefined' ? window.location.origin : 'https://groky.studio';
}

export const SHOWCASE_CATEGORIES_SEED: Array<{ id: string; data: CategoryInput }> = [
  {
    id: 'ecommerce-website',
    data: {
      name: 'E-Commerce Website',
      slug: 'ecommerce-website',
      description:
        'High-converting online storefronts with dynamic product filtering, cart drawers, inventory tracking, and seamless checkout flows.',
      icon: 'ShoppingBag',
      coverImage: '/src/assets/images/demo_ecommerce_showcase_1797600932449.jpg',
      sortOrder: 1,
      isActive: true,
    },
  },
  {
    id: 'school-website',
    data: {
      name: 'School Website',
      slug: 'school-website',
      description:
        'Modern academic portals featuring online admissions, curriculum explorers, faculty directories, and student dashboards.',
      icon: 'Globe',
      coverImage: '/src/assets/images/demo_school_showcase_1797600934527.jpg',
      sortOrder: 2,
      isActive: true,
    },
  },
  {
    id: 'election-candidate-website',
    data: {
      name: 'Election Candidate Website',
      slug: 'election-candidate-website',
      description:
        'Persuasive civic campaign platforms with policy manifestos, town hall event schedules, supporter pledges, and volunteer signups.',
      icon: 'Sparkles',
      coverImage: '/src/assets/images/demo_election_showcase_1797600934439.jpg',
      sortOrder: 3,
      isActive: true,
    },
  },
  {
    id: 'hospital-website',
    data: {
      name: 'Hospital Website',
      slug: 'hospital-website',
      description:
        'Trusted healthcare portals with specialist doctor directories, real-time appointment booking, and emergency department status.',
      icon: 'Layers',
      coverImage: '/src/assets/images/demo_hospital_showcase_1797600935747.jpg',
      sortOrder: 4,
      isActive: true,
    },
  },
  {
    id: 'restaurant-menu-website',
    data: {
      name: 'Restaurant Menu Website',
      slug: 'restaurant-menu-website',
      description:
        'Editorial hospitality websites with interactive multi-course digital menus, dietary filters, chef notes, and instant table reservations.',
      icon: 'Box',
      coverImage: '/src/assets/images/demo_restaurant_showcase_1797600935613.jpg',
      sortOrder: 5,
      isActive: true,
    },
  },
];

export function getShowcaseProjectsSeed(): Array<{ id: string; data: ProjectInput }> {
  const origin = getOrigin();
  return [
    {
      id: 'elements-monochrome-ecommerce',
      data: {
        name: 'ELEMENTS Luxury Storefront',
        slug: 'elements-monochrome-ecommerce',
        categoryId: 'ecommerce-website',
        shortDescription:
          'An editorial monochrome e-commerce flagship with live collection filters, slide-out shopping bag, and instant inventory states.',
        description:
          'Built for modern retail and luxury direct-to-consumer brands demanding sub-second product browsing. Includes dynamic category filtering, persistent shopping bag drawer with live subtotal calculation, stock indicators, and modular payment gateway readiness.',
        thumbnail: '/src/assets/images/demo_ecommerce_showcase_1797600932449.jpg',
        images: [
          '/src/assets/images/demo_ecommerce_showcase_1797600932449.jpg',
          '/src/assets/images/project_groky_identity_1797600118336.jpg',
          '/src/assets/images/hero_glass_sculpture_1797600118160.jpg',
        ],
        features: [
          'Interactive category tabs & instant product filtering',
          'Slide-over shopping bag drawer with quantity controls',
          'Mobile-first responsive catalog & order simulation',
          'Admin inventory, pricing & variant management ready',
        ],
        technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Cloud Firestore'],
        demoUrl: `${origin}/demo/ecommerce`,
        isFeatured: true,
        isActive: true,
        sortOrder: 1,
        seoTitle: 'ELEMENTS Luxury E-Commerce Storefront | GROKY',
        seoDescription:
          'Advanced monochrome e-commerce platform with interactive bag drawer and dynamic collection filtering.',
      },
    },
    {
      id: 'global-academy-school-portal',
      data: {
        name: 'Global Academy Smart Campus Portal',
        slug: 'global-academy-school-portal',
        categoryId: 'school-website',
        shortDescription:
          'A unified school and university portal featuring academic division tracks, admissions intake, and live calendar milestones.',
        description:
          'Designed for forward-thinking schools, international academies, and universities. Connects prospective families with interactive Undergraduate, K-12 IB, and Graduate program explorers alongside an admissions inquiry pipeline and academic calendar.',
        thumbnail: '/src/assets/images/demo_school_showcase_1797600934527.jpg',
        images: [
          '/src/assets/images/demo_school_showcase_1797600934527.jpg',
          '/src/assets/images/project_nova_dashboard_1797600116725.jpg',
          '/src/assets/images/hero_glass_sculpture_1797600118160.jpg',
        ],
        features: [
          'Multi-division academic program switcher (K-12, Undergrad, Grad)',
          'Online admission & prospectus request pipeline',
          'Structured academic calendar & key deadline tracker',
          'Student & parent portal architecture ready',
        ],
        technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Firebase Auth'],
        demoUrl: `${origin}/demo/school`,
        isFeatured: true,
        isActive: true,
        sortOrder: 2,
        seoTitle: 'Global Academy School Website Portal | GROKY',
        seoDescription:
          'Complete international school and campus admissions web platform engineered by GROKY.',
      },
    },
    {
      id: 'vance-2026-election-campaign',
      data: {
        name: 'Eliza Vance 2026 Civic Campaign Hub',
        slug: 'vance-2026-election-campaign',
        categoryId: 'election-candidate-website',
        shortDescription:
          'High-impact election candidate platform with interactive policy manifestos, supporter counter, and town hall RSVP capture.',
        description:
          'Engineered to build voter trust and mobilize grassroots communities. Features an interactive policy manifesto breakdown with measurable district milestones, live supporter metrics, town hall event schedules, and instant volunteer registration.',
        thumbnail: '/src/assets/images/demo_election_showcase_1797600934439.jpg',
        images: [
          '/src/assets/images/demo_election_showcase_1797600934439.jpg',
          '/src/assets/images/project_ai_automation_1797600119804.jpg',
          '/src/assets/images/hero_glass_sculpture_1797600118160.jpg',
        ],
        features: [
          'Interactive policy manifesto explorer with key metrics',
          'Town hall schedule & volunteer email RSVP capture',
          'High-contrast editorial typography for mobile voters',
          'Press kit & grassroots endorsement modules',
        ],
        technologies: ['Next.js', 'TypeScript', 'Framer Motion', 'Cloud Firestore'],
        demoUrl: `${origin}/demo/election`,
        isFeatured: true,
        isActive: true,
        sortOrder: 3,
        seoTitle: 'Election Candidate Campaign Platform | GROKY',
        seoDescription:
          'Modern political candidate and civic campaign website with manifesto explorer and volunteer signup.',
      },
    },
    {
      id: 'mercy-general-hospital-portal',
      data: {
        name: 'Mercy General Hospital & Care Portal',
        slug: 'mercy-general-hospital-portal',
        categoryId: 'hospital-website',
        shortDescription:
          'Precision hospital portal featuring specialist doctor directories, department filters, and instant consultation slot booking.',
        description:
          'Built to give patients immediate clarity during urgent or routine care decisions. Combines live emergency room wait metrics, a searchable specialist doctor directory across Cardiology, Neurology, and Pediatrics, and one-click appointment slot scheduling.',
        thumbnail: '/src/assets/images/demo_hospital_showcase_1797600935747.jpg',
        images: [
          '/src/assets/images/demo_hospital_showcase_1797600935747.jpg',
          '/src/assets/images/project_nova_dashboard_1797600116725.jpg',
          '/src/assets/images/hero_glass_sculpture_1797600118160.jpg',
        ],
        features: [
          'Department-filtered specialist doctor directory',
          'Real-time time-slot consultation booking engine',
          'Live ER wait-time & doctors-on-duty status strip',
          'Accessible WCAG AA patient-first interface',
        ],
        technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Cloud Firestore'],
        demoUrl: `${origin}/demo/hospital`,
        isFeatured: true,
        isActive: true,
        sortOrder: 4,
        seoTitle: 'Mercy General Hospital & Appointment Portal | GROKY',
        seoDescription:
          'Modern healthcare and hospital web application with doctor search and appointment scheduling.',
      },
    },
    {
      id: 'nocturne-fine-dining-menu',
      data: {
        name: 'Nocturne Interactive Dining & Menu',
        slug: 'nocturne-fine-dining-menu',
        categoryId: 'restaurant-menu-website',
        shortDescription:
          'An atmospheric fine-dining digital menu with interactive course tabs, dietary tags, and real-time table reservation booking.',
        description:
          'Crafted for flagship restaurants, lounges, and boutique culinary concepts. Showcases seasonal tasting progressions, dietary labels (GF, Vegetarian), chef pairing notes, and an integrated table reservation flow by party size and evening seating.',
        thumbnail: '/src/assets/images/demo_restaurant_showcase_1797600935613.jpg',
        images: [
          '/src/assets/images/demo_restaurant_showcase_1797600935613.jpg',
          '/src/assets/images/project_restro_showcase_1797600117596.jpg',
          '/src/assets/images/hero_glass_sculpture_1797600118160.jpg',
        ],
        features: [
          'Interactive course-by-course digital menu tabs',
          'Dietary indicators & chef tasting notes per dish',
          'Party size & evening seating table reservation widget',
          'QR table menu & mobile ordering ready',
        ],
        technologies: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
        demoUrl: `${origin}/demo/restaurant`,
        isFeatured: true,
        isActive: true,
        sortOrder: 5,
        seoTitle: 'Nocturne Fine Dining Digital Menu Website | GROKY',
        seoDescription:
          'Interactive restaurant digital menu and table reservation platform by GROKY.',
      },
    },
  ];
}

export function getShowcaseCategoriesPublic(): Category[] {
  return SHOWCASE_CATEGORIES_SEED.map((c) => ({
    id: c.id,
    ...c.data,
    createdAt: new Date(),
  }));
}

export function getShowcaseProjectsPublic(): Project[] {
  return getShowcaseProjectsSeed().map((p) => ({
    id: p.id,
    ...p.data,
    createdAt: new Date(),
    updatedAt: new Date(),
  }));
}
