import { CareerPathway } from '../types';

export const CAREER_PATHWAYS: CareerPathway[] = [
  {
    id: 'data-science-applied-stats',
    title: 'Data Science & Applied Statistics',
    category: 'Mathematics, Computing & Analytics',
    interestTags: ['Data & Patterns', 'Problem Solving', 'Research', 'AI & Technology'],
    subjectTags: ['Mathematics', 'Statistics', 'Computer Science', 'Economics'],
    suitableStages: ['school', 'intermediate', 'undergraduate', 'postgraduate', 'career-switcher'],
    overview:
      'Turns raw data into decisions using probability, statistical modelling, machine learning, and clear visual storytelling across healthcare, climate, finance, and technology.',
    whyMatch:
      'Strong alignment if you enjoy Mathematics or Statistics and like uncovering patterns behind real-world questions.',
    relevantSubjects: ['Mathematics (Calculus & Linear Algebra)', 'Probability & Statistics', 'Computer Science / Python', 'Economics'],
    educationalQualifications:
      'Foundation in quantitative subjects at high school, followed by an undergraduate degree in Statistics, Data Science, Mathematics, or Computer Science.',
    streamsAndCourses: [
      'School / Intermediate: Science (PCM) or Commerce with Core Mathematics',
      'Undergraduate: B.Sc Statistics / Data Science, B.Tech CSE / AI&DS, B.Math',
      'Postgraduate: M.Sc Statistics, M.Tech Data Science, MS Analytics',
    ],
    degreeOptions: [
      'B.Sc in Statistics / Applied Mathematics',
      'B.Tech in Computer Science / Data Science',
      'Integrated M.Sc in Quantitative Economics or Data Science',
    ],
    specializations: [
      'Machine Learning & Predictive Modelling',
      'Biostatistics & Health Analytics',
      'Econometrics & Causal Inference',
      'Natural Language Processing',
    ],
    entranceExams: [
      {
        region: 'India',
        exams: ['CUET-UG (central universities)', 'JEE Main / Advanced (engineering)', 'ISI Admission Test / CMI (pure & applied math/stats)', 'GATE DA (postgraduate)'],
        note: 'Illustrative pathways; verify official university bulletins for current-year eligibility and dates.',
      },
      {
        region: 'United States / Global',
        exams: ['SAT / ACT (undergraduate)', 'GRE General (graduate)', 'University holistic admissions'],
        note: 'Requirements vary by institution; many programs are test-optional.',
      },
    ],
    eligibilityNote:
      'Most quantitative undergraduate programs expect Mathematics in Class 11–12 (or equivalent). Always confirm official institutional prerequisites.',
    requiredSkills: [
      'Python & SQL',
      'Probability & Hypothesis Testing',
      'Linear Algebra & Optimization',
      'Data Visualization & Storytelling',
      'Experimental Design (A/B Testing)',
    ],
    recommendedProjects: [
      'Analyze a public city transit or air-quality dataset and publish an interactive notebook',
      'Build a student study-habit vs. score regression study with clear residual checks',
      'Replicate a simple forecasting model on historical weather or agricultural data',
    ],
    internshipOpportunities: [
      'Data Analyst Intern (civic tech, edtech, or health startups)',
      'Undergraduate Research Assistant in university statistics/CS labs',
      'Business Intelligence Intern',
    ],
    potentialJobRoles: [
      'Data Analyst',
      'Data Scientist',
      'Machine Learning Engineer',
      'Quantitative Researcher',
      'Decision Scientist',
    ],
    furtherEducation: [
      'M.Sc in Statistics or Machine Learning',
      'Ph.D. in Biostatistics, Econometrics, or AI',
      'Specialized micro-credentials in Causal Inference',
    ],
    indicativeSalary: [
      {
        region: 'India',
        entry: 'INR 6–12 LPA (indicative)',
        mid: 'INR 16–32 LPA (indicative)',
        note: 'Indicative range only; varies widely by city, sector, and portfolio depth.',
      },
      {
        region: 'United States',
        entry: 'USD 75k–105k (indicative)',
        mid: 'USD 120k–165k (indicative)',
        note: 'Indicative range only; depends on location and role.',
      },
    ],
    alternativeRoutes: [
      'Start in Economics or Commerce with strong Excel/SQL, then transition via analytics projects',
      'Self-paced open statistics coursework + Kaggle/open-data portfolio',
    ],
    nextSteps: [
      'Complete a 2-minute Probability or Reasoning challenge in the Learning Hub',
      'Explore "Quantitative Finance & Economics" to compare math-heavy branches',
      'Start a small public-dataset notebook and add it to your Portfolio',
    ],
    references: [
      { label: 'American Statistical Association — Careers in Statistics', url: 'https://www.amstat.org/your-career' },
      { label: 'U.S. BLS Occupational Outlook: Data Scientists', url: 'https://www.bls.gov/ooh/math/data-scientists.htm' },
    ],
    journeyMap: [
      { step: 'Interests', title: 'Patterns, Logic & Curiosity', details: ['Enjoying puzzles, numbers, and evidence-based answers'] },
      { step: 'Subjects', title: 'Math, Stats & Computing', details: ['Calculus, Probability, Python basics'] },
      { step: 'Choices', title: 'Quantitative Stream', details: ['PCM or Commerce + Applied Math'] },
      { step: 'Degrees', title: 'B.Sc / B.Tech / B.Stat', details: ['Statistics, Data Science, CSE'] },
      { step: 'Skills', title: 'SQL, Python & Modelling', details: ['EDA, Regression, ML fundamentals'] },
      { step: 'Careers', title: 'Analyst → Data Scientist', details: ['Industry, Research, Civic Tech'] },
    ],
  },
  {
    id: 'software-engineering-ai',
    title: 'Software Engineering & AI Systems',
    category: 'Computing & Engineering',
    interestTags: ['Building Products', 'AI & Technology', 'Problem Solving', 'Systems'],
    subjectTags: ['Computer Science', 'Mathematics', 'Physics'],
    suitableStages: ['school', 'intermediate', 'undergraduate', 'postgraduate', 'career-switcher'],
    overview:
      'Designs, builds, and maintains reliable software products, developer platforms, and applied AI systems that power modern society.',
    whyMatch:
      'Ideal if you enjoy building things from scratch, debugging logical systems, and turning ideas into working tools.',
    relevantSubjects: ['Computer Science', 'Mathematics (Discrete Math & Logic)', 'Physics'],
    educationalQualifications:
      'Strong programming fundamentals and algorithmic thinking, typically via CS/IT degrees or structured project-backed portfolios.',
    streamsAndCourses: [
      'School / Intermediate: Computer Science + Mathematics',
      'Undergraduate: B.Tech/B.E. in CS/IT, BCA, B.Sc Computer Science',
      'Postgraduate: M.Tech CS, MS Computer Science, MCA',
    ],
    degreeOptions: [
      'B.Tech / B.E. in Computer Science & Engineering',
      'B.Sc in Computer Science / Software Engineering',
      'BCA + MCA pathway',
    ],
    specializations: [
      'Full-Stack Web & Cloud Systems',
      'Applied AI & LLM Engineering',
      'Distributed Systems & Reliability',
      'Cybersecurity & Privacy Engineering',
    ],
    entranceExams: [
      {
        region: 'India',
        exams: ['JEE Main / Advanced', 'BITSAT / VITEEE / State CETs', 'CUET-UG (B.Sc CS / BCA)', 'GATE CS (postgraduate)'],
        note: 'Illustrative list; check official exam portals for current eligibility.',
      },
      {
        region: 'United States / Global',
        exams: ['SAT / ACT', 'University CS admissions', 'GRE (select MS programs)'],
        note: 'Strong project portfolios often complement academic records.',
      },
    ],
    eligibilityNote:
      'Engineering degrees typically require Physics, Chemistry, and Mathematics; BCA/B.Sc CS routes may offer broader entry flexibility depending on university rules.',
    requiredSkills: [
      'TypeScript / Python / Java',
      'Data Structures & Algorithms',
      'Web APIs & Databases',
      'Git & Collaborative Engineering',
      'Testing & System Design Basics',
    ],
    recommendedProjects: [
      'Build a full-stack study planner or habit tracker with persistent storage',
      'Contribute a small bug fix or documentation improvement to an open-source repo',
      'Create an API-backed tool with clean error handling and automated tests',
    ],
    internshipOpportunities: [
      'Software Engineering Intern (product startups or mid-size tech)',
      'Open-Source Fellowship programs',
      'Campus Developer / Research Software Intern',
    ],
    potentialJobRoles: [
      'Software Engineer',
      'Frontend / Full-Stack Developer',
      'AI Application Engineer',
      'Backend / Platform Engineer',
      'Site Reliability Engineer',
    ],
    furtherEducation: [
      'M.Tech / MS in Computer Science',
      'Cloud & Security Architecture Certifications',
      'Research in Human-Centered AI',
    ],
    indicativeSalary: [
      {
        region: 'India',
        entry: 'INR 5–14 LPA (indicative)',
        mid: 'INR 15–35 LPA (indicative)',
        note: 'Indicative range only; depends heavily on company tier, city, and skill depth.',
      },
      {
        region: 'United States',
        entry: 'USD 80k–120k (indicative)',
        mid: 'USD 130k–185k (indicative)',
        note: 'Indicative range only.',
      },
    ],
    alternativeRoutes: [
      'Non-CS degree + structured coding portfolio + open-source contributions',
      'Diploma in Computer Engineering → lateral entry into B.Tech',
    ],
    nextSteps: [
      'Take a 2-minute Programming challenge in the Learning Hub',
      'Log your current coding projects in the Student Portfolio',
      'Compare with "Product Design & HCI" if you also enjoy visual craft',
    ],
    references: [
      { label: 'ACM Computing Curricula Guidelines', url: 'https://www.acm.org/education/curricula-recommendations' },
      { label: 'U.S. BLS: Software Developers', url: 'https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm' },
    ],
    journeyMap: [
      { step: 'Interests', title: 'Building & Logic', details: ['Creating apps, automating tasks, solving puzzles'] },
      { step: 'Subjects', title: 'CS & Discrete Math', details: ['Programming basics, logic, algebra'] },
      { step: 'Choices', title: 'STEM / Computing Track', details: ['CS electives, coding clubs'] },
      { step: 'Degrees', title: 'B.Tech / B.Sc CS / BCA', details: ['Core CS, OS, DBMS, Networks'] },
      { step: 'Skills', title: 'DSA, Web & AI APIs', details: ['Production code, Git, testing'] },
      { step: 'Careers', title: 'SWE → Systems / AI Lead', details: ['Product teams, startups, research labs'] },
    ],
  },
  {
    id: 'quant-finance-economics',
    title: 'Quantitative Finance & Economics',
    category: 'Finance, Policy & Markets',
    interestTags: ['Markets & Policy', 'Data & Patterns', 'Problem Solving'],
    subjectTags: ['Mathematics', 'Economics', 'Accountancy', 'Statistics'],
    suitableStages: ['intermediate', 'undergraduate', 'postgraduate', 'career-switcher'],
    overview:
      'Applies mathematical modelling, economic theory, and statistical analysis to understand markets, risk, public policy, and financial systems.',
    whyMatch:
      'A natural bridge if you love Mathematics and want to understand how economies, businesses, and financial incentives behave.',
    relevantSubjects: ['Mathematics', 'Economics (Micro & Macro)', 'Statistics', 'Commerce / Accounting'],
    educationalQualifications:
      'Undergraduate study in Economics, Mathematics, Finance, or Engineering, often followed by specialized master’s or professional credentials.',
    streamsAndCourses: [
      'School / Intermediate: Commerce with Math, or Science (PCM) with Economics',
      'Undergraduate: B.A./B.Sc Economics (Hons), B.Com (Hons), B.Tech + Finance Minor',
      'Postgraduate: M.A./M.Sc Economics, M.Sc Quantitative Finance, MBA (Finance)',
    ],
    degreeOptions: [
      'B.Sc / B.A. (Hons) in Economics',
      'B.S. in Quantitative Economics & Finance',
      'B.Tech + Financial Engineering specialization',
    ],
    specializations: [
      'Econometrics & Policy Evaluation',
      'Risk Management & Derivatives',
      'Development & Behavioral Economics',
      'Corporate Finance & Valuation',
    ],
    entranceExams: [
      {
        region: 'India',
        exams: ['CUET-UG (DU / Central Univ Economics)', 'IIT JAM Economics / GATE XH', 'CAT / XAT (for MBA Finance)'],
        note: 'Illustrative examples; verify current university admissions rules.',
      },
      {
        region: 'Global',
        exams: ['GRE (MS/PhD Economics)', 'CFA Level I (professional credential, final-year/grad)'],
        note: 'CFA Institute sets official eligibility rules.',
      },
    ],
    eligibilityNote:
      'Many top Economics (Hons) programs require Mathematics in Class 12 even for Commerce/Humanities students.',
    requiredSkills: [
      'Econometrics & Regression',
      'Excel / Python / R for Financial Modelling',
      'Macroeconomic & Financial Statement Analysis',
      'Clear Memo Writing',
    ],
    recommendedProjects: [
      'Analyze inflation vs. interest-rate trends using open central-bank datasets',
      'Build a clean discounted cash flow (DCF) spreadsheet model for a public company',
    ],
    internshipOpportunities: [
      'Economic Research Intern (think tanks, policy institutes)',
      'Financial Analyst Intern',
      'Risk & Analytics Intern',
    ],
    potentialJobRoles: [
      'Economic Analyst',
      'Financial / Risk Analyst',
      'Quantitative Analyst',
      'Policy Researcher',
      'Investment Associate',
    ],
    furtherEducation: [
      'M.Sc in Economics / Econometrics',
      'Master in Financial Engineering',
      'CFA / FRM professional tracks',
    ],
    indicativeSalary: [
      {
        region: 'India',
        entry: 'INR 6–14 LPA (indicative)',
        mid: 'INR 16–35 LPA (indicative)',
        note: 'Indicative range; varies significantly between policy research and corporate finance.',
      },
    ],
    alternativeRoutes: [
      'Engineering/Math undergrad → Economics Master’s',
      'Commerce undergrad → CFA + Python analytics',
    ],
    nextSteps: [
      'Compare this path with "Data Science & Applied Statistics"',
      'Ask the AI Mentor how to combine Mathematics and Economics in your region',
    ],
    references: [
      { label: 'American Economic Association — Careers in Economics', url: 'https://www.aeaweb.org/resources/students/careers' },
    ],
    journeyMap: [
      { step: 'Interests', title: 'Markets, Math & Society', details: ['Why prices move, how policy shapes outcomes'] },
      { step: 'Subjects', title: 'Math, Econ & Stats', details: ['Calculus, Microeconomics, Probability'] },
      { step: 'Choices', title: 'Commerce + Math / PCM', details: ['Keeping Mathematics active in high school'] },
      { step: 'Degrees', title: 'B.Sc Econ / Finance', details: ['Econometrics, Macroeconomics, Corporate Finance'] },
      { step: 'Skills', title: 'Modelling & R/Python', details: ['Time series, valuation, policy briefs'] },
      { step: 'Careers', title: 'Analyst → Quant / Economist', details: ['Banks, think tanks, fintech, consulting'] },
    ],
  },
  {
    id: 'product-design-hci',
    title: 'Product Design & Human-Computer Interaction',
    category: 'Design, Psychology & Technology',
    interestTags: ['Design & Craft', 'Building Products', 'Human Behavior', 'Communication'],
    subjectTags: ['Design', 'Psychology', 'Computer Science', 'Fine Arts'],
    suitableStages: ['school', 'intermediate', 'undergraduate', 'postgraduate', 'career-switcher'],
    overview:
      'Shapes digital products and services so they are intuitive, accessible, and genuinely helpful—blending visual craft, user research, and systems thinking.',
    whyMatch:
      'Strong fit if you notice why everyday apps feel confusing or delightful, and enjoy combining empathy with structured problem-solving.',
    relevantSubjects: ['Design / Fine Arts', 'Psychology', 'Computer Science', 'English / Communication'],
    educationalQualifications:
      'Bachelor of Design (B.Des), HCI-focused CS/Cognitive Science, or a strong portfolio from any discipline.',
    streamsAndCourses: [
      'School / Intermediate: Any stream; build sketching, observation, and digital prototyping habits',
      'Undergraduate: B.Des (Interaction/Communication Design), B.Sc Cognitive Science / HCI',
      'Postgraduate: M.Des, MS in Human-Computer Interaction (HCI)',
    ],
    degreeOptions: [
      'B.Des in Interaction / Product Design',
      'B.Sc in Cognitive Science & Design',
      'M.Des / MS in HCI',
    ],
    specializations: [
      'UX Research & Accessibility',
      'Design Systems & Interaction Craft',
      'EdTech & Learning Experience Design',
      'AI Interface & Conversation Design',
    ],
    entranceExams: [
      {
        region: 'India',
        exams: ['UCEED (IIT B.Des)', 'NID DAT', 'CEED (M.Des)'],
        note: 'Illustrative design entrance exams; check official brochures for syllabus and dates.',
      },
      {
        region: 'Global',
        exams: ['Portfolio-based university admissions'],
        note: 'Case studies showing your thinking process matter more than polished art alone.',
      },
    ],
    eligibilityNote:
      'UCEED and NID accept students from multiple Class 12 streams (subject to specific institute rules).',
    requiredSkills: [
      'User Interviews & Usability Testing',
      'Information Architecture & Wireframing',
      'Figma & Prototyping',
      'Accessibility (WCAG) & Typography',
      'Basic HTML/CSS understanding',
    ],
    recommendedProjects: [
      'Redesign a confusing local transit or campus portal flow and test it with 5 peers',
      'Document a 3-screen accessibility audit of an app you use daily',
    ],
    internshipOpportunities: [
      'Product Design Intern',
      'UX Research Intern',
      'Design Systems Intern',
    ],
    potentialJobRoles: [
      'Product Designer (UX/UI)',
      'UX Researcher',
      'Interaction Designer',
      'Design Technologist',
    ],
    furtherEducation: [
      'M.Des in Interaction Design',
      'MS in Human-Computer Interaction',
    ],
    indicativeSalary: [
      {
        region: 'India',
        entry: 'INR 5–12 LPA (indicative)',
        mid: 'INR 14–28 LPA (indicative)',
        note: 'Indicative range; portfolio quality strongly influences outcomes.',
      },
    ],
    alternativeRoutes: [
      'Any undergraduate degree → 3 real UX case studies → Junior Product Designer',
      'Frontend engineering → Design Engineering',
    ],
    nextSteps: [
      'Add a design critique or redesign case study to your Portfolio',
      'Explore "Software Engineering & AI Systems" to see the technical counterpart',
    ],
    references: [
      { label: 'Interaction Design Foundation — What is HCI?', url: 'https://www.interaction-design.org/literature/topics/human-computer-interaction' },
    ],
    journeyMap: [
      { step: 'Interests', title: 'Empathy & Visual Craft', details: ['Observing how people use tools'] },
      { step: 'Subjects', title: 'Art, Psych & Computing', details: ['Perception, storytelling, basic code'] },
      { step: 'Choices', title: 'Any Stream + Portfolio', details: ['Sketchbooks, problem-finding habits'] },
      { step: 'Degrees', title: 'B.Des / Cognitive Sci', details: ['Studio critique, research methods'] },
      { step: 'Skills', title: 'Figma, Research & Systems', details: ['Prototyping, usability testing'] },
      { step: 'Careers', title: 'Product Designer / UX Researcher', details: ['Tech, EdTech, Healthcare, Civic Labs'] },
    ],
  },
  {
    id: 'biomedical-healthcare-research',
    title: 'Biomedical Sciences & Healthcare Research',
    category: 'Life Sciences & Health',
    interestTags: ['Healthcare & Biology', 'Research', 'Social Impact'],
    subjectTags: ['Biology', 'Chemistry', 'Mathematics', 'Statistics'],
    suitableStages: ['school', 'intermediate', 'undergraduate', 'postgraduate'],
    overview:
      'Investigates human health, genetics, therapeutics, and diagnostics—bridging laboratory biology, clinical trials, and computational bioinformatics.',
    whyMatch:
      'Well suited if you are fascinated by how living systems work and want to contribute to medicine, diagnostics, or public health.',
    relevantSubjects: ['Biology', 'Chemistry', 'Mathematics / Biostatistics', 'Physics'],
    educationalQualifications:
      'PCB (or PCMB) in high school, followed by B.Sc/B.Tech in Biotechnology, Life Sciences, Pharmacy, or Medicine.',
    streamsAndCourses: [
      'School / Intermediate: Science with Biology & Chemistry (keeping Math helps for bioinformatics)',
      'Undergraduate: B.Sc Biotechnology / Microbiology, B.Tech Biomedical, B.Pharm, MBBS',
      'Postgraduate: M.Sc Molecular Biology, M.Tech Bioinformatics, MPH, Ph.D.',
    ],
    degreeOptions: [
      'B.Sc (Hons) in Biological Sciences / Biotechnology',
      'B.Tech in Biomedical Engineering / Bioinformatics',
      'B.Pharm / Clinical Research tracks',
    ],
    specializations: [
      'Genomics & Bioinformatics',
      'Pharmacology & Drug Discovery',
      'Public Health & Epidemiology',
      'Medical Devices & Diagnostics',
    ],
    entranceExams: [
      {
        region: 'India',
        exams: ['CUET-UG (Central Universities)', 'IAT (IISER Aptitude Test)', 'NEET-UG (clinical medicine)', 'GAT-B / GATE XL-BT (postgraduate)'],
        note: 'Illustrative examples; verify official exam portals.',
      },
    ],
    eligibilityNote:
      'Clinical medicine requires specific medical entrance qualifications; research & biotech offer multiple non-clinical B.Sc/B.Tech routes.',
    requiredSkills: [
      'Experimental Design & Lab Safety',
      'Biostatistics & R/Python Basics',
      'Scientific Literature Reading',
      'Data Integrity & Documentation',
    ],
    recommendedProjects: [
      'Summarize 3 peer-reviewed open-access papers on a disease mechanism into a plain-language brief',
      'Explore an open protein/genomics database tutorial and document your findings',
    ],
    internshipOpportunities: [
      'Summer Research Fellow in university biology labs',
      'Clinical Data / Pharmacovigilance Intern',
      'Biotech R&D Intern',
    ],
    potentialJobRoles: [
      'Biomedical Researcher',
      'Bioinformatics Analyst',
      'Clinical Research Associate',
      'Regulatory Affairs Specialist',
    ],
    furtherEducation: [
      'M.Sc / Integrated Ph.D. in Life Sciences',
      'Master of Public Health (MPH)',
    ],
    indicativeSalary: [
      {
        region: 'India',
        entry: 'INR 4–8 LPA (indicative)',
        mid: 'INR 10–22 LPA (indicative)',
        note: 'Indicative range; research fellowships and industry R&D differ.',
      },
    ],
    alternativeRoutes: [
      'CS/Math undergrad → Computational Biology Master’s',
      'Life Sciences undergrad → Public Health (MPH) or Healthcare Management',
    ],
    nextSteps: [
      'Ask the AI Mentor about non-clinical vs. clinical biology pathways in your country',
      'Track a biology research summary in your Student Portfolio',
    ],
    references: [
      { label: 'NIH — Careers in Biomedical Research', url: 'https://www.training.nih.gov/' },
    ],
    journeyMap: [
      { step: 'Interests', title: 'Living Systems & Health', details: ['Curiosity about cells, genetics, medicine'] },
      { step: 'Subjects', title: 'Bio, Chem & Stats', details: ['Molecular basis, lab methods'] },
      { step: 'Choices', title: 'PCB / PCMB Track', details: ['Keeping quantitative literacy strong'] },
      { step: 'Degrees', title: 'B.Sc / B.Tech / B.Pharm', details: ['Biotech, Life Sciences, Biomedical'] },
      { step: 'Skills', title: 'Lab + Bioinformatics', details: ['Assays, R/Python, literature synthesis'] },
      { step: 'Careers', title: 'Researcher / Bioinformatician', details: ['Labs, pharma, public health'] },
    ],
  },
  {
    id: 'renewable-energy-engineering',
    title: 'Renewable Energy & Electrical Systems',
    category: 'Engineering & Sustainability',
    interestTags: ['Climate & Sustainability', 'Building Products', 'Systems'],
    subjectTags: ['Physics', 'Mathematics', 'Chemistry'],
    suitableStages: ['school', 'intermediate', 'undergraduate', 'postgraduate'],
    overview:
      'Designs solar, wind, battery storage, and smart-grid infrastructure to power a cleaner, more resilient energy transition.',
    whyMatch:
      'Ideal if you enjoy Physics and Mathematics and want tangible engineering impact on climate and infrastructure.',
    relevantSubjects: ['Physics (Electromagnetism & Thermodynamics)', 'Mathematics', 'Chemistry (Materials/Electrochemistry)'],
    educationalQualifications:
      'PCM in high school followed by Electrical, Mechanical, or Energy Engineering.',
    streamsAndCourses: [
      'School / Intermediate: Science (PCM)',
      'Undergraduate: B.Tech Electrical Engineering, Mechanical Engineering, Energy Engineering',
      'Postgraduate: M.Tech Energy Systems, MS Sustainable Energy',
    ],
    degreeOptions: [
      'B.Tech in Electrical & Electronics Engineering',
      'B.Tech in Energy Science & Engineering',
    ],
    specializations: [
      'Battery Storage & EV Powertrains',
      'Smart Grids & Power Electronics',
      'Solar Photovoltaics & Grid Integration',
    ],
    entranceExams: [
      {
        region: 'India',
        exams: ['JEE Main / Advanced', 'State Engineering CETs', 'GATE EE / ME (postgraduate)'],
        note: 'Illustrative examples; verify official guidelines.',
      },
    ],
    eligibilityNote:
      'Engineering programs typically require Physics, Chemistry, and Mathematics in Class 12.',
    requiredSkills: [
      'Circuit Analysis & Power Systems',
      'MATLAB / Simulink / Python',
      'CAD & Hardware Prototyping',
      'Energy Economics Basics',
    ],
    recommendedProjects: [
      'Simulate household solar + battery sizing for your local city irradiance data',
      'Build a small microcontroller-based energy monitor',
    ],
    internshipOpportunities: [
      'EV Powertrain / Battery Testing Intern',
      'Renewable Utility Engineering Intern',
    ],
    potentialJobRoles: [
      'Power Systems Engineer',
      'Battery Systems Engineer',
      'Renewable Project Engineer',
      'Grid Integration Analyst',
    ],
    furtherEducation: [
      'M.Tech in Energy Science',
      'MBA in Sustainability & Infrastructure',
    ],
    indicativeSalary: [
      {
        region: 'India',
        entry: 'INR 5–10 LPA (indicative)',
        mid: 'INR 12–24 LPA (indicative)',
        note: 'Indicative range only.',
      },
    ],
    alternativeRoutes: [
      'Polytechnic Diploma in Electrical → B.Tech lateral entry',
    ],
    nextSteps: [
      'Compare with "Software Engineering & AI Systems" if you prefer software over hardware',
    ],
    references: [
      { label: 'International Renewable Energy Agency (IRENA) — Jobs & Skills', url: 'https://www.irena.org/' },
    ],
    journeyMap: [
      { step: 'Interests', title: 'Energy & Climate Action', details: ['How grids, batteries, and clean tech work'] },
      { step: 'Subjects', title: 'Physics & Math', details: ['Circuits, calculus, thermodynamics'] },
      { step: 'Choices', title: 'PCM Engineering Track', details: ['Hands-on electronics & science fairs'] },
      { step: 'Degrees', title: 'B.Tech Electrical / Energy', details: ['Power electronics, control systems'] },
      { step: 'Skills', title: 'Simulation & Hardware', details: ['MATLAB, Python, lab testing'] },
      { step: 'Careers', title: 'Power / Battery Engineer', details: ['Clean energy, EV, smart grid firms'] },
    ],
  },
];

