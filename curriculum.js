/* ==========================================================================
   OmniMentor Adaptive Curriculum, Zero-Failure Mastery & Universal Synthesizer
   Covers 100% of WSU EECS Tenure-Track AI (R-15807) + Any Subject on Earth
   ========================================================================== */

(function (global) {
  "use strict";

  const DEPTH_LABELS = [
    "1. Story & Everyday Intuition",
    "2. Visual & 3D Spatial",
    "3. Hands-On Builder",
    "4. Collegiate Systems",
    "5. Ph.D. Math & Frontier"
  ];

  const CORE_COURSES = [
    {
      id: "robotics",
      tag: "WSU AI Pillar 1",
      title: "Embodied AI, World Models & Robotics",
      scene: "robotics",
      sliderALabel: "Base Yaw & Reach Target",
      sliderBLabel: "World-Model Imagination Horizon",
      summary: "Physical intelligence that perceives 3D space, imagines action consequences before moving, and manipulates the real world safely.",
      levels: [
        "Imagine catching a tossed apple with one hand. You do not pause to write algebra on a chalkboard—your brain runs a tiny inner movie ('If I reach here, my hand meets the apple!'). An Embodied AI World Model gives a robot that same inner imagination so it can practice safely inside its mind before moving a single motor.",
        "Look at the 3D Robot Stage: the teal-to-violet arm joints form a kinematic chain, while the golden spheres arcing toward the green orb show the robot's 'imagined future steps' (World-Model Rollout). Drag to rotate 360 degrees and move Slider B to watch its imagination look further ahead!",
        "Builder Recipe: Combine (1) RGB-D / LiDAR voxel occupancy sensors, (2) a latent state encoder z_t = Enc(x_t), (3) an action-conditioned predictor z_(t+1) = f(z_t, a_t), and (4) Model Predictive Control (MPC) that picks the safest trajectory in real time—used in WSU AgAID orchard robots!",
        "Systems Architecture: Classical inverse kinematics solves J(q) * dq = dx, which struggles near singularities and deformable objects. Joint-Embedding Predictive Architectures (JEPA) and latent dynamics models plan in compact representation space at 50-100 Hz on edge GPUs without reconstructing noisy pixels.",
        "Formal Frontier: Given partial observations o_t, learn latent transition p_theta(z_(t+1) | z_t, a_t) minimizing variational free energy or contrastive predictive loss, subject to control-barrier safety constraints h(z_t) >= 0 under sim-to-real domain randomization."
      ],
      scenario: {
        prompt: "An orchard harvest robot sees a delicate peach partially hidden behind a swaying branch. What helps the robot grasp the peach gently without snapping the branch?",
        options: [
          {
            text: "Move at maximum motor torque along a straight line from gripper to peach.",
            mastery: false,
            diagnosis: "You prioritized speed and directness—which works in empty space! In cluttered living environments, a straight high-torque path collides with the branch."
          },
          {
            text: "Simulate candidate curved paths inside its 3D World Model, verify collision clearance & tactile force limits, then execute and update continuously.",
            mastery: true,
            praise: "Brilliant mastery! By rolling out candidate trajectories in its internal 3D world model and pairing them with compliant tactile feedback, the robot adapts smoothly as the branch sways."
          },
          {
            text: "Freeze permanently whenever any obstacle voxel appears in view.",
            mastery: false,
            diagnosis: "Safety awareness is great! However, freezing forever prevents useful action; instead, the world model searches *around* obstacles while respecting force bounds."
          }
        ]
      },
      pivots: [
        "Everyday Bridge: Think of threading a needle or reaching past a water glass at dinner—your hand curves *over* the glass gently rather than bulldozing straight through it.",
        "3D Kinesthetic Cue: Watch the golden dots on the 3D canvas! Notice how they arch gracefully *above* the straight line to clear obstacles before landing on the green goal.",
        "Socratic 3-Step Micro-Bridge: (1) Can branches move in the wind? Yes. (2) Would a blind straight push hit the branch? Yes. (3) So previewing curved low-force paths first keeps both robot and fruit safe!",
        "Music & Craft Parallel: Like a violinist adjusting bow pressure mid-note by listening, closed-loop tactile + visual prediction refines motion every millisecond.",
        "Contrast Experiment: Slide 'World-Model Imagination Horizon' (Slider B) down to 5% vs up to 95%—short horizons react late, while longer horizons curve smoothly early!",
        "First-Principles Summary: Safe embodied intelligence = Sense 3D state -> Imagine multiple gentle trajectories -> Pick lowest-risk path -> Re-plan continuously."
      ]
    },
    {
      id: "genai",
      tag: "WSU AI Pillar 2",
      title: "Generative, Multimodal & Multi-Agent AI",
      scene: "genai",
      sliderALabel: "Cross-Attention Temperature & Routing",
      sliderBLabel: "Multi-Agent Verification Orbit Speed",
      summary: "Foundation models that weave text, vision, audio, and 3D structure together while collaborating as specialized reasoning teams.",
      levels: [
        "Think of a great symphony orchestra or a neighborhood barn-raising: instead of one person trying to saw wood, cook lunch, and check blueprints all at once, a Planner sketches the steps, a Researcher checks facts, a Builder creates, and a Checker verifies every beam is sturdy!",
        "Explore the 3D Constellation: the three stacked rings represent multimodal encoder, cross-attention reasoning, and consensus layers. The four orbiting satellites (Planner, Retriever, Verifier, Empathy Mentor) pass glowing verification pulses to keep hallucinations out.",
        "Builder Recipe: Pair a multimodal backbone with tool-calling schemas (search, math solver, code sandbox) and a Critic-Verifier loop. Never trust a single unverified pass on high-stakes tasks—let an independent verifier test claims against grounded sources.",
        "Systems Architecture: Scaled dot-product attention computes Softmax((Q * K^T) / sqrt(d_k)) * V across interleaved visual patches, audio spectrograms, and text tokens. Multi-agent topologies reduce compounding error via structured debate, retrieval-augmented generation (RAG), and test-time compute scaling.",
        "Formal Frontier: Optimal test-time compute allocation balances parallel tree-of-thought branching against sequential verifier-guided refinement, bounding hallucination rate via calibrated epistemic uncertainty and formal tool-grounded proofs."
      ],
      scenario: {
        prompt: "A student asks an AI system to design a safe off-grid solar battery circuit. How should a multi-agent reasoning system produce the answer?",
        options: [
          {
            text: "Guess plausible-sounding wire gauges from memory in one fast pass without checking amperage formulas.",
            mastery: false,
            diagnosis: "Fast single-pass text generation feels fluent, yet electrical safety requires exact Ohm's-law & ampacity verification rather than statistical word guessing."
          },
          {
            text: "Have a Planner break down load requirements, a Tool Agent compute exact current & fuse ratings, a Safety Verifier audit thermal limits, and an Empathy Tutor explain each step clearly.",
            mastery: true,
            praise: "Spot on! Separating creative decomposition, exact mathematical tool execution, independent safety verification, and clear human explanation yields trustworthy engineering."
          },
          {
            text: "Have ten identical agents repeat the exact same prompt with zero verification tools.",
            mastery: false,
            diagnosis: "Good instinct on redundancy! But identical ungrounded agents can share the same blind spot—role diversity plus deterministic verification tools is the real breakthrough."
          }
        ]
      },
      pivots: [
        "Everyday Bridge: When baking bread for someone with allergies, one person reads the recipe, a scale weighs exact grams, and a second pair of eyes double-checks the ingredient label!",
        "3D Kinesthetic Cue: Click the red 'Formal Verifier Agent' satellite in the 3D scene—see how it connects directly into the middle reasoning ring before any final answer exits.",
        "Socratic 3-Step Micro-Bridge: (1) Can memory alone misremember a number? Yes. (2) Does a calculator/physics check catch arithmetic slips? Yes. (3) Combining planner + calculator + safety checker protects the learner!",
        "Craft Parallel: Master carpenters say 'Measure twice, cut once.' Multi-agent verification is 'Reason, calculate with real tools, verify, then present.'",
        "Contrast Experiment: Adjust Slider A in the 3D view to see how cross-attention links connect different modalities (vision + context + verification) together.",
        "First-Principles Summary: Reliable intelligence pairs broad pattern intuition with grounded tools and independent verification."
      ]
    },
    {
      id: "humancentered",
      tag: "WSU AI Pillar 3",
      title: "Human-Centered, Collaborative & Responsible AI",
      scene: "humancentered",
      sliderALabel: "Human Agency & Shared Control",
      sliderBLabel: "Fairness & Calibration Weight",
      summary: "Co-persistent AI designed to amplify human dignity, accessibility, cultural sovereignty, and inclusive Land-Grant public good.",
      levels: [
        "A good bicycle doesn't lock you in the trunk and drive away—it multiplies the strength of *your* legs while letting you steer! Human-Centered AI treats technology as a loyal, respectful partner that honors every culture, ability, and voice.",
        "Rotate the 3D Alignment Manifold: each node on the woven surface represents a community cohort. Watch how increasing Slider B ('Fairness & Calibration Weight') levels out deep valleys so no community gets left behind, while the golden anchor keeps human values in charge.",
        "Builder Recipe: Build with Universal Design from day one—multi-modal I/O (voice, switch-scanning, dyslexia typography, screen-reader sonification), transparent explanations, local data ownership, and culturally affirming customization.",
        "Systems Architecture: Responsible AI operationalizes disaggregated evaluation across demographic subgroups, equalized odds / calibration parity constraints, participatory co-design (honoring Indigenous data sovereignty such as CARE principles alongside FAIR), and calibrated human-in-the-loop shared autonomy.",
        "Formal Frontier: Constrained Pareto optimization min_theta E[L(f_theta(x), y)] subject to max_g |ECE_g(f_theta) - ECE(f_theta)| <= epsilon, coupled with game-theoretic complementarity ensuring Human+AI team performance strictly exceeds max(Human, AI) alone."
      ],
      scenario: {
        prompt: "A rural health & agricultural advisory AI performs 96% accurately in big cities, but misses 35% of cases for rural, Indigenous, and non-native-English speakers. What is the responsible human-centered engineering response?",
        options: [
          {
            text: "Publish the 95% average accuracy headline and ignore small-population error rates.",
            mastery: false,
            diagnosis: "Overall averages often hide severe harm to underrepresented communities—a classic pitfall called 'aggregation bias.'"
          },
          {
            text: "Partner directly with rural & Indigenous communities under data-sovereignty agreements, audit disaggregated subgroup calibration, add multilingual/accessible I/O, and keep human specialists in shared control.",
            mastery: true,
            praise: "Exemplary! Disaggregated auditing, respectful community co-design, multilingual accessibility, and human-AI shared autonomy fulfill the deepest ethics of responsible AI and the Land-Grant mission."
          },
          {
            text: "Delete rural and multilingual users from evaluation so the test score looks higher.",
            mastery: false,
            diagnosis: "Excluding learners or communities to inflate metrics violates both scientific integrity and human dignity—every learner counts."
          }
        ]
      },
      pivots: [
        "Everyday Bridge: If a classroom has stairs but no ramp, saying '90% of people got inside!' doesn't help the student in a wheelchair. Building a ramp helps everyone—parents with strollers, elders, and wheelchair users alike!",
        "3D Kinesthetic Cue: Slide 'Fairness & Calibration Weight' (Slider B) from 0 to 100 on the 3D surface—watch the uneven edges rise into a balanced, harmonious dome.",
        "Socratic 3-Step Micro-Bridge: (1) Can an average score hide one group struggling? Yes. (2) Do we find that gap by checking each group fairly? Yes. (3) Co-designing with those communities fixes the root cause!",
        "Historical & Developmental Insight: Just as the Clark & Clark doll studies showed how deeply representation shapes a child's sense of worth, inclusive AI must honor every learner's identity, language, and agency.",
        "Contrast Experiment: Compare opaque 'black-box commands' vs 'co-persistent partnership' where the AI explains its reasoning and yields steering authority to the human.",
        "First-Principles Summary: Measure fairness per community, respect data sovereignty, design for all abilities, and amplify—never replace—human agency."
      ]
    },
    {
      id: "aisystems",
      tag: "WSU AI Pillar 4",
      title: "AI Systems, Formal Safety & Cybersecurity",
      scene: "aisystems",
      sliderALabel: "Simulated Cyber-Perturbation Load",
      sliderBLabel: "Formal Safety Shield & Quantization Resilience",
      summary: "Deploying fast, off-grid-capable AI systems with provable safety bounds and cyber-resilience for power grids and critical infrastructure.",
      levels: [
        "Imagine a lighthouse built to shine steadily even during a coastal storm—and powered by its own solar batteries if the main power line goes down! AI Systems & Safety engineers make sure helpful AI runs fast on modest devices, works off-grid, and cannot be tricked by digital mischief.",
        "Inspect the 3D Cyber-Grid Stage: the central core connects six critical substations (inspired by WSU's CySER Institute and PNNL Smart Grid lab). Orange/red outer particles represent adversarial cyber attacks—raise Slider B ('Safety Shield') to watch the boundary contain every threat!",
        "Builder Recipe: (1) Quantize weights (4-bit / 8-bit) so models run locally off-grid without cloud fees, (2) sandbox untrusted inputs & tool calls, (3) monitor out-of-distribution (OOD) anomalies, and (4) wrap physical actuators in hard deterministic safety envelopes.",
        "Systems Architecture: High-efficiency inference combines KV-cache paging, speculative decoding, operator fusion, and hardware-aware EDA co-design. AI for cybersecurity pairs graph anomaly detection on network/SCADA telemetry with adversarial training and zero-trust attestation.",
        "Formal Frontier: Certified adversarial robustness via randomized smoothing / Lipschitz spectral-norm bounds ||f(x + delta) - f(x)|| <= L||delta||, combined with Control Lyapunov & Barrier Functions guaranteeing invariant safe sets in cyber-physical power grids."
      ],
      scenario: {
        prompt: "An AI controller helps balance a community solar microgrid. How do we ensure an adversarial cyber-spoofing packet can NEVER cause the AI to overload a transformer?",
        options: [
          {
            text: "Hope attackers never discover the network IP address.",
            mastery: false,
            diagnosis: "'Security by obscurity' eventually fails when systems connect to real sensors; defense-in-depth assumes inputs might be noisy or adversarial."
          },
          {
            text: "Combine cryptographic sensor authentication, spectral anomaly detection, and a hard deterministic physics-based Safety Barrier at the inverter that clamps commands within thermal limits.",
            mastery: true,
            praise: "Masterful defense-in-depth! Even if an AI model receives spoofed telemetry, cryptographic zero-trust + anomaly detection + an unbypassable physics safety barrier guarantees hardware protection."
          },
          {
            text: "Give the neural network unrestricted root access to disable circuit breakers.",
            mastery: false,
            diagnosis: "Circuit breakers and physical safety interlocks are our last line of defense—AI should operate *inside* verified safety bounds, never override physical fuses!"
          }
        ]
      },
      pivots: [
        "Everyday Bridge: Even the smartest cruise-control car still has physical brakes, seatbelts, and speed governors that obey physics!",
        "3D Kinesthetic Cue: Drop Slider B below 35% on the 3D Cyber-Grid and see the outer threat nodes turn red; raise Slider B above 65% to restore certified containment.",
        "Socratic 3-Step Micro-Bridge: (1) Could a sensor wire send bad data during a storm or attack? Yes. (2) Should software alone be allowed to melt a transformer? Never. (3) A hard physical safety clamp + cyber verification keeps the lights on!",
        "Off-Grid Bonus: Notice how quantized local models also protect privacy and keep running when internet lines go down.",
        "Contrast Experiment: Compare cloud-only brittle AI vs quantized local edge AI + deterministic safety shield.",
        "First-Principles Summary: Efficient local execution + zero-trust input validation + hard physics safety bounds = trustworthy AI systems."
      ]
    },
    {
      id: "research",
      tag: "WSU R1 Research, AgAID & PNNL Mentor",
      title: "Open-Science Research, Thesis & Grant Studio",
      scene: "research",
      sliderALabel: "Interdisciplinary Bridge Spread",
      sliderBLabel: "Experimental Ablation Rigor",
      summary: "Everything a Tenure-Track Research Director teaches M.S./Ph.D. scholars: formulating novel hypotheses, running clean ablations, publishing openly, and winning grants.",
      levels: [
        "What is real scientific research? It's simply curiosity with honest receipts! You notice a real problem in your community, ask 'What if we tried X?', test it fairly against existing methods, write down what worked *and* what didn't, and share the gift freely with humanity.",
        "Rotate the 3D Research Discovery Constellation: the purple center is your Core Hypothesis, anchored by five gold/teal/green pillars—Prior Literature, Fair Ablations, Real-World Benchmark (like AgAID farms or PNNL grids), Reproducible Code, and Public Benefit.",
        "Builder Recipe (First-Author Paper Formula): (1) Crisp 1-sentence bottleneck statement, (2) Novel mechanism with clear intuition, (3) Baseline comparison + Ablation table removing one part at a time to prove *why* it works, (4) Honest limitations & open-source release.",
        "Systems & Grant Architecture: Competitive proposals (NSF CAREER, USDA NIFA, DOE, community fellowships) unite Intellectual Merit (rigorous theoretical/empirical advance) with Broader Impacts (accessible education, open tools, regional/global thriving).",
        "Formal Frontier: Causal experimental design isolates treatment effect E[Y | do(X=1)] - E[Y | do(X=0)] across random seeds, confidence intervals, and distribution shifts, preventing p-hacking and benchmark leakage."
      ],
      scenario: {
        prompt: "You invent a new off-grid AI learning algorithm with three new components (A, B, and C) and it beats last year's method! How do you prove to peer reviewers which components actually caused the improvement?",
        options: [
          {
            text: "Only report the single luckiest run and hide what happens when A, B, or C are turned off.",
            mastery: false,
            diagnosis: "Cherry-picking one lucky seed hides whether one component might actually be doing all the work (or even hurting!)."
          },
          {
            text: "Run an Ablation Study across multiple random seeds testing Full (A+B+C) vs removing A, removing B, and removing C individually, reporting mean & confidence intervals.",
            mastery: true,
            praise: "Publication-grade rigor! An ablation matrix with multi-seed confidence intervals is the gold standard of top-tier AI conferences and honest science."
          },
          {
            text: "Use more training data for your method than you give to the baseline.",
            mastery: false,
            diagnosis: "Good catch to watch out for! Changing training data AND algorithm at once confounds the comparison—fair science holds resources equal."
          }
        ]
      },
      pivots: [
        "Everyday Bridge: If you add garlic, lemon, and rosemary to soup and it tastes amazing, tasting small bowls without each one tells you which ingredient made the magic!",
        "3D Kinesthetic Cue: Click 'Ablation Matrix & Counterfactuals' in the 3D Research Constellation to inspect how it supports the central hypothesis.",
        "Socratic 3-Step Micro-Bridge: (1) If we change 3 things at once, do we know which one helped? Not yet. (2) Testing with each piece toggled off isolates its true value? Yes! (3) That's an ablation study!",
        "Grant-Writing Secret: Reviewers love clarity and honesty—showing exact boundaries where a method shines AND where future work remains builds instant trust.",
        "Contrast Experiment: Move Slider B ('Experimental Ablation Rigor') up and down to visualize expanding empirical support.",
        "First-Principles Summary: Clear problem + fair baseline + isolated ablations + reproducible open code = world-class scholarship."
      ]
    }
  ];

  /* ------------ Universal Self-Designing Subject Synthesizer ------------ */
  function synthesizeCustomCourse(rawTopic, liveFacts) {
    const topic = (rawTopic || "Universal Craft").trim();
    const clean = topic.charAt(0).toUpperCase() + topic.slice(1);

    // Extract domain flavor for rich off-grid specificity
    let subpillars = [
      `${clean}: Core Vocabulary & Mental Model`,
      `${clean}: Underlying Cause-and-Effect Mechanics`,
      `${clean}: Hands-On Tools & First Project`,
      `${clean}: Common Pitfalls & Self-Correction`,
      `${clean}: Mastery Synthesis & Teaching Others`,
      `${clean}: Community & Livelihood Application`
    ];

    let analogy = `Learning ${clean} is like learning to navigate a landscape: first you spot the big landmarks so you never feel lost, then you walk one small trail hands-on until your muscles and intuition click together naturally.`;
    let builder = `Hands-On Micro-Project for ${clean}: Start with a 15-minute minimum viable prototype using zero-cost tools around you. Change ONE variable, observe what shifts, journal the result, and iterate.`;
    let formal = `First-Principles Structure of ${clean}: Decompose the domain into conserved invariants, state variables, feedback loops, and boundary constraints—then test hypotheses systematically.`;

    if (liveFacts && liveFacts.summary) {
      analogy = `${liveFacts.summary}\n\nIntuitive Entry Point: ${analogy}`;
    }
    if (liveFacts && liveFacts.papers && liveFacts.papers.length > 0) {
      formal += `\n\nLive Open-Access Frontier References:\n` +
        liveFacts.papers.map((p, idx) => `• [${idx + 1}] ${p.title} (${p.year || "recent"})`).join("\n");
    }

    return {
      id: "custom-" + clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 28),
      tag: liveFacts && liveFacts.online ? "Self-Designed + Live Web" : "Self-Designed Off-Grid",
      title: clean,
      scene: "universal",
      customTopic: clean,
      customLabels: subpillars,
      sliderALabel: `${clean}: Structural Perspective`,
      sliderBLabel: `${clean}: Complexity & Coupling`,
      summary: `Custom mastery pathway self-designed around "${clean}" — tailored dynamically to your pace with zero failure states.`,
      levels: [
        analogy,
        `Explore the 3D "${clean}" Concept Sculpture on the left! Drag to rotate and click each glowing sphere (${subpillars.slice(0, 3).join(", ")}...) to see how the parts of ${clean} connect spatially rather than as isolated flashcards.`,
        builder,
        `Systems Integration in ${clean}: Connect foundational rules to real-world constraints (efficiency, safety, sustainability, cost, and human ergonomics). Notice how each sub-skill reinforces the others in a feedback loop.`,
        formal
      ],
      scenario: {
        prompt: `When mastering "${clean}" from scratch, what strategy guarantees steady, frustration-free mastery without burnout or failure?`,
        options: [
          {
            text: `Try to memorize 500 disconnected terms in ${clean} overnight before touching a single real example.`,
            mastery: false,
            diagnosis: `Cramming abstract vocabulary without a living mental model overloads working memory—your brain learns 10x faster when anchored to cause-and-effect!`
          },
          {
            text: `Build a clear 3D/visual mental model of ${clean}'s core principle, test a tiny hands-on example immediately, and let mistakes guide the next gentle adjustment.`,
            mastery: true,
            praise: `Exactly right! Anchoring "${clean}" in first-principles intuition + immediate low-stakes experimentation builds permanent neural pathways.`
          },
          {
            text: `Give up if the first explanation of ${clean} feels unfamiliar.`,
            mastery: false,
            diagnosis: `If an explanation feels unfamiliar, the *explanation* failed—never you! Switching from jargon to visual/tactile analogy unlocks the door.`
          }
        ]
      },
      pivots: [
        `Everyday Analogy for ${clean}: Think of how you learned to ride a bike or cook a favorite meal—nobody handed you a 400-page manual first; you felt balance in small, safe tries!`,
        `3D Spatial Focus: Rotate the 3D sculpture of ${clean} and click the center node—every outer detail is just a branch growing from one simple trunk.`,
        `Socratic 3-Step Micro-Bridge: (1) What is the single main job ${clean} accomplishes? (2) What goes in, and what comes out? (3) Try one tiny example right now—you already own the core idea!`,
        `Teach-Back Trick: Pretend you're explaining ${clean} in two sentences to a curious 9-year-old cousin—everything extraneous melts away.`,
        `Contrast Lens: Ask "What breaks in the real world if ${clean} is missing?" Seeing the gap makes its purpose crystal clear.`,
        `Infinite Patience Promise: We can break ${clean} into as many bite-sized steps, drawings, stories, or hands-on recipes as you want—there is no clock and no failing grade.`
      ]
    };
  }

  /* ------------ Live Web & Local LLM Discovery Engine ------------ */
  async function fetchLiveTopicKnowledge(topic, langCode) {
    const lang = (langCode || "en-US").split("-")[0] || "en";
    const result = { online: false, summary: "", sourceUrl: "", papers: [] };
    if (!navigator.onLine) return result;

    // 1. Query Wikipedia REST Summary API (CORS-enabled, $0, multilingual!)
    try {
      const wikiUrl = `https://${encodeURIComponent(lang)}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic.trim())}`;
      const resp = await fetch(wikiUrl, { method: "GET" });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.extract) {
          result.online = true;
          result.summary = data.extract;
          result.sourceUrl = (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || "";
        }
      } else if (lang !== "en") {
        // Fallback to English Wikipedia if specific language article title differs
        const enResp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topic.trim())}`);
        if (enResp.ok) {
          const enData = await enResp.json();
          if (enData && enData.extract) {
            result.online = true;
            result.summary = enData.extract;
            result.sourceUrl = (enData.content_urls && enData.content_urls.desktop && enData.content_urls.desktop.page) || "";
          }
        }
      }
    } catch (_) {
      // Offline or blocked — handled gracefully
    }

    // 2. Query OpenAlex Open-Access Scholarly Database (CORS-enabled, $0, no key needed!)
    try {
      const oaUrl = `https://api.openalex.org/works?search=${encodeURIComponent(topic.trim())}&per-page=3`;
      const oaResp = await fetch(oaUrl);
      if (oaResp.ok) {
        const oaData = await oaResp.json();
        if (oaData && Array.isArray(oaData.results)) {
          result.online = true;
          result.papers = oaData.results.map((w) => ({
            title: w.title || "Untitled Open-Access Study",
            year: w.publication_year,
            url: (w.open_access && w.open_access.oa_url) || w.doi || ""
          }));
        }
      }
    } catch (_) {
      // Graceful off-grid fallback
    }

    return result;
  }

  /* ------------ Interactive Conversational Socratic Tutor ------------ */
  async function generateMentorReply(question, activeCourse, depthIdx, avatarCfg, langCode, ollamaEndpoint) {
    const q = (question || "").trim();
    if (!q) return "";

    // Optional Free Local Off-Grid LLM Bridge (Ollama / Local OpenAI-Compatible)
    if (ollamaEndpoint) {
      try {
        const sys = `You are ${avatarCfg.name}, a patient, culturally affirming, zero-failure universal educator. Never fail or shame the student. Adapt to level ${depthIdx + 1}/5 in language ${langCode}. Current topic: ${activeCourse.title}. Keep response warm, clear, concrete, and concise.`;
        const r = await fetch(ollamaEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "llama3.2",
            stream: false,
            messages: [
              { role: "system", content: sys },
              { role: "user", content: q }
            ]
          })
        });
        if (r.ok) {
          const j = await r.json();
          if (j && j.message && j.message.content) return j.message.content;
        }
      } catch (_) {
        // Fall through seamlessly to built-in Socratic & Live-Web engine
      }
    }

    const lower = q.toLowerCase();

    // Detect if student wants a simpler or alternate explanation
    if (/simpler|don't get|confused|hard|lost|example|analogy|eli5|child/.test(lower)) {
      const pivot = activeCourse.pivots[Math.floor(Math.random() * activeCourse.pivots.length)];
      return `Thank you for telling me—whenever something feels tangled, that means it's my job to explain it more clearly! Let's shift gears completely:\n\n${pivot}\n\nWant to try touching one sphere on the 3D stage together, or break that into an even smaller step?`;
    }

    // Detect if student asks to learn a brand-new topic right inside chat
    const teachMatch = q.match(/(?:teach me|learn about|what is|how does|explain)\s+(.{3,60})/i);
    if (teachMatch) {
      const subject = teachMatch[1].replace(/[?.!]+$/, "").trim();
      const live = await fetchLiveTopicKnowledge(subject, langCode);
      if (live.online && live.summary) {
        const paperLine = live.papers.length
          ? `\n\nRecent research discovery: "${live.papers[0].title}" (${live.papers[0].year}).`
          : "";
        return `Great curiosity about "${subject}"! Here is a clear synthesis grounded in live open knowledge:\n\n${live.summary}${paperLine}\n\nTip: Click "Design Custom Course" above with "${subject}" and I will sculpt a full 3D interactive model and 5-level mastery module for it!`;
      }
      return `I love that question about "${subject}"! At its heart, we understand "${subject}" best in three gentle steps:\n1. Spot its core purpose (what real problem does it solve?).\n2. Trace one input all the way to its output.\n3. Test one hands-on example where we adjust a single knob.\n\nType "${subject}" into the Universal Subject Designer bar to spin up its custom 3D interactive model right now!`;
    }

    // Grounded response combining current course & depth level
    const baseInsight = activeCourse.levels[depthIdx] || activeCourse.levels[0];
    return `Here is how "${q}" connects directly to ${activeCourse.title} at your current depth (${DEPTH_LABELS[depthIdx]}):\n\n${baseInsight}\n\nNext micro-step: Try dragging Sliders A & B below the 3D viewport while watching how the structure responds—what pattern catches your eye?`;
  }

  /* ------------ Research Paper & Grant Proposal Blueprint Generator ------------ */
  function generateResearchBlueprint(kind, domain, problem, communityImpact) {
    const dom = domain || "Embodied & Human-Centered Off-Grid AI";
    const prob = problem || "High compute barriers and brittle out-of-distribution failures in rural/off-grid environments";
    const impact = communityImpact || "Free multilingual mastery education, precision sustainable agriculture (AgAID), and resilient community microgrids";

    if (kind === "grant") {
      return [
        `=== COMPETITIVE GRANT BLUEPRINT (NSF CAREER / USDA NIFA / DOE / LAND-GRANT) ===`,
        `Project Title: Co-Persistent, Verifiably Safe ${dom} for Universal Community Resilience`,
        ``,
        `1. INTELLECTUAL MERIT`,
        `• Bottleneck Addressed: ${prob}.`,
        `• Core Innovation: Unifies quantized off-grid inference, action-conditioned 3D world modeling, and formal barrier-certificate verification.`,
        `• Evaluation Plan: Multi-seed ablation studies across simulated perturbations + real-world WSU/PNNL/community testbeds with disaggregated subgroup fairness guarantees.`,
        ``,
        `2. BROADER IMPACTS & LAND-GRANT EXTENSION`,
        `• Societal Benefit: ${impact}.`,
        `• Universal Accessibility: Zero-cost cross-platform release with WCAG multi-modal I/O (voice, switch-scanning, audio sonification) in 14+ languages.`,
        `• Student Mentorship: Open-access reproducible curriculum training undergraduate, M.S., Ph.D., and independent community researchers alike.`
      ].join("\n");
    }

    return [
      `=== TOP-TIER CONFERENCE / JOURNAL PAPER ARCHITECT ===`,
      `Working Title: Toward Zero-Failure ${dom}: Grounded World Modeling under Resource Constraints`,
      ``,
      `• Abstract Hook: While foundation models excel on cloud benchmarks, ${prob.toLowerCase()} limits equitable real-world deployment.`,
      `• Key Contributions:`,
      `  1) A lightweight modular architecture enabling real-time local execution on commodity hardware.`,
      `  2) Formal safety & calibration bounds across diverse demographic and environmental shifts.`,
      `  3) Open reproducible benchmark demonstrating gains in ${impact.toLowerCase()}.`,
      `• Planned Ablation Table:`,
      `  [Baseline] vs [+Latent World Rollout] vs [+Verifier Agent] vs [Full Co-Persistent System (Ours)]`,
      `  Metrics: Task Success (%), Worst-Group Calibration Error (ECE), Energy/Inference (mJ), Human Agency Score.`
    ].join("\n");
  }

  global.OmniCurriculum = {
    DEPTH_LABELS,
    CORE_COURSES,
    synthesizeCustomCourse,
    fetchLiveTopicKnowledge,
    generateMentorReply,
    generateResearchBlueprint
  };
})(window);
