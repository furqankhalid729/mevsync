export interface Faq {
  q: string;
  /** One string per paragraph. */
  a: string[];
}

export interface FaqGroup {
  id: string;
  title: string;
  items: Faq[];
}

/** FAQ page content, grouped. Placeholder answers: review before launch. */
export const faqGroups: FaqGroup[] = [
  {
    id: "about",
    title: "About Mevsync",
    items: [
      {
        q: "What is Mevsync?",
        a: [
          "Mevsync is an independent branding and digital design studio.",
          "We bring business, creativity and technology together to help organisations through moments of growth and change, from the first idea to the finished product.",
        ],
      },
      {
        q: "Why work with Mevsync?",
        a: [
          "You get one senior team that covers strategy, design and engineering, so nothing gets lost between agencies.",
          "We measure our work by the outcome it creates for your business, not by the number of deliverables.",
        ],
      },
      {
        q: "Who do you work with?",
        a: ["Founders, product teams and marketing leaders, from early-stage start-ups to established companies entering a new chapter."],
      },
      {
        q: "Are we the right partner for your company?",
        a: [
          "We are a good fit when the challenge matters to the business and you want a team that is involved from the thinking to the making.",
          "If we are not the right fit, we will say so on the first call and point you somewhere better.",
        ],
      },
      {
        q: "Do you work internationally?",
        a: ["Yes. We work remotely with teams in many time zones and travel for workshops when it helps."],
      },
    ],
  },
  {
    id: "start",
    title: "Where to start",
    items: [
      {
        q: "What is the difference between a service and a program?",
        a: [
          "Services cover a specific need, such as a new identity or a website.",
          "Programs combine several services around a particular business moment, such as a launch or a fundraise.",
        ],
      },
      {
        q: "What if we are not sure what we need?",
        a: ["That is common. Start with a discovery call and we will help you define the problem before talking about solutions."],
      },
      {
        q: "Can services and programs be combined?",
        a: ["Yes. Many engagements start with a program and continue with an ongoing service like Boost."],
      },
    ],
  },
  {
    id: "programs",
    title: "Programs",
    items: [
      {
        q: "Do programs have a fixed scope?",
        a: ["Each program has a clear objective and a typical shape, and we adapt the scope to what your organisation needs."],
      },
      {
        q: "When is Foundation the right fit?",
        a: ["When a young company needs to look, sound and work like it is ready: positioning, identity and a first site."],
      },
      {
        q: "What does Investor Readiness include?",
        a: ["A clear narrative, a designed deck and supporting materials, plus coaching so the story holds up in the room."],
      },
      {
        q: "When does Global Launch make sense?",
        a: ["When you are entering new markets and need messaging, sites and campaigns that travel well."],
      },
      {
        q: "What is a Digital Reset?",
        a: ["A focused rebuild of a tired digital presence that keeps what works and fixes what does not."],
      },
      {
        q: "How does Product Discovery work?",
        a: ["Two to four weeks of research, prototyping and testing to find what is worth building before you build it."],
      },
    ],
  },
  {
    id: "services",
    title: "Services",
    items: [
      {
        q: "What can a Branding project include?",
        a: ["Research, positioning, naming, verbal and visual identity, guidelines and the launch materials that bring it to life."],
      },
      {
        q: "Do you create new brands, rebrands and brand evolutions?",
        a: ["All three. We start by understanding what to keep, what to change and why."],
      },
      {
        q: "What digital experiences do you design and build?",
        a: ["Marketing sites, web apps, product interfaces, design systems and interactive experiences."],
      },
      {
        q: "Do you handle both design and development?",
        a: ["Yes. Designers and engineers work in one team, and we hand over clean, documented code."],
      },
      {
        q: "What technologies do you use?",
        a: ["We choose the stack around your needs. Most often that means modern web frameworks, headless content systems and WebGL where it adds something."],
      },
      {
        q: "Can our team manage the website after launch?",
        a: ["Yes. We set up an editing workflow your team can use without us, and train them on it."],
      },
      {
        q: "What does Labs do?",
        a: ["Labs explores interactive, generative and spatial work, using prototypes to test big ideas quickly."],
      },
      {
        q: "What is Boost?",
        a: ["Ongoing, embedded support across brand, content and digital products, for teams that need senior capacity without hiring."],
      },
    ],
  },
  {
    id: "method",
    title: "Method and collaboration",
    items: [
      {
        q: "How do we get started?",
        a: ["With a free discovery call. In about half an hour we learn what is happening, what needs to change and whether we are the right team."],
      },
      {
        q: "How does your method work?",
        a: ["We align on the objective, explore options together, then design, build and measure in short cycles you can see and steer."],
      },
      {
        q: "How involved is the senior team?",
        a: ["Fully. The people you meet at the start are the people doing the work."],
      },
      {
        q: "How do you work with our team?",
        a: ["As an extension of it: shared channels, regular reviews and decisions made together."],
      },
      {
        q: "What if we need something urgently?",
        a: ["Tell us. We can often start fast with a smaller, focused scope and expand from there."],
      },
    ],
  },
  {
    id: "investment",
    title: "Investment, timing and delivery",
    items: [
      {
        q: "How much does it cost to work with Mevsync?",
        a: ["It depends on the scope. After the first call we share a clear range so you can plan."],
      },
      {
        q: "How long does a typical project take?",
        a: ["Brand projects usually run six to twelve weeks. Digital products range from ten weeks to a year, shipped in stages."],
      },
      {
        q: "How is pricing structured?",
        a: ["Fixed prices for defined programs and projects, monthly retainers for ongoing work."],
      },
      {
        q: "What happens after launch?",
        a: ["We measure results, fix what needs fixing and can continue with ongoing improvements through Boost."],
      },
    ],
  },
  {
    id: "results",
    title: "Results and special engagements",
    items: [
      {
        q: "What results has your work achieved?",
        a: ["We agree on what success looks like at the start and report against it. See the Impact page for examples (placeholder data)."],
      },
      {
        q: "Do you take part in pitches or RFPs?",
        a: ["Sometimes, when the brief is clear and there is room to show how we think, not just what we make."],
      },
      {
        q: "Do you work with nonprofits or take on pro bono work?",
        a: ["Yes, a small number each year for causes we care about. Get in touch and tell us about yours."],
      },
    ],
  },
];

/** Flat list kept for anything that still wants a simple Q/A list. */
export const faqs = faqGroups.flatMap((g) => g.items.map((i) => ({ q: i.q, a: i.a.join(" ") })));

export const careers = [
  { title: "Senior Product Designer", location: "Remote, Europe", type: "Full time" },
  { title: "Creative Developer", location: "Remote, Worldwide", type: "Full time" },
  { title: "Producer", location: "Hybrid, Lisbon", type: "Full time" },
  { title: "Motion Designer", location: "Remote, Europe", type: "Contract" },
];

export const clients = [
  "Northwind", "Aurora Labs", "Helio Bank", "Verde Energy", "Kite Commerce", "Lumen Museum",
  "Orbit Mobility", "Sprout Foods", "Cobalt Studio", "Atlas Telecom", "Meridian Health", "Ember Coffee",
];

export const impactStats = [
  { value: 40, suffix: "%", label: "Faster delivery" },
  { value: 35, suffix: "%+", label: "Better retention" },
  { value: 1500, suffix: "+", label: "Deliverables per year" },
  { value: 3, suffix: "x", label: "Longer user sessions" },
  { value: 12, label: "Markets launched" },
  { value: 12, suffix: "+", label: "Awards won" },
];
