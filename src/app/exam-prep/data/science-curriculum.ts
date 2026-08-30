/**
 * EduVerse Science Curriculum — Classes 6–12
 * Structured subject and topic data for Exam Prep Mode
 */

export interface Topic {
  id: string;
  name: string;
  hasAR?: boolean;
  hasVR?: boolean;
  arModel?: string;
  vrScene?: string;
}

export interface Subject {
  id: string;
  name: string;
  color: string;
  icon: string;
  topics: Topic[];
}

export interface ClassCurriculum {
  classLevel: string;
  className: string;
  subjects: Subject[];
}

export const scienceCurriculum: ClassCurriculum[] = [
  {
    classLevel: "6",
    className: "Class 6",
    subjects: [
      {
        id: "science",
        name: "Science",
        color: "from-edu-purple to-edu-blue",
        icon: "🔬",
        topics: [
          { id: "components-of-food", name: "Components of Food" },
          { id: "sorting-materials", name: "Sorting Materials" },
          { id: "separation-of-substances", name: "Separation of Substances" },
          { id: "changes-around-us", name: "Changes Around Us" },
          { id: "getting-to-know-plants", name: "Getting to Know Plants" },
          { id: "body-movements", name: "Body Movements" },
          { id: "living-organisms", name: "Living Organisms" },
          { id: "motion-and-measurement", name: "Motion and Measurement" },
          { id: "light-shadows-reflections", name: "Light, Shadows and Reflections" },
          { id: "electricity-and-circuits", name: "Electricity and Circuits" },
          { id: "fun-with-magnets", name: "Fun with Magnets" },
          { id: "water", name: "Water" },
          { id: "air-around-us", name: "Air Around Us" },
          { id: "garbage-in-garbage-out", name: "Garbage In, Garbage Out" },
        ],
      },
    ],
  },
  {
    classLevel: "7",
    className: "Class 7",
    subjects: [
      {
        id: "science",
        name: "Science",
        color: "from-edu-cyan to-edu-teal",
        icon: "🧪",
        topics: [
          { id: "nutrition-in-plants", name: "Nutrition in Plants" },
          { id: "nutrition-in-animals", name: "Nutrition in Animals" },
          { id: "heat", name: "Heat" },
          { id: "acids-bases-and-salts", name: "Acids, Bases and Salts" },
          { id: "physical-and-chemical-changes", name: "Physical and Chemical Changes" },
          { id: "weather-and-climate", name: "Weather and Climate" },
          { id: "soil", name: "Soil" },
          { id: "respiration-in-organisms", name: "Respiration in Organisms" },
          { id: "transportation-in-animals-and-plants", name: "Transportation in Animals and Plants" },
          { id: "reproduction-in-plants", name: "Reproduction in Plants" },
          { id: "motion-and-time", name: "Motion and Time" },
          { id: "electric-current-and-its-effects", name: "Electric Current and Its Effects" },
          { id: "light", name: "Light" },
          { id: "winds-storms-and-cyclones", name: "Winds, Storms and Cyclones" },
        ],
      },
    ],
  },
  {
    classLevel: "8",
    className: "Class 8",
    subjects: [
      {
        id: "science",
        name: "Science",
        color: "from-edu-teal to-edu-green",
        icon: "⚗️",
        topics: [
          { id: "crop-production", name: "Crop Production" },
          { id: "microorganisms", name: "Microorganisms" },
          { id: "coal-and-petroleum", name: "Coal and Petroleum" },
          { id: "combustion-and-flame", name: "Combustion and Flame" },
          { id: "conservation-of-plants-and-animals", name: "Conservation of Plants and Animals" },
          { id: "cell-structure-and-functions", name: "Cell Structure and Functions", hasAR: true, arModel: "cell" },
          { id: "reproduction-in-animals", name: "Reproduction in Animals" },
          { id: "force-and-pressure", name: "Force and Pressure" },
          { id: "friction", name: "Friction" },
          { id: "sound", name: "Sound" },
          { id: "chemical-effects-of-electric-current", name: "Chemical Effects of Electric Current" },
          { id: "light", name: "Light" },
          { id: "stars-and-solar-system", name: "Stars and Solar System", hasVR: true, vrScene: "solar-system" },
          { id: "pollution-of-air-and-water", name: "Pollution of Air and Water" },
        ],
      },
    ],
  },
  {
    classLevel: "9",
    className: "Class 9",
    subjects: [
      {
        id: "physics",
        name: "Physics",
        color: "from-edu-purple to-edu-blue",
        icon: "⚡",
        topics: [
          { id: "motion", name: "Motion" },
          { id: "force-and-laws-of-motion", name: "Force and Laws of Motion" },
          { id: "gravitation", name: "Gravitation" },
          { id: "work-and-energy", name: "Work and Energy" },
          { id: "sound", name: "Sound" },
        ],
      },
      {
        id: "chemistry",
        name: "Chemistry",
        color: "from-edu-cyan to-edu-teal",
        icon: "🧪",
        topics: [
          { id: "matter-in-our-surroundings", name: "Matter in Our Surroundings" },
          { id: "is-matter-around-us-pure", name: "Is Matter Around Us Pure" },
          { id: "atoms-and-molecules", name: "Atoms and Molecules" },
          { id: "structure-of-atom", name: "Structure of Atom", hasAR: true, arModel: "atom" },
        ],
      },
      {
        id: "biology",
        name: "Biology",
        color: "from-edu-teal to-edu-green",
        icon: "🧬",
        topics: [
          { id: "cell", name: "Cell", hasAR: true, arModel: "cell" },
          { id: "tissues", name: "Tissues" },
          { id: "diversity-in-living-organisms", name: "Diversity in Living Organisms" },
          { id: "why-do-we-fall-ill", name: "Why Do We Fall Ill" },
          { id: "natural-resources", name: "Natural Resources" },
          { id: "improvement-in-food-resources", name: "Improvement in Food Resources" },
        ],
      },
    ],
  },
  {
    classLevel: "10",
    className: "Class 10",
    subjects: [
      {
        id: "physics",
        name: "Physics",
        color: "from-edu-purple to-edu-blue",
        icon: "⚡",
        topics: [
          { id: "light-reflection-and-refraction", name: "Light – Reflection and Refraction" },
          { id: "human-eye-and-colourful-world", name: "Human Eye and Colourful World", hasAR: true, arModel: "eye" },
          { id: "electricity", name: "Electricity" },
          { id: "magnetic-effects-of-electric-current", name: "Magnetic Effects of Electric Current" },
          { id: "sources-of-energy", name: "Sources of Energy" },
        ],
      },
      {
        id: "chemistry",
        name: "Chemistry",
        color: "from-edu-cyan to-edu-teal",
        icon: "🧪",
        topics: [
          { id: "chemical-reactions-and-equations", name: "Chemical Reactions and Equations" },
          { id: "acids-bases-and-salts", name: "Acids, Bases and Salts" },
          { id: "metals-and-non-metals", name: "Metals and Non-metals" },
          { id: "carbon-and-its-compounds", name: "Carbon and Its Compounds" },
          { id: "periodic-classification-of-elements", name: "Periodic Classification of Elements" },
        ],
      },
      {
        id: "biology",
        name: "Biology",
        color: "from-edu-teal to-edu-green",
        icon: "🧬",
        topics: [
          { id: "life-processes", name: "Life Processes", hasAR: true, arModel: "heart", hasVR: true, vrScene: "circulation" },
          { id: "control-and-coordination", name: "Control and Coordination" },
          { id: "how-do-organisms-reproduce", name: "How Do Organisms Reproduce" },
          { id: "heredity", name: "Heredity" },
          { id: "our-environment", name: "Our Environment" },
          { id: "sustainable-management-of-natural-resources", name: "Sustainable Management of Natural Resources" },
        ],
      },
    ],
  },
  {
    classLevel: "11",
    className: "Class 11",
    subjects: [
      {
        id: "physics",
        name: "Physics",
        color: "from-edu-purple to-edu-blue",
        icon: "⚡",
        topics: [
          { id: "units-and-measurements", name: "Units and Measurements" },
          { id: "motion", name: "Motion" },
          { id: "laws-of-motion", name: "Laws of Motion" },
          { id: "work-energy-and-power", name: "Work Energy and Power" },
          { id: "system-of-particles", name: "System of Particles" },
          { id: "gravitation", name: "Gravitation" },
          { id: "mechanical-properties", name: "Mechanical Properties" },
          { id: "thermodynamics", name: "Thermodynamics" },
          { id: "oscillations", name: "Oscillations" },
          { id: "waves", name: "Waves" },
        ],
      },
      {
        id: "chemistry",
        name: "Chemistry",
        color: "from-edu-cyan to-edu-teal",
        icon: "🧪",
        topics: [
          { id: "basic-concepts-of-chemistry", name: "Basic Concepts of Chemistry" },
          { id: "structure-of-atom", name: "Structure of Atom" },
          { id: "periodic-classification", name: "Periodic Classification" },
          { id: "chemical-bonding", name: "Chemical Bonding" },
          { id: "thermodynamics", name: "Thermodynamics" },
          { id: "equilibrium", name: "Equilibrium" },
          { id: "redox-reactions", name: "Redox Reactions" },
          { id: "organic-chemistry-basics", name: "Organic Chemistry Basics" },
          { id: "hydrocarbons", name: "Hydrocarbons" },
        ],
      },
      {
        id: "biology",
        name: "Biology",
        color: "from-edu-teal to-edu-green",
        icon: "🧬",
        topics: [
          { id: "living-world", name: "Living World" },
          { id: "biological-classification", name: "Biological Classification" },
          { id: "plant-kingdom", name: "Plant Kingdom" },
          { id: "animal-kingdom", name: "Animal Kingdom" },
          { id: "cell-structure", name: "Cell Structure", hasAR: true, arModel: "cell" },
          { id: "biomolecules", name: "Biomolecules" },
          { id: "cell-cycle", name: "Cell Cycle" },
          { id: "photosynthesis", name: "Photosynthesis", hasVR: true, vrScene: "photosynthesis" },
          { id: "respiration", name: "Respiration" },
          { id: "human-physiology", name: "Human Physiology" },
          { id: "neural-control", name: "Neural Control" },
          { id: "chemical-coordination", name: "Chemical Coordination" },
        ],
      },
    ],
  },
  {
    classLevel: "12",
    className: "Class 12",
    subjects: [
      {
        id: "physics",
        name: "Physics",
        color: "from-edu-purple to-edu-blue",
        icon: "⚡",
        topics: [
          { id: "electrostatics", name: "Electrostatics" },
          { id: "current-electricity", name: "Current Electricity" },
          { id: "moving-charges-and-magnetism", name: "Moving Charges and Magnetism" },
          { id: "electromagnetic-induction", name: "Electromagnetic Induction" },
          { id: "alternating-current", name: "Alternating Current" },
          { id: "electromagnetic-waves", name: "Electromagnetic Waves" },
          { id: "ray-optics", name: "Ray Optics" },
          { id: "wave-optics", name: "Wave Optics" },
          { id: "dual-nature", name: "Dual Nature" },
          { id: "atoms", name: "Atoms" },
          { id: "nuclei", name: "Nuclei" },
          { id: "semiconductor-electronics", name: "Semiconductor Electronics" },
        ],
      },
      {
        id: "chemistry",
        name: "Chemistry",
        color: "from-edu-cyan to-edu-teal",
        icon: "🧪",
        topics: [
          { id: "solutions", name: "Solutions" },
          { id: "electrochemistry", name: "Electrochemistry" },
          { id: "chemical-kinetics", name: "Chemical Kinetics" },
          { id: "surface-chemistry", name: "Surface Chemistry" },
          { id: "coordination-compounds", name: "Coordination Compounds" },
          { id: "haloalkanes", name: "Haloalkanes" },
          { id: "alcohols-phenols-and-ethers", name: "Alcohols Phenols and Ethers" },
          { id: "aldehydes-ketones-and-carboxylic-acids", name: "Aldehydes Ketones and Carboxylic Acids" },
          { id: "amines", name: "Amines" },
          { id: "biomolecules", name: "Biomolecules" },
          { id: "polymers", name: "Polymers" },
          { id: "chemistry-in-everyday-life", name: "Chemistry in Everyday Life" },
        ],
      },
      {
        id: "biology",
        name: "Biology",
        color: "from-edu-teal to-edu-green",
        icon: "🧬",
        topics: [
          { id: "reproduction", name: "Reproduction" },
          { id: "sexual-reproduction-in-flowering-plants", name: "Sexual Reproduction in Flowering Plants" },
          { id: "human-reproduction", name: "Human Reproduction" },
          { id: "reproductive-health", name: "Reproductive Health" },
          { id: "genetics", name: "Genetics" },
          { id: "molecular-basis-of-inheritance", name: "Molecular Basis of Inheritance", hasAR: true, arModel: "dna" },
          { id: "evolution", name: "Evolution" },
          { id: "human-health-and-disease", name: "Human Health and Disease" },
          { id: "biotechnology", name: "Biotechnology" },
          { id: "organisms-and-populations", name: "Organisms and Populations" },
          { id: "ecosystem", name: "Ecosystem" },
          { id: "biodiversity-and-conservation", name: "Biodiversity and Conservation" },
        ],
      },
    ],
  },
];

export function getCurriculumForClass(classLevel: string): ClassCurriculum | undefined {
  return scienceCurriculum.find((c) => c.classLevel === classLevel);
}

export function getSubjectForClass(classLevel: string, subjectId: string): Subject | undefined {
  const cls = getCurriculumForClass(classLevel);
  return cls?.subjects.find((s) => s.id === subjectId);
}

export function getTopicForClass(classLevel: string, subjectId: string, topicId: string): Topic | undefined {
  const subject = getSubjectForClass(classLevel, subjectId);
  return subject?.topics.find((t) => t.id === topicId);
}

// XP awards per activity
export const XP_AWARDS = {
  notesCompleted: 5,
  flashcardsCompleted: 10,
  mindMapCompleted: 10,
  revisionCompleted: 15,
  hotsCompleted: 20,
  practiceCompleted: 25,
  pyqCompleted: 15,
  diagramCompleted: 10,
  topicMastered: 50,
};

// Completion weights (must sum to 1.0)
export const COMPLETION_WEIGHTS = {
  notesProgress:    0.10,
  flashcardProgress:0.15,
  mindMapProgress:  0.10,
  revisionProgress: 0.10,
  HOTSScore:        0.20,
  practiceScore:    0.20,
  PYQScore:         0.15,
};
