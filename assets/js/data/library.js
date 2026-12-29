// Every downloadable subject. To add one, add a line here and upload the PDF.
// `lessons` lists the Level 7 lesson subjects that relate to it, and `read` is its online reading page.
const civil = file => `/pdfs/civil/${file}.pdf`;
const school = file => `/pdfs/school/${file}.pdf`;
const notes = file => `/pdfs/notes/${file}.pdf`;

export const STUDY_NOTES = [
  { tag: "General knowledge", title: "Nepal at a glance", text: "Revise national symbols, geography, major rivers and mountains, important dates, and current affairs. Verify changing facts against recent official sources.", pdf: notes("general-knowledge"), links: [["Modern history and personalities", "/#loksewa/i-a1/1.4"], ["Current affairs", "/#loksewa/i-a1/1.16"]] },
  { tag: "Constitution", title: "Governance & rights", text: "Outline the three levels of government, fundamental rights, directive principles, the legislature, executive, judiciary, and constitutional bodies.", pdf: notes("constitution"), links: [["Constitution of Nepal", "/#loksewa/i-a1/1.8"], ["Three levels of government", "/#loksewa/i-a1/1.9"]] },
  { tag: "Geography", title: "Land & resources", text: "Review Nepal's physical regions, climate, watersheds, biodiversity, natural resources, and the opportunities and risks of development.", pdf: notes("geography"), links: [["Geography and population", "/#loksewa/i-a1/1.1"], ["Natural resources", "/#loksewa/i-a1/1.2"], ["Climate and livelihoods", "/#loksewa/i-a1/1.3"]] },
  { tag: "Public administration", title: "Public service basics", text: "Study good governance, accountability, service delivery, inclusion, transparency, public ethics, and the role of civil servants.", pdf: notes("public-administration"), links: [["Civil service law and conduct", "/#loksewa/i-a1/1.10"], ["Public services", "/#loksewa/i-a1/1.11"], ["Public Service Charter", "/#loksewa/i-a1/1.12"]] },
  { tag: "Study method", title: "Make revision stick", text: "Break the syllabus into weekly topics. Use short recall sessions, practice questions, and a list of concepts to revisit.", links: [["Quick practice", "/#practice/quick"]] },
  { tag: "Exam readiness", title: "Plan your preparation", text: "Check the latest official syllabus and exam notices for your post. Set realistic milestones and reserve time for mock tests.", links: [["Level 7 syllabus", "/#loksewa/syllabus"], ["Take a test", "/#practice"]] }
];

export const SCHOOL_SUBJECTS = {
  "Grade 11": [
    { title: "Engineering Surveying", text: "Plane table, theodolite, contouring, tacheometry and curves.", lessons: ["I-T2"], read: "/#grade-11-12/grade-11-engineering-surveying", files: [{ name: "Trigonometric levelling", pdf: school("trigonometric-levelling") }, { name: "Horizontal curves", pdf: school("horizontal-curves") }] },
    { title: "Applied Mechanics", text: "Forces, friction, centre of gravity and structural analysis.", lessons: ["I-T1"], read: "/#grade-11-12/grade-11-applied-mechanics", files: [{ pdf: school("applied-mechanics") }] },
    { title: "Geotechnical Engineering", text: "Soil properties, permeability, shear strength and foundations.", lessons: ["I-T5", "II-A2"], read: "/#grade-11-12/grade-11-geo-technical-engineering", files: [{ pdf: school("geo-technical-engineering") }] },
    { title: "Estimating, Costing & Supervision", text: "Earthwork, valuation, specifications and estimates.", lessons: ["I-T7"], read: "/#grade-11-12/grade-11-estimating-costing-supervision", files: [{ pdf: school("estimating-costing-supervision") }] }
  ],
  "Grade 12": [
    { title: "Mechanics of Structure", text: "Loads, supports, shear force, bending moment and trusses.", lessons: ["I-T1", "II-A1"], read: "/#grade-11-12/grade-12-mechanics-of-structure", files: [{ pdf: school("mechanics-of-structure") }] },
    { title: "Fluid Mechanics", text: "Hydrostatics, pipe flow and open channel flow.", lessons: ["II-B"], read: "/#grade-11-12/grade-12-fluid-mechanics", files: [{ pdf: school("fluid-mechanics") }] },
    { title: "RCC Structure", text: "Design of reinforced concrete, steel and timber elements.", lessons: ["I-T4", "II-A1"], read: "/#grade-11-12/grade-12-rcc-structure", files: [{ pdf: school("rcc-structure") }] },
    { title: "Construction Management", text: "Planning, CPM and PERT, contracts, quality and safety.", lessons: ["I-T6"], read: "/#grade-11-12/grade-12-construction-management", files: [{ pdf: school("construction-management") }] }
  ]
};

