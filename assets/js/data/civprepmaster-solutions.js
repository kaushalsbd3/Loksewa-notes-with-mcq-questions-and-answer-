// Source-verified catalogue links from https://arunpanthi.com.np/Resources/Solutions/.
// Only the three subject-specific links actually published on that page are listed as solutions.
// Remaining subjects are retained as searchable, collapsed entries without invented links.
const solutionLinks = {
  cem: "https://cavestudy.com/wp-content/uploads/2023/09/CEM-Manual.pdf",
  project: "https://www.scribd.com/document/833011830/Project-Engineering-Sks-Book",
  applied: "https://www.scribd.com/document/576368302/Applied-Dynamics-Manual"
};

export const CIVPREP_SOLUTION_SUBJECTS = [
  { name: "Engineering Drawing", resources: [] },
  { name: "Construction Materials", resources: [] },
  { name: "Strength of Materials", resources: [] },
  { name: "Fluid Mechanics", resources: [] },
  { name: "Surveying", resources: [] },
  { name: "Engineering Geology", resources: [] },
  { name: "Building Construction and Drawings", resources: [] },
  { name: "Theory of Structures", resources: [] },
  { name: "Hydraulics", resources: [] },
  { name: "Soil Mechanics", resources: [] },
  { name: "Concrete Technology and Masonry Structures", resources: [] },
  { name: "Engineering Economics", resources: [] },
  { name: "Foundation Engineering", resources: [] },
  { name: "Transportation Engineering", resources: [] },
  { name: "Estimation and Valuation", resources: [] },
  { name: "Engineering Hydrology", resources: [] },
  { name: "Design of Steel and Timber Structures", resources: [] },
  { name: "Water Supply Engineering", resources: [] },
  { name: "Irrigation Engineering", resources: [] },
  { name: "Project Management", resources: [
    { title: "Project Management · Scribd source link", url: solutionLinks.project, note: "The CivPrepMaster page labels this Project Management, but the Scribd destination currently identifies itself as “Document Scanning with CamScanner”. Check the document before relying on it." }
  ] },
  { name: "Engineering Professional Practices", resources: [] },
  { name: "Hydropower Engineering", resources: [] },
  { name: "Construction Management", resources: [
    { title: "CEM Manual · CaveStudy PDF", url: solutionLinks.cem }
  ] },
  { name: "Design of Reinforced Cement Concrete Structures", resources: [] },
  { name: "Sanitation Engineering", resources: [] },
  { name: "Airport Engineering", resources: [] },
  { name: "Applied Mechanics", resources: [
    { title: "Applied Dynamics Manual · Scribd", url: solutionLinks.applied }
  ] }
];

export const CIVPREP_SOLUTION_NAV = [
  { title: "Past Questions", url: "https://arunpanthi.com.np/Resources/Past-Questions/" },
  { title: "Books", url: "https://arunpanthi.com.np/Resources/Books" },
  { title: "Notes", url: "https://arunpanthi.com.np/NEC-license-preparation/Notes" },
  { title: "NEC Model Tests", url: "https://arunpanthi.com.np/NEC-license-preparation/Test" }
];
