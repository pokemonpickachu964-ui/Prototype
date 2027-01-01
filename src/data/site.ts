/**
 * Central brand + service copy. Kept in one place so a CMS can own this
 * content without touching components.
 */

export const brand = {
  name: 'Northbridge Education',
  shortName: 'Northbridge',
  tagline: 'Admissions guidance, made clear.',
  description:
    'An admissions-guidance service helping students and families explore study options and prepare confident applications.',
  email: 'hello@northbridgeeducation.com',
  phone: '+91 98200 45678',
  phoneHref: '+919820045678',
  hours: 'Monday to Saturday, 10:00–18:00 IST',
  address: '4th Floor, Bandra East, Mumbai 400051, India',
  foundingYear: 2019,
  citiesServed: 'Mumbai, Pune, Bengaluru, Delhi NCR and remote',
};

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Study options', to: '/study-options' },
  { label: 'How it works', to: '/how-it-works' },
  { label: 'Success stories', to: '/success-stories' },
  { label: 'Resources', to: '/resources' },
  { label: 'Contact', to: '/contact' },
];

export interface Service {
  id: string;
  title: string;
  summary: string;
  details: string[];
  icon: 'compass' | 'doc' | 'chat' | 'shield' | 'wallet' | 'support';
}

export const services: Service[] = [
  {
    id: 's1',
    title: 'College and course selection',
    summary:
      'A shortlist built from your subjects, budget and the kind of work you want — not from a ranked list alone.',
    details: [
      'A structured comparison of programmes and institutions',
      'Fit checks on entry requirements and intakes',
      'A written shortlist with trade-offs explained',
    ],
    icon: 'compass',
  },
  {
    id: 's2',
    title: 'Application guidance',
    summary:
      'Step-by-step support through forms, statements and deadlines, so nothing is submitted in a rush.',
    details: [
      'Application planning with a shared deadline calendar',
      'Personal-statement and essay feedback',
      'Reference and recommendation coordination',
    ],
    icon: 'doc',
  },
  {
    id: 's3',
    title: 'Document review',
    summary:
      'A careful second read of transcripts, certificates and supporting documents, with a clear checklist.',
    details: [
      'Completeness and formatting review',
      'Translation and attestation guidance',
      'A tracked checklist for each institution',
    ],
    icon: 'shield',
  },
  {
    id: 's4',
    title: 'Interview preparation',
    summary:
      'Two structured mock interviews with written feedback, focused on clarity rather than scripts.',
    details: [
      'Common question types and how to answer them',
      'Two mock sessions with an adviser',
      'A personal preparation plan',
    ],
    icon: 'chat',
  },
  {
    id: 's5',
    title: 'Financial-aid guidance',
    summary:
      'A realistic funding plan covering tuition, living costs and aid deadlines — with contingency options.',
    details: [
      'Scholarship and assistantship search guidance',
      'A total-cost plan, not just a tuition figure',
      'Budget review before you commit',
    ],
    icon: 'wallet',
  },
  {
    id: 's6',
    title: 'Student support',
    summary:
      'Continued guidance on accommodation, arrivals and settling in — practical, not promotional.',
    details: [
      'Accommodation and arrival checklists',
      'Orientation and settling-in guidance',
      'Referrals to trusted, independent services',
    ],
    icon: 'support',
  },
];

export interface Faq {
  id: string;
  question: string;
  answer: string;
  category: 'Services' | 'Process' | 'Costs' | 'Outcomes';
}