export const SCHOOL_PAPERS = {
  "Grade 11": [{ title: "Applied Mechanics", text: "First terminal examination · 50 marks · 2 hours.", read: "/#grade-11-12/grade-11-applied-mechanics-exam-paper", files: [{ pdf: school("applied-mechanics-first-terminal") }] }]
};

export const SCHOOL_CURRICULUM = { title: "Civil Engineering curriculum (Grade 9–12)", text: "Curriculum Development Centre, 2078.", read: "/#grade-11-12/grade-11-civil-engineering-curriculum-grade-9-12-", files: [{ pdf: school("curriculum") }] };

export const PROVINCIAL_GUIDES = [
  { title: "Provincial Loksewa guide", text: "How the provincial commissions work, and how their examinations differ from the federal one.", read: "/#loksewa/pradesh-loksewa-overview" },
  { title: "Sub-Engineer · Level 5", text: "Reading guide for Assistant Level 5 (Sub-Engineer / Overseer) Civil Engineering examinations.", read: "/#loksewa/pradesh-sub-engineer-level-5" },
  { title: "Civil Engineer · Level 7", text: "Reading guide for Officer Level 7 posts in provincial ministries, directorates and municipalities.", read: "/#loksewa/pradesh-engineer-level-7" }
];

export const PROVINCES = [
  { name: "Koshi", seat: "Biratnagar", districts: 14, url: "https://psc.koshi.gov.np/" },
  { name: "Madhesh", seat: "Janakpurdham", districts: 8, url: "https://ppsc.madhesh.gov.np/" },
  { name: "Bagmati", seat: "Hetauda", districts: 13, url: "https://spsc.bagamati.gov.np/" },
  { name: "Gandaki", seat: "Pokhara", districts: 11, url: "https://ppsc.gandaki.gov.np/" },
  { name: "Lumbini", seat: "Butwal / Deukhuri", districts: 12, url: "https://ppsc.lumbini.gov.np/" },
  { name: "Karnali", seat: "Birendranagar, Surkhet", districts: 10, url: "https://ppsc.karnali.gov.np/" },
  { name: "Sudurpashchim", seat: "Dhangadhi, Kailali", districts: 9, url: "https://psc.sudurpashchim.gov.np/" }
];

