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

/**
 * General questions about MEVSYNC, from mevsync.com. The FAQ page adds one
 * group per service after these, from each service's FAQs in the CRM.
 */
export const generalFaqs: FaqGroup = {
  id: "about",
  title: "About MEVSYNC",
  items: [
    {
      q: "What does MEVSYNC do?",
      a: [
        "MEVSYNC is a strategy-led technology and creative partner. We help ambitious businesses turn ideas into digital products that can ship and scale, including websites, custom software, mobile apps, AI and automation, branding, marketing, cloud, and eCommerce.",
      ],
    },
    {
      q: "Where does MEVSYNC work?",
      a: [
        "MEVSYNC works with companies in the United States, the United Arab Emirates, and the United Kingdom, from offices in Dubai, Islamabad and Cape Town.",
      ],
    },
    {
      q: "Who is MEVSYNC best suited for?",
      a: [
        "Leadership teams whose plans for growth are ahead of their current website, software, or operations. If technology is slowing the business down, through missed opportunities, inefficient processes, or a brand that is hard to find, that is the gap we close.",
      ],
    },
    {
      q: "Do you work with startups and established businesses?",
      a: [
        "Yes. We partner with B2B startups, scaling tech companies, and established businesses. A new venture might need the product, the brand, and the first customer experience. A company already in market usually needs systems, software, or a digital presence that can keep up with the next stage of growth.",
      ],
    },
    {
      q: "What makes MEVSYNC different from a typical agency?",
      a: [
        "Strategy, technology, and creativity stay with one partner. A website, a product, a brand, and the systems behind them are planned together and built around the business goal, instead of being split across separate vendors.",
      ],
    },
    {
      q: "When is the right time to work with MEVSYNC?",
      a: [
        "When the business is ready to build, transform, or grow and the current digital foundation cannot keep up. That includes launching a new idea, replacing tools that create friction, strengthening a brand, entering a new market, or scaling a product past its first version.",
      ],
    },
    {
      q: "What does MEVSYNC actually build?",
      a: [
        "Websites and web apps, custom software and mobile apps, AI and automation, brand and creative work, digital marketing, cloud and infrastructure, and eCommerce, including Shopify stores with custom design and product experiences. Each engagement is shaped around the goal, not a fixed package.",
      ],
    },
    {
      q: "How many projects has MEVSYNC shipped?",
      a: ["MEVSYNC has shipped 100+ projects across 15 industries, with 30+ specialists and 5 years of delivery."],
    },
    {
      q: "How do I contact MEVSYNC?",
      a: ["Email info@mevsync.com or message +971 52 266 5920 on WhatsApp. The enquiry form is on the contact page."],
    },
  ],
};