export const faqs: Faq[] = [
  {
    id: 'f1',
    category: 'Services',
    question: 'Do you guarantee admission to a college or university?',
    answer:
      'No. We do not guarantee admission, and any service that does should be treated with caution. Admissions decisions rest with institutions. Our role is to help you understand your options, prepare a strong and honest application, and avoid avoidable mistakes.',
  },
  {
    id: 'f2',
    category: 'Services',
    question: 'Do you help with student visa applications?',
    answer:
      'We explain the typical visa steps, required documents and timelines, and we review that your paperwork is complete. We do not submit visa applications and we do not guarantee visa outcomes, which are decided by the relevant government authority.',
  },
  {
    id: 'f3',
    category: 'Process',
    question: 'How does a consultation actually work?',
    answer:
      'You choose a preferred date and time when you book. The conversation covers your academic background, interests, budget and timeline, and ends with a written summary and clear next steps — whether or not you continue with us.',
  },
  {
    id: 'f4',
    category: 'Process',
    question: 'How long does the guidance process take?',
    answer:
      'A single consultation is 45 minutes. A full application cycle typically runs across several months and depends on your deadlines. We agree a timeline with you at the start rather than leaving it open-ended.',
  },
  {
    id: 'f5',
    category: 'Costs',
    question: 'What does the free consultation cover?',
    answer:
      'The first consultation is free and carries no obligation. It covers your situation, your goals, and an honest view of the options worth exploring. Paid services are quoted separately and confirmed in writing before any work begins.',
  },
  {
    id: 'f6',
    category: 'Costs',
    question: 'How are your fees structured?',
    answer:
      'Fees depend on the service and the scope of work, and are agreed up front in writing. There are no hidden charges and no commissions built into your shortlist. Where an institution pays a referral fee, we disclose it.',
  },
  {
    id: 'f7',
    category: 'Outcomes',
    question: 'Where do the course and fee figures on this site come from?',
    answer:
      'Course listings and fee ranges are indicative, to help you compare options. Exact tuition, scholarships and entry requirements change by intake, so always confirm current details with the institution before applying. In a consultation, we check the figures behind your shortlist against current sources.',
  },
  {
    id: 'f8',
    category: 'Outcomes',
    question: 'Will studying abroad improve my job prospects?',
    answer:
      'A degree can open doors, but outcomes depend on the field, the institution, your own work and the job market. We help you evaluate the likely return honestly, including the cases where studying closer to home is the stronger choice.',
  },
];

export interface AdviserRole {
  id: string;
  title: string;
  subtitle: string;
  bio: string;
  focus: string[];
  icon: 'target' | 'doc' | 'wallet' | 'support';
}

export const adviserRoles: AdviserRole[] = [
  {
    id: 'a1',
    title: 'Senior Adviser',
    subtitle: 'Shortlisting and strategy',
    bio: 'Leads course and country shortlisting, weighing curriculum, cost and fit, and runs consultations with students and parents.',
    focus: ['Shortlisting', 'Statement review', 'Parent consultations'],
    icon: 'target',
  },
  {
    id: 'a2',
    title: 'Applications Lead',
    subtitle: 'Undergraduate and postgraduate applications',
    bio: 'Guides applicants through undergraduate and postgraduate cycles, with a focus on engineering, computer science and research-degree applications.',
    focus: ['STEM applications', 'Research proposals', 'Interview prep'],
    icon: 'doc',
  },
  {
    id: 'a3',
    title: 'Financial-Aid Adviser',
    subtitle: 'Funding plans and scholarships',
    bio: 'Builds funding plans that account for the full cost of study, so budgets are clear before a programme is chosen.',
    focus: ['Scholarships', 'Budget planning', 'Aid deadlines'],
    icon: 'wallet',
  },
  {
    id: 'a4',
    title: 'Student Support Lead',
    subtitle: 'Arrivals and settling in',
    bio: 'Handles arrivals, accommodation and the practical logistics that help a first term go smoothly.',
    focus: ['Arrivals', 'Accommodation', 'Settling in'],
    icon: 'support',
  },
];

export const steps = [
  {
    id: 'step-1',
    title: 'Tell us where you are',
    body: 'A free 45-minute call about your subjects, results so far, budget and what you enjoy studying. No preparation needed.',
    output: 'A written summary of your starting point',
  },
  {
    id: 'step-2',
    title: 'Build a realistic shortlist',
    body: 'We compare programmes across curriculum, cost, location and entry requirements, and explain why each one made the cut — or did not.',
    output: 'A shortlist with trade-offs on one page',
  },
  {
    id: 'step-3',
    title: 'Prepare the application',
    body: 'Statements, documents and references, reviewed against the actual requirements of each institution. Deadlines tracked in one calendar.',
    output: 'A complete, checked application',
  },
  {
    id: 'step-4',
    title: 'Practice and submit',
    body: 'Mock interviews with written feedback, a final consistency check, and a submission plan you control.',
    output: 'Confidence at the interview',
  },
  {
    id: 'step-5',
    title: 'Decide with clear numbers',
    body: 'When offers arrive, we compare them side by side on cost, curriculum and fit, so the decision is yours and well-informed.',
    output: 'A decision you understand',
  },
];