export const BOOKS = {
  "Paper I · General and public service": [
    { title: "General Awareness & Current Affairs", text: "General knowledge and current affairs preparation.", files: [{ pdf: civil("general-awareness") }], lessons: ["I-A1"] },
    { title: "Public Management & Governance", text: "Public administration, governance, and service delivery.", files: [{ pdf: civil("public-management") }], lessons: ["I-A1"] }],
  "Engineering basics": [
    { title: "Engineering Mechanics", text: "Statics, forces, equilibrium, and basic mechanics.", files: [{ pdf: civil("engineering-mechanics") }], lessons: ["I-T1"] },
    { title: "Strength of Materials", text: "Stress, strain, bending, torsion, and material behaviour.", files: [{ pdf: civil("strength-of-materials") }], lessons: ["I-T1"] },
    { title: "Engineering Drawing", text: "Technical drawing, plans, sections, and details.", files: [{ pdf: civil("engineering-drawing") }], lessons: ["I-T8"] }],
  "Surveying & geomatics": [
    { title: "Surveying", text: "Levelling, traversing, setting out, and survey methods.", files: [{ pdf: civil("surveying") }], lessons: ["I-T2"] }],
  "Materials & construction": [
    { title: "Building Materials", text: "Properties, testing, and uses of common construction materials.", files: [{ pdf: civil("building-materials") }], lessons: ["I-T3"] },
    { title: "Construction Technology", text: "Building construction methods, components, and practice.", files: [{ pdf: civil("construction-technology") }], lessons: ["I-T4"] }],
  "Structural engineering": [
    { title: "Structural Analysis", text: "Analysis of beams, frames, and structural systems.", files: [{ pdf: civil("structural-analysis") }], lessons: ["I-T1"] },
    { title: "Reinforced Concrete Design", text: "Design concepts and detailing for reinforced concrete structures.", files: [{ pdf: civil("reinforced-concrete-design") }], lessons: ["II-A1"] },
    { title: "Steel Structure Design", text: "Steel members, connections, and structural design basics.", files: [{ pdf: civil("steel-structure-design") }], lessons: ["II-A1"] }],
  "Geotechnical engineering": [
    { title: "Soil Mechanics", text: "Soil classification, compaction, seepage, and shear strength.", files: [{ pdf: civil("soil-mechanics") }], lessons: ["I-T5", "II-A2"] },
    { title: "Foundation Engineering", text: "Foundation types, bearing capacity, and settlement.", files: [{ pdf: civil("foundation-engineering") }], lessons: ["II-A2"] }],
  "Hydraulics & hydrology": [
    { title: "Fluid Mechanics & Hydraulics", text: "Fluid properties, flow, pipes, and open channels.", files: [{ pdf: civil("fluid-mechanics-hydraulics") }], lessons: ["II-B"] },
    { title: "Engineering Hydrology", text: "Rainfall, runoff, floods, and water-resource estimation.", files: [{ pdf: civil("engineering-hydrology") }], lessons: ["II-B"] }],
  "Irrigation engineering": [
    { title: "Irrigation Engineering", text: "Irrigation methods, canals, and water distribution.", files: [{ pdf: civil("irrigation-engineering") }], lessons: ["II-B"] }],
  "Water supply & sanitation": [
    { title: "Water Supply Engineering", text: "Water sources, treatment, storage, and distribution.", files: [{ pdf: civil("water-supply-engineering") }], lessons: ["II-D"] },
    { title: "Wastewater & Sanitation", text: "Wastewater collection, treatment, and sanitation systems.", files: [{ pdf: civil("wastewater-sanitation") }], lessons: ["II-D"] }],
  "Environmental engineering": [
    { title: "Environmental Engineering", text: "Pollution control, solid waste, and environmental management.", files: [{ pdf: civil("environmental-engineering") }], lessons: ["II-D"] }],
  "Transportation engineering": [
    { title: "Highway Engineering", text: "Highway alignment, geometric design, and pavement basics.", files: [{ pdf: civil("highway-engineering") }], lessons: ["II-C"] },
    { title: "Transportation Engineering", text: "Transport planning, traffic, and transportation systems.", files: [{ pdf: civil("transportation-engineering") }], lessons: ["II-C"] }],
  "Estimating, costing & contracts": [
    { title: "Estimating & Costing", text: "Quantity estimation, rate analysis, and cost planning.", files: [{ pdf: civil("estimating-costing") }], lessons: ["I-T7"] },
    { title: "Contracts & Procurement", text: "Construction contracts, procurement, and tendering concepts.", files: [{ pdf: civil("contracts-procurement") }], lessons: ["I-T6"] }],
  "Project & construction management": [
    { title: "Construction Project Management", text: "Planning, scheduling, monitoring, and site management.", files: [{ pdf: civil("construction-project-management") }], lessons: ["I-T6"] }]
};

export const LESSON_TITLES = {
  "I-A1": "General Awareness", "I-T1": "Structural Engineering (Paper I)", "I-T2": "Engineering Survey", "I-T3": "Construction Materials", "I-T4": "Concrete Technology",
  "I-T5": "Geotechnical Engineering (Paper I)", "I-T6": "Construction Management", "I-T7": "Estimating and Costing", "I-T8": "Engineering Drawing",
  "II-A1": "Structural Engineering (Paper II)", "II-A2": "Geotechnical Engineering (Paper II)", "II-B": "Water Resource Engineering", "II-C": "Transportation Engineering", "II-D": "Public Health Engineering"
};
