/**
 * Example student journeys shown in the testimonial-style carousel and on the
 * Success Stories page. Each entry describes a common starting point and the
 * kind of guidance that helps — not a named client or a claimed outcome.
 */

export interface Journey {
  id: string;
  audience: string;
  quote: string;
  focus: string;
}

export const journeys: Journey[] = [
  {
    id: 'j-01',
    audience: 'Parent of an undergraduate applicant',
    quote:
      'We were comparing three countries with no clear starting point. The adviser mapped our budget, the subjects our daughter enjoys, and the application deadlines onto one page. That single page changed the whole conversation at home.',
    focus: 'Study-option comparison',
  },
  {
    id: 'j-02',
    audience: 'Graduate applicant',
    quote:
      'The document review was precise. My statement of purpose went through four drafts, and each round of feedback explained why a change helped. I understood my own application better by the end of it.',
    focus: 'Application and document review',
  },
  {
    id: 'j-03',
    audience: 'Working professional, part-time study',
    quote:
      'As someone working full time, I needed a programme that fit my schedule rather than the other way around. We shortlisted hybrid and online options honestly, including the ones that were not a good fit.',
    focus: 'Part-time and hybrid study',
  },
  {
    id: 'j-04',
    audience: 'High-school student',
    quote:
      'The interview practice was the most useful hour I spent all year. Two mock sessions, specific feedback on how I answered, and a list of questions to prepare. I walked into the real interview feeling ready rather than rehearsed.',
    focus: 'Interview preparation',
  },
  {
    id: 'j-05',
    audience: 'International master applicant',
    quote:
      'Financial-aid guidance saved us from a costly misunderstanding about deadlines. We built a funding plan with realistic contingencies instead of hoping everything would work out.',
    focus: 'Financial-aid planning',
  },
];
