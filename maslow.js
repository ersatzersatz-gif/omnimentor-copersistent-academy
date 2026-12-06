/* ==========================================================================
   OmniMentor Maslow's Hierarchy Sanctuary & Student Income Innovator
   Anticipates physiological, safety, financial, social, & esteem distractors
   and generates concrete off-grid & online solutions + ethical income paths
   ========================================================================== */

(function (global) {
  "use strict";

  const MASLOW_TIERS = [
    {
      id: "physiological",
      name: "1. Physiological Foundation (Nutrition, Rest, Hydration, Energy)",
      color: "#48bb78",
      prompt: "Are hunger, exhaustion, dehydration, physical discomfort, or low device battery making it hard to focus?",
      quickActions: [
        "Switch lessons to 3-minute gentle Micro-Wins + enable OLED Battery-Saver mode for off-grid solar conservation.",
        "Off-Grid Complete-Protein Meal Formula (~$1.80/day): Combine 1 cup lentils/beans + 1 cup rice/oats + 1 tbsp seeds/oil + pinch iodized salt & vitamin-C greens/citrus (complete 9 essential amino acids, shelf-stable for months without refrigeration).",
        "Brain Hydration & Focus Electrolyte: 1 liter clean water + tiny pinch salt + splash lemon/fruit or 1/2 tsp honey—restores prefrontal attention within 15 minutes.",
        "Ultradian Neural Recovery: Take a guilt-free 20-minute Non-Sleep Deep Rest (NSDR) or 4-7-8 breath reset; memory consolidation literally happens *during* rest!"
      ]
    },
    {
      id: "safety",
      name: "2. Safety, Shelter & Financial Stability (Zero-Panic Livelihood)",
      color: "#f6ad55",
      prompt: "Are bills, rent, tuition, job uncertainty, or noisy/unsafe surroundings weighing on your mind?",
      quickActions: [
        "Activate the 'Learn-to-Earn Income Architect' on the right to turn even beginner modules into immediate local or online ethical income!",
        "Zero-Cost Immediate Relief Navigators: Dial/visit 211 (US/Canada) or local Land-Grant University Extension & community mutual-aid pantries; apply for Lifeline utility/broadband waivers and sliding-scale ($0) Federally Qualified Health Centers.",
        "Emergency Triage Budget Rule: Protect the 'Four Walls' first (1. Food, 2. Utilities/Water, 3. Shelter, 4. Essential Transport/Tools) before any unsecured creditor; use our hardship letter template to request fee waivers.",
        "Portable Micro-Sanctuary: Use steady brown/rain audio masking or downloadable offline study cards so you can learn calmly in crowded rooms or transit."
      ]
    },
    {
      id: "belonging",
      name: "3. Love, Belonging & Cultural Connection",
      color: "#38bdf8",
      prompt: "Feeling isolated, misunderstood by people around you, or unseen in traditional classrooms?",
      quickActions: [
        "Export a Co-Persistent Study Pod Capsule (.copersist.json) to learn alongside a friend, sibling, or local library group—teaching one friend doubles your own retention!",
        "Customize your Mentor's heritage, age, attire, and voice in the Avatar Studio so your learning space feels warmly affirming and culturally yours.",
        "Family Boundary Script: 'I am spending 25 focused minutes building a practical skill that can help support our household—can we catch up right at the top of the hour?'"
      ]
    },
    {
      id: "esteem",
      name: "4. Esteem, Dignity & Freedom from Academic Shame",
      color: "#a78bfa",
      prompt: "Feeling impostor syndrome, past school trauma, or fear of 'not having credentials'?",
      quickActions: [
        "Remember: Credentials measure institutional gatekeeping; *competence and artifacts* solve real human problems. Michael Faraday transformed electromagnetism with minimal formal schooling!",
        "Every single exploratory click in OmniMentor logs verifiable Proof-of-Mastery rather than punitive grades.",
        "Generate a verifiable Portfolio Project Brief below to showcase tangible work rather than paper titles."
      ]
    },
    {
      id: "actualization",
      name: "5. Self-Actualization & Community Stewardship",
      color: "#4fd1c5",
      prompt: "Ready to channel your curiosity into original inventions, art, clean energy, or helping neighbors?",
      quickActions: [
        "Combine two different fields in the Universal Subject Designer (e.g., 'Robotics + Permaculture' or 'AI Safety + Local Microgrids') to pioneer a novel niche!",
        "Use the Research & Grant Studio to draft an open-science paper or community micro-grant proposal."
      ]
    }
  ];

  function diagnoseNeeds(scores) {
    // scores: { physiological, safety, belonging, esteem, actualization } 1..10 (1 = urgent need, 10 = thriving)
    const entries = Object.entries(scores).sort((a, b) => a[1] - b[1]);
    const lowestKey = entries[0][0];
    const lowestVal = entries[0][1];
    const tier = MASLOW_TIERS.find((t) => t.id === lowestKey) || MASLOW_TIERS[0];

    let modeRecommendation = "Balanced Exploration Mode: Your foundation looks steady! Ready for deep 3D interactive building.";
    if (lowestVal <= 4) {
      modeRecommendation = `Sanctuary Priority Activated (${tier.name.split("(")[0].trim()}): High life-interference detected (${lowestVal}/10). Lesson pacing automatically softened to stress-free 3-minute micro-wins while surfacing immediate practical relief below.`;
    } else if (lowestVal <= 6) {
      modeRecommendation = `Gentle Buffer Mode (${tier.name.split("(")[0].trim()} at ${lowestVal}/10): Pairing bite-sized visual learning with proactive support so small stressors don't snowball.`;
    }

    return {
      priorityTier: tier,
      lowestVal,
      modeRecommendation
    };
  }

  function generateIncomeBlueprint(opts) {
    const skill = opts.skill || "AI Literacy, Automation & Interactive Systems";
    const env = opts.environment || "hybrid"; // offgrid | online | hybrid
    const hours = Number(opts.hours || 6);
    const goal = opts.goal || "$300–$1,200/month ethical supplemental livelihood";

    const pathways = [];

    if (env === "offgrid" || env === "hybrid") {
      pathways.push(
        `1. LOCAL OFF-GRID TECH & AI STEWARDSHIP ($35–$75/hr or barter/co-op credit):`,
        `   • Help local small farms, clinics, repair shops, or elders set up private, $0-monthly offline tools (local inventory trackers, solar load calculators, offline LLM/document search, hardware troubleshooting) applying your "${skill}" mastery.`,
        `   • Zero-Capital First Step: Offer a free 20-minute energy/workflow audit to 3 local businesses; charge only a fair flat fee once you save them measurable hours or utility costs.`,
        ``,
        `2. COMMUNITY MICRO-ACADEMY & PEER TUTORING PODS ($20–$50/session):`,
        `   • Host small-group hands-on weekend workshops at a community center, library, or grange hall using OmniMentor's free shareable 3D modules to teach youth or career-changers "${skill}".`
      );
    }

    if (env === "online" || env === "hybrid") {
      pathways.push(
        `3. VERIFIED PORTFOLIO MICRO-SERVICES & WORKFLOW AUTOMATION ($150–$600/project):`,
        `   • Package "${skill}" into a fixed-scope 48-hour deliverable for small organizations: clean data pipelines, accessible multilingual web tools, technical documentation, or safety/QA testing.`,
        ``,
        `4. PAID OPEN-SCIENCE FELLOWSHIPS, BOUNTIES & MICRO-GRANTS (Non-Dilutive Stipends):`,
        `   • Apply to open-source bug/documentation bounties, civic-tech fellowships, USDA SARE farmer-researcher grants, or undergraduate/independent research stipends using the Grant Studio blueprint.`
      );
    }

    return [
      `=== ETHICAL LEARN-TO-EARN LIVELIHOOD BLUEPRINT ===`,
      `Mastery Anchor : ${skill}`,
      `Operating Mode : ${env.toUpperCase()} | Time Budget: ~${hours} hrs/week`,
      `Target Outcome : ${goal} (without debt or credential gatekeeping)`,
      `------------------------------------------------------------`,
      ...pathways,
      ``,
      `=== READY-TO-SEND 3-SENTENCE OUTREACH / FLYER TEMPLATE ===`,
      `"Hello! I build practical, reliable solutions in ${skill} focused on saving time and cutting recurring software/energy costs. I noticed an opportunity where a lightweight custom tool could streamline your daily workflow with zero monthly subscription fees. Would you be open to a quick 10-minute demo this week—with zero obligation unless you love the result?"`,
      ``,
      `=== WEEKLY SUSTAINABLE RHYTHM (${hours} HRS TOTAL — ZERO BURNOUT) ===`,
      `• ${Math.max(1, Math.round(hours * 0.35))} hrs: Deepen mastery & build 1 demonstrable portfolio artifact in OmniMentor`,
      `• ${Math.max(1, Math.round(hours * 0.25))} hrs: Share helpful demos / connect with 3 local or online community partners`,
      `• ${Math.max(1, Math.round(hours * 0.40))} hrs: Deliver high-care work, rest deeply, and reinvest in your health`
    ].join("\n");
  }

  global.OmniMaslow = {
    MASLOW_TIERS,
    diagnoseNeeds,
    generateIncomeBlueprint
  };
})(window);
