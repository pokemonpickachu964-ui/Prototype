/**
 * Guidance topics shown on the Resources page. Each entry is practical
 * advice written for students and families — no fabricated publication
 * metadata, statistics or outcomes.
 */

export interface Guide {
  id: string;
  title: string;
  area: string;
  icon: 'compass' | 'calendar' | 'wallet' | 'globe' | 'chat' | 'support';
  image: string;
  imageAlt: string;
  summary: string;
  points: string[];
  body: string[];
}

export const guideAreas = [
  'Choosing a course',
  'Applications',
  'Money and aid',
  'Study destinations',
  'Interviews',
  'Student life',
] as const;

export const guides: Guide[] = [
  {
    id: 'g-choose-course',
    title: 'Choosing a course you will actually finish',
    area: 'Choosing a course',
    icon: 'compass',
    image: '/images/resources-reading.jpg',
    imageAlt: 'An open notebook, books and a mug of tea arranged on a study desk',
    summary:
      'Start with subjects you enjoy and the kind of work a course leads to — then check curriculum, prerequisites and cost against that goal.',
    points: [
      'List the subjects you genuinely enjoy, and why',
      'Read the actual curriculum, not just the course title',
      'Check prerequisites before you fall for a programme',
      'Compare duration and total cost, not tuition alone',
    ],
    body: [
      'Course titles can sound similar while teaching very different things. Two computer science degrees may emphasise theory, software engineering, or data — and those differences matter for the work you want afterwards. Spend time with module lists and project options before comparing names.',
      'Prerequisites deserve the same attention. Mathematics, a science stream, a portfolio or a language level can each open or close a route. If a requirement is missing, ask about foundation and bridging options rather than dropping the goal entirely.',
      'Finally, test every shortlisted course against your constraints: budget, location, study mode and timeline. The best course is the one you can start, afford and finish well.',
    ],
  },
  {
    id: 'g-applications',
    title: 'The application timeline, worked backwards',
    area: 'Applications',
    icon: 'calendar',
    image: '/images/about-advisors.jpg',
    imageAlt: 'Advisers planning deadlines and documents around a table',
    summary:
      'Pick your intake, then work backwards: tests, documents, statements and references each need lead time. One shared calendar prevents last-minute rushes.',
    points: [
      'Confirm deadlines for each institution, separately',
      'Book language or aptitude tests with room for a retake',
      'Draft statements early, then revise with feedback',
      'Keep one checklist per institution',
    ],
    body: [
      'Most application stress comes from discovering a deadline, test date or document requirement too late. Working backwards from your target intake turns a vague goal into a sequence: test registration, document gathering, statement drafting, reference requests, then submission.',
      'Give every stage a buffer. Tests can be rescheduled, transcripts can take weeks to arrive, and a strong statement normally needs more than one draft. A plan with slack beats a perfect plan submitted in a panic.',
      'Track progress in one place you can share with family. When everyone sees the same calendar, support helps instead of hovering.',
    ],
  },
  {
    id: 'g-money',
    title: 'Planning the full cost of study',
    area: 'Money and aid',
    icon: 'wallet',
    image: '/images/path-business.jpg',
    imageAlt: 'Students talking in a bright modern business school atrium',
    summary:
      'Tuition is only part of the number. Build a total-cost plan — living costs, insurance, travel and renewals — and map scholarship deadlines onto it.',
    points: [
      'Separate tuition from living and insurance costs',
      'Check what scholarships actually cover, and when',
      'Note renewal conditions, not just first-year awards',
      'Keep a contingency in every funding plan',
    ],
    body: [
      'A lower tuition fee does not always mean a cheaper degree. Living costs, health insurance, materials, travel and annual fee increases all belong in the total. Comparing total costs across options gives a fairer picture than headline tuition.',
      'Scholarships reward preparation: many have early deadlines and specific documents. Note award conditions carefully — some cover tuition only, some require maintaining grades, and some are automatically considered while others need a separate application.',
      'A realistic plan includes a contingency for exchange-rate movement and unexpected costs. If the plan only works when everything goes perfectly, it is not yet a plan.',
    ],
  },
  {
    id: 'g-destinations',
    title: 'Comparing countries with clear eyes',
    area: 'Study destinations',
    icon: 'globe',
    image: '/images/destination-canada.jpg',
    imageAlt: 'Students walking along a tree-lined path beside a modern campus building',
    summary:
      'Cost matters, but so do language, work rights, community and distance from home. Ask those questions in the right order, before deposits are paid.',
    points: [
      'Compare total costs in one currency, clearly labelled',
      'Check language of instruction and entry levels',
      'Understand post-study work options and their limits',
      'Visit virtually: lectures, housing, student life',
    ],
    body: [
      'Countries differ in ways that shape daily life as much as study: climate, community, food, faith, travel distance and the language spoken outside lectures. None of these is trivial when you will live somewhere for years.',
      'Work rights during and after study also vary widely, and rules change. Treat any summary — including this one — as a starting point, and confirm current rules from official sources before making a decision that depends on them.',
      'The strongest comparisons put your constraints first: budget, subjects, timeline and the kind of life you want. Destinations that pass those filters are the ones worth deep research.',
    ],
  },
  {
    id: 'g-interviews',
    title: 'Interview preparation that keeps you calm',
    area: 'Interviews',
    icon: 'chat',
    image: '/images/hero-consultation.jpg',
    imageAlt: 'A student and adviser reviewing notes together before an interview',
    summary:
      'Clear answers beat rehearsed scripts. Prepare examples from your own experience, practise out loud, and know the questions you want to ask.',
    points: [
      'Prepare short examples: challenge, action, result',
      'Practise answers out loud, not just in your head',
      'Research the course deeply enough to discuss it',
      'Prepare thoughtful questions of your own',
    ],
    body: [
      'Interviewers are usually listening for clarity and honesty: can you explain why this course, what you have done, and what you hope to gain? Short, specific examples from your own experience answer all three better than general statements.',
      'Practising out loud matters because speaking exposes vague answers that reading hides. Two or three mock conversations, with written feedback on what landed and what rambled, usually make the biggest difference.',
      'Finish by preparing your own questions about curriculum, support and assessment. A good question shows you have thought beyond admission — and helps you judge fit, too.',
    ],
  },
  {
    id: 'g-settling-in',
    title: 'Arriving and settling in, one week at a time',
    area: 'Student life',
    icon: 'support',
    image: '/images/destination-australia.jpg',
    imageAlt: 'Students sitting together at outdoor tables on a green campus lawn',
    summary:
      'Week one is logistics: documents, banking, transport and registration. Routine, community and rest come next — in that order, the first month goes easier.',
    points: [
      'Carry key documents in hand luggage, with copies saved securely',
      'Sort registration, banking and transport in week one',
      'Find campus support services before you need them',
      'Build a weekly routine you can actually keep',
    ],
    body: [
      'The first week rewards organisation. Keep essential documents accessible, complete registration early, and sort money and transport before anything else. Everything else can usually wait a few days.',
      'Then invest in routine and people: societies, study groups, faith or cultural communities, and the campus support desks. Settling in is less about seeing everything and more about having a week that feels predictable.',
      'If homesickness or workload surprises you, use support services early. They exist for exactly the questions new students feel embarrassed to ask.',
    ],
  },
];
