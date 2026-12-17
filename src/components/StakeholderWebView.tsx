import React, { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Users, 
  Leaf, 
  Building2, 
  ArrowRight, 
  RotateCcw, 
  X, 
  Compass,
  Move,
  BookOpen,
  AlertTriangle,
  ShieldAlert
} from "lucide-react";
import { useAppTheme } from "../context/ThemeContext";
import { 
  AnalyzeResult, 
  StakeholderStory, 
  StakeholderCategory 
} from "../types";

interface StakeholderWebViewProps {
  idea: string;
  results: AnalyzeResult;
  onProceedToJourney: () => void;
  onBackToConfessional: () => void;
}

type StageFilter = "all" | 1 | 2 | 3;

interface BranchNode extends StakeholderStory {
  stage: 1 | 2 | 3;
  parentId: string; // "core" or parent ID
  childrenIds: string[];
  x: number;
  y: number;
  ctrlX: number;
  ctrlY: number;
  pathD: string;
}

function cleanStakeholderName(str: string | undefined, fallback: string): string {
  if (!str || typeof str !== "string") return fallback;
  const s = str.trim().replace(/^["']|["']$/g, "").replace(/\.+$/, "");
  if (s.length > 68) {
    return fallback;
  }
  return s;
}

function buildStakeholdersFromOpenAlexResults(idea: string, results: AnalyzeResult): StakeholderStory[] {
  const cleanIdea = (idea || "").trim();
  const povs = results.data?.povs || [];
  const futurePOV = povs.find((p) => p.id === "future") || povs[0] || {} as any;
  const ecoPOV = povs.find((p) => p.id === "ecological") || povs[1] || povs[0] || {} as any;
  const ancPOV = povs.find((p) => p.id === "ancestral") || povs[2] || povs[0] || {} as any;
  const papers = Array.isArray(results.papers) ? results.papers : [];

  const p0 = papers[0] || ({} as any);
  const p1 = papers[1] || p0;
  const p2 = papers[2] || p1;
  const p3 = papers[3] || p0;
  const p4 = papers[4] || p1;
  const p5 = papers[5] || p2;

  return [
    // STAGE 1: Direct Harm (Primary 3 Touchpoints from the 3 Moral Imagination Pillars & OpenAlex Studies)
    {
      id: "s1-1",
      stage: 1,
      parentId: "core",
      childrenIds: ["s2-1", "s2-2"],
      harmSeverity: "Direct Harm",
      vulnerabilityLens: "DISPLACEMENT & WORKLOAD FRICTION",
      name: cleanStakeholderName(
        futurePOV.butterfly?.nodes?.[0]?.label || futurePOV.iceberg?.benefits?.[0],
        "Frontline Adopters & Direct Operators"
      ),
      category: "people",
      headline: futurePOV.butterfly?.nodes?.[0]?.label2Word || futurePOV.iceberg?.quadrants?.plannedSuccess?.label2Word || "DIRECT IMPACT",
      whoTheyAre: futurePOV.butterfly?.nodes?.[0]?.description || futurePOV.iceberg?.quadrants?.plannedSuccess?.text || `Workers and communities directly adopting "${cleanIdea}".`,
      whyTheyCare: futurePOV.iceberg?.benefits?.[0] || futurePOV.butterfly?.nodes?.[0]?.assumption || "Their daily workflow, agency, and livelihoods are immediately altered.",
      how: futurePOV.butterfly?.nodes?.[1]?.description || futurePOV.iceberg?.quadrants?.plannedSuccess?.text || "Adopts the new intervention directly into standard routines.",
      negativeConsequence: futurePOV.butterfly?.nodes?.[0]?.riskOrCounter || futurePOV.iceberg?.hiddenCons?.[0] || "Suffers direct displacement, cognitive fatigue, uncompensated overtime, or sudden technological obsolescence without transition safety nets.",
      paperCitation: p0.title ? `OpenAlex Research: "${p0.title}" (${p0.year || 2024})` : (futurePOV.iceberg?.quadrants?.plannedSuccess?.citation || "OpenAlex Systematic Literature"),
      evidence: p0.abstract ? p0.abstract.slice(0, 200) + "..." : (futurePOV.butterfly?.nodes?.[0]?.assumption || "Empirical findings from peer-reviewed literature.")
    },
    {
      id: "s1-2",
      stage: 1,
      parentId: "core",
      childrenIds: ["s2-3", "s2-4"],
      harmSeverity: "Direct Harm",
      vulnerabilityLens: "BIOME STRESS & RUNOFF ACCUMULATION",
      name: cleanStakeholderName(
        ecoPOV.butterfly?.nodes?.[0]?.label || ecoPOV.iceberg?.quadrants?.perverseRisks?.label2Word,
        "Living Biomes & Regional Ecosystems"
      ),
      category: "ecology",
      headline: ecoPOV.butterfly?.nodes?.[0]?.label2Word || ecoPOV.iceberg?.quadrants?.perverseRisks?.label2Word || "BIOSPHERE COMMONS",
      whoTheyAre: ecoPOV.butterfly?.nodes?.[0]?.description || ecoPOV.iceberg?.quadrants?.perverseRisks?.text || "The living soils, regional watersheds, and non-human ecologies encompassing this area.",
      whyTheyCare: ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.criticalCommentary || ecoPOV.iceberg?.hiddenCons?.[0] || "Natural ecological carrying capacities absorb physical and resource shifts.",
      how: ecoPOV.butterfly?.nodes?.[1]?.description || ecoPOV.iceberg?.quadrants?.perverseRisks?.text || "Receives biological and geochemical changes from implementation.",
      negativeConsequence: ecoPOV.butterfly?.nodes?.[0]?.riskOrCounter || ecoPOV.iceberg?.quadrants?.perverseRisks?.text || "Immediate physical degradation of soil microbiomes, thermal runoff into local waterways, and microclimate habitat stress.",
      paperCitation: p1.title ? `OpenAlex Research: "${p1.title}" (${p1.year || 2024})` : (ecoPOV.iceberg?.quadrants?.perverseRisks?.citation || "OpenAlex Environmental Literature"),
      evidence: p1.abstract ? p1.abstract.slice(0, 200) + "..." : (ecoPOV.butterfly?.nodes?.[1]?.riskOrCounter || "Ecological assessment from OpenAlex database.")
    },
    {
      id: "s1-3",
      stage: 1,
      parentId: "core",
      childrenIds: ["s2-5", "s2-6"],
      harmSeverity: "Direct Harm",
      vulnerabilityLens: "REGULATORY COMPLIANCE OVERLOAD",
      name: cleanStakeholderName(
        ancPOV.butterfly?.nodes?.[0]?.label || ancPOV.iceberg?.quadrants?.knownTradeoffs?.label2Word,
        "Public Commons & Civic Institutions"
      ),
      category: "institution",
      headline: ancPOV.butterfly?.nodes?.[0]?.label2Word || ancPOV.iceberg?.quadrants?.knownTradeoffs?.label2Word || "CIVIC GOVERNANCE",
      whoTheyAre: ancPOV.butterfly?.nodes?.[0]?.description || ancPOV.iceberg?.quadrants?.knownTradeoffs?.text || "The public regulatory bodies, legal systems, and ancestral commons governing collective safety.",
      whyTheyCare: ancPOV.house?.tiers?.find((t) => t.tier === "Safety")?.criticalCommentary || ancPOV.iceberg?.hiddenCons?.[0] || "Responsible for maintaining public safety, statutory compliance, and democratic accountability.",
      how: ancPOV.butterfly?.nodes?.[1]?.description || ancPOV.iceberg?.quadrants?.knownTradeoffs?.text || "Must adapt institutional standards, oversight protocols, and legal rules.",
      negativeConsequence: ancPOV.butterfly?.nodes?.[0]?.riskOrCounter || ancPOV.iceberg?.quadrants?.knownTradeoffs?.text || "Enforcement gridlock, resource depletion in civic inspection bodies, and statutory ambiguity leading to compromised safety oversight.",
      paperCitation: p2.title ? `OpenAlex Research: "${p2.title}" (${p2.year || 2024})` : (ancPOV.iceberg?.quadrants?.knownTradeoffs?.citation || "OpenAlex Governance Literature"),
      evidence: p2.abstract ? p2.abstract.slice(0, 200) + "..." : (ancPOV.butterfly?.nodes?.[1]?.assumption || "Institutional governance analysis from OpenAlex.")
    },

    // STAGE 2: Cascading Risk (Secondary Splits - 6 nodes)
    {
      id: "s2-1",
      stage: 2,
      parentId: "s1-1",
      childrenIds: ["s3-1"],
      harmSeverity: "Cascading Risk",
      vulnerabilityLens: "WORKFORCE DESKILLING & PRECARITY",
      name: cleanStakeholderName(
        futurePOV.butterfly?.nodes?.[1]?.label || futurePOV.house?.tiers?.find((t) => t.tier === "Esteem")?.label2Word,
        "Secondary Operational Labor & Trainees"
      ),
      category: "people",
      headline: futurePOV.butterfly?.nodes?.[1]?.label2Word || "WORKFORCE PIPELINE",
      whoTheyAre: futurePOV.butterfly?.nodes?.[1]?.description || futurePOV.house?.tiers?.find((t) => t.tier === "Esteem")?.impact || "Apprentices, technical operators, and junior staff executing downstream tasks.",
      whyTheyCare: futurePOV.butterfly?.nodes?.[1]?.riskOrCounter || futurePOV.house?.tiers?.find((t) => t.tier === "Esteem")?.criticalCommentary || "Professional skill progression and cognitive habits depend on workflow design.",
      how: futurePOV.butterfly?.nodes?.[1]?.assumption || "Executes daily procedures under the new system boundaries.",
      negativeConsequence: futurePOV.butterfly?.nodes?.[1]?.riskOrCounter || "Subcontractor margins collapse under aggressive performance metrics, trapping junior staff in high-turnover algorithmic surveillance and mental burnout.",
      paperCitation: p0.title ? `OpenAlex Study: "${p0.title}"` : (futurePOV.butterfly?.nodes?.[1]?.citation || "OpenAlex Research"),
      evidence: futurePOV.butterfly?.nodes?.[1]?.riskOrCounter || "Workplace behavioral findings."
    },
    {
      id: "s2-2",
      stage: 2,
      parentId: "s1-1",
      childrenIds: ["s3-2"],
      harmSeverity: "Cascading Risk",
      vulnerabilityLens: "DOMESTIC PRECARITY & COST SHIFTING",
      name: cleanStakeholderName(
        futurePOV.butterfly?.nodes?.[2]?.label || futurePOV.house?.tiers?.find((t) => t.tier === "Belonging")?.label2Word,
        "Dependent Families & Vulnerable Consumers"
      ),
      category: "people",
      headline: futurePOV.butterfly?.nodes?.[2]?.label2Word || "FAMILY COMMONS",
      whoTheyAre: futurePOV.butterfly?.nodes?.[2]?.description || futurePOV.house?.tiers?.find((t) => t.tier === "Belonging")?.impact || "Households, caregivers, and end consumers whose daily life depends on this service.",
      whyTheyCare: futurePOV.house?.tiers?.find((t) => t.tier === "Belonging")?.criticalCommentary || futurePOV.iceberg?.hiddenCons?.[1] || "Affordability, domestic peace, and emotional stability are affected.",
      how: futurePOV.butterfly?.nodes?.[2]?.assumption || "Experiences second-order price, accessibility, or schedule shifts.",
      negativeConsequence: futurePOV.iceberg?.hiddenCons?.[1] || "Households absorb pass-through price volatility, unexpected outages, and uncompensated caregiving strain when basic services become volatile.",
      paperCitation: p3.title ? `OpenAlex Study: "${p3.title}"` : (futurePOV.butterfly?.nodes?.[2]?.citation || "OpenAlex Research"),
      evidence: futurePOV.house?.tiers?.find((t) => t.tier === "Belonging")?.criticalExample || "Social well-being studies."
    },
    {
      id: "s2-3",
      stage: 2,
      parentId: "s1-2",
      childrenIds: ["s3-3"],
      harmSeverity: "Cascading Risk",
      vulnerabilityLens: "SUBTERRANEAN AQUIFER CONTAMINATION",
      name: cleanStakeholderName(
        ecoPOV.butterfly?.nodes?.[2]?.label || ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.label2Word,
        "Regional Watersheds & Soil Microbiomes"
      ),
      category: "ecology",
      headline: ecoPOV.butterfly?.nodes?.[2]?.label2Word || "SOIL & WATER",
      whoTheyAre: ecoPOV.butterfly?.nodes?.[2]?.description || ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.impact || "Downstream river tributaries, agricultural soil microbes, and local groundwater tables.",
      whyTheyCare: ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.criticalCommentary || "Water purity and fertile soil microbiomes underpin regional life support.",
      how: ecoPOV.butterfly?.nodes?.[2]?.riskOrCounter || "Absorbs secondary runoff, chemical drainage, and altered hydrological flows.",
      negativeConsequence: ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.criticalCommentary || "Cumulative non-point chemical percolation degrades subterranean water quality and depresses nitrogen-fixing bacteria in agricultural soils.",
      paperCitation: p1.title ? `OpenAlex Study: "${p1.title}"` : (ecoPOV.butterfly?.nodes?.[2]?.citation || "OpenAlex Research"),
      evidence: ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.criticalExample || "Aquatic and terrestrial environmental data."
    },
    {
      id: "s2-4",
      stage: 2,
      parentId: "s1-2",
      childrenIds: ["s3-4"],
      harmSeverity: "Cascading Risk",
      vulnerabilityLens: "POLLINATOR & CORRIDOR SEVERANCE",
      name: cleanStakeholderName(
        ecoPOV.butterfly?.nodes?.[3]?.label || ecoPOV.iceberg?.quadrants?.serendipitousSpillovers?.label2Word,
        "Non-Human Wildlife & Migratory Corridors"
      ),
      category: "ecology",
      headline: ecoPOV.butterfly?.nodes?.[3]?.label2Word || "WILDLIFE HABITAT",
      whoTheyAre: ecoPOV.butterfly?.nodes?.[3]?.description || ecoPOV.iceberg?.quadrants?.serendipitousSpillovers?.text || "Native birds, pollinating insects, and nocturnal fauna living in adjacent buffer zones.",
      whyTheyCare: ecoPOV.house?.tiers?.find((t) => t.tier === "Safety")?.criticalCommentary || ecoPOV.iceberg?.hiddenCons?.[1] || "Habitat fragmentation disrupts breeding seasons and seasonal migration routes.",
      how: ecoPOV.butterfly?.nodes?.[3]?.riskOrCounter || "Faces spatial noise, artificial lighting, or chemical changes in habitat margins.",
      negativeConsequence: ecoPOV.butterfly?.nodes?.[3]?.riskOrCounter || "Edge effects, noise pollution, and disrupted nocturnal photoperiods cut migration corridors and accelerate wild pollinator colony collapse.",
      paperCitation: p4.title ? `OpenAlex Study: "${p4.title}"` : (ecoPOV.butterfly?.nodes?.[3]?.citation || "OpenAlex Research"),
      evidence: ecoPOV.iceberg?.quadrants?.perverseRisks?.text || "Ecosystem biodiversity field research."
    },
    {
      id: "s2-5",
      stage: 2,
      parentId: "s1-3",
      childrenIds: ["s3-5"],
      harmSeverity: "Cascading Risk",
      vulnerabilityLens: "STATUTORY REGULATORY ARBITRAGE",
      name: cleanStakeholderName(
        ancPOV.butterfly?.nodes?.[2]?.label || ancPOV.house?.tiers?.find((t) => t.tier === "Safety")?.label2Word,
        "Municipal Oversight & Statutory Auditors"
      ),
      category: "institution",
      headline: ancPOV.butterfly?.nodes?.[2]?.label2Word || "PUBLIC COMPLIANCE",
      whoTheyAre: ancPOV.butterfly?.nodes?.[2]?.description || ancPOV.house?.tiers?.find((t) => t.tier === "Safety")?.impact || "City inspectors, legal ombudsmen, and regional safety regulators.",
      whyTheyCare: ancPOV.house?.tiers?.find((t) => t.tier === "Safety")?.criticalCommentary || "Statutory mandates enforce consumer protection and public resource integrity.",
      how: ancPOV.butterfly?.nodes?.[2]?.riskOrCounter || "Conducts statutory compliance audits and issues operational licenses.",
      negativeConsequence: ancPOV.house?.tiers?.find((t) => t.tier === "Safety")?.criticalCommentary || "Local municipal agencies lack technical forensics to enforce compliance, letting commercial operators exploit jurisdictional loopholes.",
      paperCitation: p2.title ? `OpenAlex Study: "${p2.title}"` : (ancPOV.butterfly?.nodes?.[2]?.citation || "OpenAlex Research"),
      evidence: ancPOV.house?.tiers?.find((t) => t.tier === "Safety")?.criticalExample || "Administrative jurisprudence findings."
    },
    {
      id: "s2-6",
      stage: 2,
      parentId: "s1-3",
      childrenIds: ["s3-6"],
      harmSeverity: "Cascading Risk",
      vulnerabilityLens: "CAPITAL DRAIN & LOCAL DISINVESTMENT",
      name: cleanStakeholderName(
        ancPOV.butterfly?.nodes?.[3]?.label || ancPOV.house?.tiers?.find((t) => t.tier === "Esteem")?.label2Word,
        "Independent Artisans & Local Merchant Networks"
      ),
      category: "institution",
      headline: ancPOV.butterfly?.nodes?.[3]?.label2Word || "LOCAL COMMERCE",
      whoTheyAre: ancPOV.butterfly?.nodes?.[3]?.description || ancPOV.house?.tiers?.find((t) => t.tier === "Esteem")?.impact || "Neighborhood small enterprises, cooperative shops, and traditional craftspeople.",
      whyTheyCare: ancPOV.house?.tiers?.find((t) => t.tier === "Esteem")?.criticalCommentary || "Local commerce keeps capital circulating within community boundaries.",
      how: ancPOV.butterfly?.nodes?.[3]?.riskOrCounter || "Competes with centralized platform efficiencies and shifts in local spending.",
      negativeConsequence: ancPOV.butterfly?.nodes?.[3]?.riskOrCounter || "Centralized platform consolidation siphons purchasing power out of regional markets, forcing independent local merchants into insolvency.",
      paperCitation: p5.title ? `OpenAlex Study: "${p5.title}"` : (ancPOV.butterfly?.nodes?.[3]?.citation || "OpenAlex Research"),
      evidence: ancPOV.house?.tiers?.find((t) => t.tier === "Esteem")?.criticalExample || "Regional economic circulation analyses."
    },

    // STAGE 3: Deep-Time Debt (Tertiary Ripples - 6 nodes)
    {
      id: "s3-1",
      stage: 3,
      parentId: "s2-1",
      childrenIds: [],
      harmSeverity: "Deep-Time Debt",
      vulnerabilityLens: "MULTI-GENERATIONAL COGNITIVE ATROPHY",
      name: cleanStakeholderName(
        futurePOV.butterfly?.nodes?.[4]?.label || "Generations Born in 2100+ & Cognitive Agency",
        "Future Descendants (2100+)"
      ),
      category: "people",
      headline: futurePOV.butterfly?.nodes?.[4]?.label2Word || "FUTURE SOVEREIGNTY",
      whoTheyAre: futurePOV.butterfly?.nodes?.[4]?.description || futurePOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.impact || "Our great-grandchildren who inherit the normalized habits and cognitive tools we lock in today.",
      whyTheyCare: futurePOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "Path-dependencies created today limit the intellectual sovereignty of future generations.",
      how: futurePOV.butterfly?.nodes?.[4]?.riskOrCounter || "Inherits automated cognitive habits and locked-in technological infrastructure.",
      negativeConsequence: futurePOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "Descendants lose foundational artisan intuition and intellectual agency due to irrevocable lock-in to proprietary, black-box decision systems.",
      paperCitation: p0.title ? `OpenAlex Research: "${p0.title}"` : (futurePOV.butterfly?.nodes?.[4]?.citation || "OpenAlex Research"),
      evidence: futurePOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "Intergenerational ethical inquiries."
    },
    {
      id: "s3-2",
      stage: 3,
      parentId: "s2-2",
      childrenIds: [],
      harmSeverity: "Deep-Time Debt",
      vulnerabilityLens: "PUBLIC FISCAL LIABILITIES TRANSFER",
      name: cleanStakeholderName(
        futurePOV.house?.tiers?.find((t) => t.tier === "Safety")?.label2Word || "Intergenerational Civic Solvency & Public Safety Nets",
        "Public Safety Net Solvency"
      ),
      category: "institution",
      headline: futurePOV.house?.tiers?.find((t) => t.tier === "Safety")?.label2Word || "CIVIC SAFETY NET",
      whoTheyAre: "The publicly financed civic infrastructure and emergency safety reserves supporting future generations.",
      whyTheyCare: futurePOV.house?.tiers?.find((t) => t.tier === "Safety")?.criticalCommentary || "Deferred maintenance costs and externalized risks eventually fall on taxpayers.",
      how: "Bears the long-term fiscal liabilities of private technological externalities.",
      negativeConsequence: futurePOV.house?.tiers?.find((t) => t.tier === "Safety")?.criticalCommentary || "Externalized corporate risks transform into massive public liabilities, depleting municipal safety nets and bankrupting future civic budgets.",
      paperCitation: p3.title ? `OpenAlex Study: "${p3.title}"` : "OpenAlex Literature Analysis",
      evidence: futurePOV.house?.tiers?.find((t) => t.tier === "Safety")?.criticalExample || "Public fiscal sustainability research."
    },
    {
      id: "s3-3",
      stage: 3,
      parentId: "s2-3",
      childrenIds: [],
      harmSeverity: "Deep-Time Debt",
      vulnerabilityLens: "IRREVERSIBLE AQUIFER & BIOME DEPLETION",
      name: cleanStakeholderName(
        ecoPOV.butterfly?.nodes?.[4]?.label || "Deep-Time Planetary Boundaries & Fossil Aquifers",
        "Planetary Boundaries Commons"
      ),
      category: "ecology",
      headline: ecoPOV.butterfly?.nodes?.[4]?.label2Word || "PLANETARY BOUNDS",
      whoTheyAre: ecoPOV.butterfly?.nodes?.[4]?.description || ecoPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.impact || "Ancient subterranean water tables and planetary geochemical cycles that take millennia to recover.",
      whyTheyCare: ecoPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "Planetary life-support baselines cannot be substituted by human capital.",
      how: ecoPOV.butterfly?.nodes?.[4]?.riskOrCounter || "Accumulates trace pollutants and alters deep subterranean replenishment cycles.",
      negativeConsequence: ecoPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "Fossil aquifers that take millennia to replenish suffer irreversible saline intrusion and geochemical degradation, permanently lowering regional biocapacity.",
      paperCitation: p1.title ? `OpenAlex Research: "${p1.title}"` : (ecoPOV.butterfly?.nodes?.[4]?.citation || "OpenAlex Research"),
      evidence: ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.criticalCommentary || "Earth systems science data."
    },
    {
      id: "s3-4",
      stage: 3,
      parentId: "s2-4",
      childrenIds: [],
      harmSeverity: "Deep-Time Debt",
      vulnerabilityLens: "EVOLUTIONARY GENE POOL EXTINCTION",
      name: cleanStakeholderName(
        ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.label2Word || "Evolutionary Gene Pools & Biospheric Heritage",
        "Biospheric Gene Pools"
      ),
      category: "ecology",
      headline: ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.label2Word || "GENETIC HERITAGE",
      whoTheyAre: "The unbroken evolutionary library of Earth's biological species, pollinators, and wild flora.",
      whyTheyCare: "Species extinction and genetic bottlenecks permanently diminish planetary resilience.",
      how: "Compounding habitat fragmentation reduces viable breeding territories across decades.",
      negativeConsequence: "Permanent loss of unsequenced endemic flora and pollinator strains terminates unique evolutionary lineages with zero possibility of restoration.",
      paperCitation: p4.title ? `OpenAlex Study: "${p4.title}"` : "OpenAlex Literature Analysis",
      evidence: ecoPOV.house?.tiers?.find((t) => t.tier === "Survival")?.criticalCommentary || "Evolutionary biology research."
    },
    {
      id: "s3-5",
      stage: 3,
      parentId: "s2-5",
      childrenIds: [],
      harmSeverity: "Deep-Time Debt",
      vulnerabilityLens: "CONSTITUTIONAL PRECEDENT EROSION",
      name: cleanStakeholderName(
        ancPOV.butterfly?.nodes?.[4]?.label || "Democratic Jurisprudence & Multi-Century Rule of Law",
        "Democratic Rule of Law"
      ),
      category: "institution",
      headline: ancPOV.butterfly?.nodes?.[4]?.label2Word || "RULE OF LAW",
      whoTheyAre: ancPOV.butterfly?.nodes?.[4]?.description || ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.impact || "The constitutional conventions, procedural justice traditions, and democratic checks built over centuries.",
      whyTheyCare: ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "Technocratic shortcuts erode the hard-won democratic checks protecting vulnerable citizens.",
      how: ancPOV.butterfly?.nodes?.[4]?.riskOrCounter || "Establishes legal precedents that weaken regulatory oversight of emerging tech.",
      negativeConsequence: ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalExample || "Emergency technocratic exemptions become entrenched common law precedents, permanently eroding procedural justice and citizen redress.",
      paperCitation: p2.title ? `OpenAlex Research: "${p2.title}"` : (ancPOV.butterfly?.nodes?.[4]?.citation || "OpenAlex Research"),
      evidence: ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalExample || "Constitutional jurisprudence research."
    },
    {
      id: "s3-6",
      stage: 3,
      parentId: "s2-6",
      childrenIds: [],
      harmSeverity: "Deep-Time Debt",
      vulnerabilityLens: "EXTINCTION OF TACIT HUMAN HERITAGE",
      name: cleanStakeholderName(
        ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.label2Word || "Cultural Memory, Oral Traditions & Ancestral Commons",
        "Ancestral Cultural Memory"
      ),
      category: "institution",
      headline: ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.label2Word || "CULTURAL COMMONS",
      whoTheyAre: "The collective oral wisdom, artisan craft lineages, and multi-generational community knowledge.",
      whyTheyCare: ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "When tacit artisan knowledge is displaced by proprietary algorithms, cultural diversity is lost forever.",
      how: "Shifts cultural memory from decentralized human communities to proprietary digital archives.",
      negativeConsequence: ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "Generational craft lineages and vernacular wisdom are supplanted by monocultural algorithmic templates, extinguishing irreplaceable cultural diversity.",
      paperCitation: p5.title ? `OpenAlex Study: "${p5.title}"` : "OpenAlex Literature Analysis",
      evidence: ancPOV.house?.tiers?.find((t) => t.tier === "Flourishing")?.criticalCommentary || "Anthropological and oral history research."
    }
  ];
}

function buildDomainContextualStakeholderTreeClient(idea: string, results: AnalyzeResult): StakeholderStory[] {
  if ((results.data?.povs && results.data.povs.length > 0) || (Array.isArray(results.papers) && results.papers.length > 0)) {
    return buildStakeholdersFromOpenAlexResults(idea, results);
  }

  const cleanIdea = (idea || "").trim();
  const text = cleanIdea.toLowerCase();
  const povs = results.data?.povs || [];
  const futurePOV = povs.find((p) => p.id === "future");
  const ecoPOV = povs.find((p) => p.id === "ecological");

  const pSuccess = futurePOV?.iceberg?.quadrants?.plannedSuccess?.text || "intended technical goals";
  const pTradeoff = futurePOV?.iceberg?.quadrants?.knownTradeoffs?.text || "operational friction";
  const pRisk = ecoPOV?.iceberg?.quadrants?.perverseRisks?.text || "unintended systemic exposure";

  // 1. Healthcare / Clinical / Medical / Pharma
  if (/health|medic|clinic|patient|nurse|doctor|hospital|pharma|therap|drug|triage|caregiv/i.test(text)) {
    return [
      {
        id: "s1-1", stage: 1, parentId: "core", childrenIds: ["s2-1", "s2-2"],
        name: "Hospital Clinicians & Bedside Nurses", category: "people", headline: "CLINICAL AGENCY",
        whoTheyAre: "Frontline registered nurses, attending physicians, and clinical care teams delivering direct patient care.",
        whyTheyCare: "Their diagnostic autonomy, shift workloads, cognitive fatigue, and legal liabilities are directly dictated by this intervention.",
        how: `Must adapt bedside protocols and triage decisions to align with "${cleanIdea.slice(0, 45)}".`
      },
      {
        id: "s1-2", stage: 1, parentId: "core", childrenIds: ["s2-3", "s2-4"],
        name: "Acute Care Patients & Family Caregivers", category: "people", headline: "PATIENT VULNERABILITY",
        whoTheyAre: "Admitted individuals, chronic illness sufferers, and family members waiting anxiously at the bedside.",
        whyTheyCare: "Their clinical recovery, informed consent, medical bills, and emotional dignity are immediately on the line.",
        how: `Directly receives treatment recommendations or care interventions derived from "${cleanIdea.slice(0, 45)}".`
      },
      {
        id: "s1-3", stage: 1, parentId: "core", childrenIds: ["s2-5", "s2-6"],
        name: "Hospital Pharmacy & Biomedical Infrastructure", category: "institution", headline: "RESOURCE COMMONS",
        whoTheyAre: "Hospital formulary managers, clinical diagnostic laboratories, and medical supply chain distributors.",
        whyTheyCare: "Responsible for equipment sterilization, drug inventory budgets, and regulatory accreditation compliance.",
        how: "Absorbs inventory reallocation, equipment sterilization costs, and technical calibration demands."
      },
      {
        id: "s2-1", stage: 2, parentId: "s1-1", childrenIds: ["s3-1"],
        name: "Junior Medical Residents & Clinical Trainees", category: "people", headline: "PRACTITIONER PIPELINE",
        whoTheyAre: "Post-graduate resident doctors and nursing students learning clinical instincts under high stress.",
        whyTheyCare: "They risk cognitive atrophy and automated habituation if foundational diagnostic thinking is substituted.",
        how: "Learns clinical procedures within the operational boundaries dictated by this intervention."
      },
      {
        id: "s2-2", stage: 2, parentId: "s1-1", childrenIds: ["s3-2"],
        name: "Hospital Billing & Compliance Administrators", category: "institution", headline: "FISCAL OVERSIGHT",
        whoTheyAre: "Health insurance billing coders, hospital risk officers, and reimbursement managers.",
        whyTheyCare: "Focused on institutional solvency, malpractice liability audits, and private insurance reimbursement codes.",
        how: "Translates new procedural steps into standardized ICD diagnostic billing codes and legal liability policies."
      },
      {
        id: "s2-3", stage: 2, parentId: "s1-2", childrenIds: ["s3-3"],
        name: "Rural & Uninsured Patient Populations", category: "people", headline: "EQUITY DISPARITY",
        whoTheyAre: "Patients in underfunded rural clinics and uninsured families lacking continuous primary care access.",
        whyTheyCare: "Advanced clinical procedures frequently concentrate in affluent academic hospitals, widening mortality gaps.",
        how: "Experiences delayed access or higher secondary out-of-pocket costs as regional healthcare networks adopt costly systems."
      },
      {
        id: "s2-4", stage: 2, parentId: "s1-2", childrenIds: ["s3-4"],
        name: "Community Mutual-Aid & Hospice Networks", category: "people", headline: "RELATIONAL CARE",
        whoTheyAre: "Neighborhood palliative volunteers, informal support groups, and home-health aides.",
        whyTheyCare: "They step in when discharged patients require long-term convalescence outside hospital walls.",
        how: "Absorbs the emotional and physical burden of post-intervention convalescence without institutional funding."
      },
      {
        id: "s2-5", stage: 2, parentId: "s1-3", childrenIds: ["s3-5"],
        name: "Municipal Public Health & Disease Surveillance", category: "institution", headline: "POPULATION HEALTH",
        whoTheyAre: "County public health epidemiologists and regional disease control agencies.",
        whyTheyCare: "Responsible for monitoring community contagion rates, antimicrobial resistance, and epidemiological baselines.",
        how: "Monitors systemic side-effects and public health statistics emerging from widespread hospital adoption."
      },
      {
        id: "s2-6", stage: 2, parentId: "s1-3", childrenIds: ["s3-6"],
        name: "Pharmaceutical Supply Chains & Biological Patents", category: "institution", headline: "MARKET MONOPOLY",
        whoTheyAre: "Biomedical patent holders, contract pharmaceutical manufacturers, and global distribution logistics.",
        whyTheyCare: "Commercial profitability and shareholder returns depend on proprietary intellectual property protection.",
        how: "Controls the licensing fees, reagent production schedules, and market pricing for required technologies."
      },
      {
        id: "s3-1", stage: 3, parentId: "s2-1", childrenIds: [],
        name: "Future Healthcare Work Ethic & Physician Burnout", category: "people", headline: "HEALING CULTURE",
        whoTheyAre: "The collective morale, empathy, and professional integrity of our nation's medical workforce in 2050.",
        whyTheyCare: "Burned-out, depersonalized clinicians produce worse patient outcomes and leave clinical practice early.",
        how: "Inherits the cultural normalization of algorithmic medicine over relational bedside empathy."
      },
      {
        id: "s3-2", stage: 3, parentId: "s2-2", childrenIds: [],
        name: "Public Medicaid & Medicare Solvency", category: "institution", headline: "CIVIC SAFETY NET",
        whoTheyAre: "The publicly financed healthcare funds supporting vulnerable elderly, disabled, and low-income citizens.",
        whyTheyCare: "Escalating procedural costs threaten the fiscal sustainability of government healthcare guarantees.",
        how: "Absorbs long-term public expenditure inflation driven by proprietary clinical interventions."
      },
      {
        id: "s3-3", stage: 3, parentId: "s2-3", childrenIds: [],
        name: "Multi-Generational Health & Longevity Disparities", category: "people", headline: "VITAL JUSTICE",
        whoTheyAre: "Generations of families in historically marginalized postal codes with lower life expectancies.",
        whyTheyCare: "Technological innovations that bypass underserved communities entrench generational biological inequality.",
        how: "Locks in structural healthcare delivery tiers where quality care depends on socioeconomic status."
      },
      {
        id: "s3-4", stage: 3, parentId: "s2-4", childrenIds: [],
        name: "Family Caregiver Financial & Emotional Reserves", category: "people", headline: "DOMESTIC COMMONS",
        whoTheyAre: "Millions of working daughters, sons, and partners quietly sacrificing careers to care for ailing relatives.",
        whyTheyCare: "Uncompensated family caregiving is the largest invisible subsidy keeping the healthcare economy afloat.",
        how: "Bears prolonged domestic stress when clinical interventions extend chronic maintenance without restorative cure."
      },
      {
        id: "s3-5", stage: 3, parentId: "s2-5", childrenIds: [],
        name: "Biospheric Pharmaceutical Runoff & Soil Toxicity", category: "ecology", headline: "ECOLOGICAL COMMONS",
        whoTheyAre: "River estuaries, aquatic amphibians, and groundwater microbes exposed to excreted active metabolites.",
        whyTheyCare: "Bioactive medical compounds passing through wastewater facilities alter endocrine systems in aquatic wildlife.",
        how: "Accumulates trace synthetic compounds in regional watersheds and aquatic food chains."
      },
      {
        id: "s3-6", stage: 3, parentId: "s2-6", childrenIds: [],
        name: "Global Open-Source Medical Knowledge Commons", category: "institution", headline: "SCIENTIFIC HERITAGE",
        whoTheyAre: "The global scientific heritage of open medical discoveries meant to serve all humanity freely.",
        whyTheyCare: "Aggressive proprietary enclosure of essential clinical techniques slows worldwide biomedical innovation.",
        how: "Sets legal precedents for patenting essential clinical workflows and diagnostic methodologies."
      }
    ];
  }

  // 2. AI / Software / Tech / Hiring / Algorithms / Surveillance
  if (/ai|model|algorithm|software|tech|robot|drone|surveillance|hire|hiring|screen|resume|code|recruit|prompt|llm|agent/i.test(text)) {
    return [
      {
        id: "s1-1", stage: 1, parentId: "core", childrenIds: ["s2-1", "s2-2"],
        name: "Screened Job Applicants & Evaluated Candidates", category: "people", headline: "EVALUATED SUBJECTS",
        whoTheyAre: "The individuals whose credentials, professional records, or performance are analyzed and filtered.",
        whyTheyCare: "Their career advancement, livelihood, and psychological dignity depend directly on algorithmic fairness.",
        how: `Directly scored, ranked, or filtered by the automated parameters of "${cleanIdea.slice(0, 45)}".`
      },
      {
        id: "s1-2", stage: 1, parentId: "core", childrenIds: ["s2-3", "s2-4"],
        name: "Talent Acquisition Recruiters & Hiring Managers", category: "people", headline: "PRACTITIONER AUTONOMY",
        whoTheyAre: "Corporate hiring teams and department leaders tasked with building resilient organizations.",
        whyTheyCare: "They risk surrendering human professional discretion and qualitative empathy to opaque automated scorecards.",
        how: "Relies on automated dashboards to make critical personnel and career-altering choices at volume."
      },
      {
        id: "s1-3", stage: 1, parentId: "core", childrenIds: ["s2-5", "s2-6"],
        name: "Employment Equity Regulators & Auditing Boards", category: "institution", headline: "CIVIC ACCOUNTABILITY",
        whoTheyAre: "Labor equity commissions, corporate legal risk officers, and algorithmic accountability auditors.",
        whyTheyCare: "Responsible for enforcing anti-discrimination statutes, employment rights, and transparency requirements.",
        how: "Must evaluate whether automated filtering creates disparate impact or statutory bias violations."
      },
      {
        id: "s2-1", stage: 2, parentId: "s1-1", childrenIds: ["s3-1"],
        name: "Non-Traditional & Self-Taught Candidates", category: "people", headline: "MARGINALIZED TALENT",
        whoTheyAre: "Career-switchers, self-taught developers, and candidates with non-linear or unconventional resumes.",
        whyTheyCare: "Statistical classifiers trained on historical precedent systematically penalize atypical career trajectories.",
        how: "Routinely rejected by automated keyword screens before any human reviewer reads their portfolio."
      },
      {
        id: "s2-2", stage: 2, parentId: "s1-1", childrenIds: ["s3-2"],
        name: "Higher Education & Vocational Training Centers", category: "institution", headline: "CURRICULUM COMMONS",
        whoTheyAre: "Public universities, coding bootcamps, and vocational community colleges training job seekers.",
        whyTheyCare: "Must constantly modify their curricula to game algorithmic screening keywords rather than teaching deep thinking.",
        how: "Reorients educational programs to train students on passing automated filtering benchmarks."
      },
      {
        id: "s2-3", stage: 2, parentId: "s1-2", childrenIds: ["s3-3"],
        name: "Entry-Level Apprentices & Junior Employees", category: "people", headline: "MENTORSHIP PIPELINE",
        whoTheyAre: "Early-career workers whose entry-level tasks are automated away, cutting off apprentice mentorship.",
        whyTheyCare: "Without junior roles to practice skills, they cannot develop the senior competence required to lead.",
        how: "Finds traditional entry-level rungs eliminated by automated software efficiencies."
      },
      {
        id: "s2-4", stage: 2, parentId: "s1-2", childrenIds: ["s3-4"],
        name: "Third-Party Proprietary Software Monopolies", category: "institution", headline: "PLATFORM POWER",
        whoTheyAre: "Venture-backed platform vendors licensing black-box algorithmic evaluation tools to enterprises.",
        whyTheyCare: "Their recurring software revenues increase as enterprises outsource human hiring accountability.",
        how: "Concentrates industry-wide hiring gatekeeping within opaque, proprietary algorithmic scorecards."
      },
      {
        id: "s2-5", stage: 2, parentId: "s1-3", childrenIds: ["s3-5"],
        name: "Global Data Annotation & Labeling Laborers", category: "people", headline: "INVISIBLE LABOR",
        whoTheyAre: "Low-wage digital microworkers in developing nations labeling training data under intense quotas.",
        whyTheyCare: "They absorb low pay, psychological trauma from content moderation, and algorithmic wage theft.",
        how: "Performs the uncredited manual human training and data curation that makes automation function."
      },
      {
        id: "s2-6", stage: 2, parentId: "s1-3", childrenIds: ["s3-6"],
        name: "Municipal Anti-Discrimination Enforcement Agencies", category: "institution", headline: "CIVIL RIGHTS BOARDS",
        whoTheyAre: "Equal employment opportunity commissions and public civil rights attorneys.",
        whyTheyCare: "Lacks the computational auditing tools and subpoena power to inspect proprietary neural weights.",
        how: "Struggles to investigate algorithmic discrimination complaints without access to proprietary training data."
      },
      {
        id: "s3-1", stage: 3, parentId: "s2-1", childrenIds: [],
        name: "Generational Social Mobility of Working Families", category: "people", headline: "SOCIAL MOBILITY",
        whoTheyAre: "First-generation college graduates and working-class families seeking upward economic mobility.",
        whyTheyCare: "When automated screening closes doors to professional careers, generational wealth traps are solidified.",
        how: "Locks out non-traditional strivers from high-wage sectors, cementing historic wealth divides."
      },
      {
        id: "s3-2", stage: 3, parentId: "s2-2", childrenIds: [],
        name: "Intellectual Diversity & Human Creativity in Industry", category: "institution", headline: "CREATIVE COMMONS",
        whoTheyAre: "The broad intellectual diversity, eccentric perspectives, and original thinking driving societal breakthroughs.",
        whyTheyCare: "Algorithmic homogenization filters out idiosyncratic minds, creating rigid corporate echo chambers.",
        how: "Homogenizes workforce composition by repeatedly selecting candidates fitting historic statistical averages."
      },
      {
        id: "s3-3", stage: 3, parentId: "s2-3", childrenIds: [],
        name: "Future Senior Human Leadership Competence", category: "people", headline: "HUMAN MASTERY",
        whoTheyAre: "The future cohort of organizational leaders who must make complex ethical and strategic judgments in 2050.",
        whyTheyCare: "Leaders who never practiced analog tradecraft lack the moral nuance to question flawed automated systems.",
        how: "Atrophies foundational human judgment by relying on automated heuristics throughout junior years."
      },
      {
        id: "s3-4", stage: 3, parentId: "s2-4", childrenIds: [],
        name: "Digital Blacklists & Lifetime Algorithmic Reputations", category: "people", headline: "REPUTATION LOCK-IN",
        whoTheyAre: "Citizens whose digital scorecards follow them invisibly across multiple corporate databases.",
        whyTheyCare: "Lacks the right to an explanation or an analog fresh start when black-box flags persist permanently.",
        how: "Propagates negative automated inferences across syndicated enterprise recruitment networks."
      },
      {
        id: "s3-5", stage: 3, parentId: "s2-5", childrenIds: [],
        name: "Planetary Compute Footprint & Server Water Cooling", category: "ecology", headline: "ENERGY COMMON",
        whoTheyAre: "The freshwater aquifers and regional power grids cooling hyperscale datacenter server racks.",
        whyTheyCare: "Continuous real-time model inference and neural training consumes billions of gallons of municipal water.",
        how: "Increases baseload electricity demand and evaporative water cooling in datacenter sacrifice zones."
      },
      {
        id: "s3-6", stage: 3, parentId: "s2-6", childrenIds: [],
        name: "Democratic Rule of Law & Algorithmic Due Process", category: "institution", headline: "CONSTITUTIONAL RIGHTS",
        whoTheyAre: "The core constitutional principle that humans have a right to understand life-altering decisions.",
        whyTheyCare: "Delegating administrative power to private black-boxes erodes the rule of law and public accountability.",
        how: "Establishes dangerous societal precedents for unappealable automated governance over human life."
      }
    ];
  }

  // 3. Dynamic Universal Fallback (extracts actual nouns & context from the proposal)
  const coreNoun = cleanIdea.slice(0, 32).replace(/["']/g, "");

  return [
    {
      id: "s1-1", stage: 1, parentId: "core", childrenIds: ["s2-1", "s2-2"],
      name: `Primary Practitioners & Adopters of "${coreNoun}"`, category: "people", headline: "DIRECT USERS",
      whoTheyAre: `The frontline users, operators, and community members directly engaged with "${cleanIdea.slice(0, 45)}".`,
      whyTheyCare: "Their immediate work procedures, daily routines, autonomy, and time allocation are directly restructured.",
      how: `Interfaces daily with this intervention: ${pSuccess.slice(0, 80)}...`
    },
    {
      id: "s1-2", stage: 1, parentId: "core", childrenIds: ["s2-3", "s2-4"],
      name: "Operational Labor & Frontline Maintenance Teams", category: "people", headline: "FRONTLINE LABOR",
      whoTheyAre: "The support workers, maintenance technicians, and field staff responsible for physical implementation.",
      whyTheyCare: "They absorb the mechanical friction, shift disruptions, and safety risks when workflows change.",
      how: `Must adapt working protocols and absorb operational pressures: ${pTradeoff.slice(0, 80)}...`
    },
    {
      id: "s1-3", stage: 1, parentId: "core", childrenIds: ["s2-5", "s2-6"],
      name: "Immediate Physical Environment & Regional Biota", category: "ecology", headline: "PHYSICAL CARRYING BASE",
      whoTheyAre: "The surrounding soils, local vegetation, regional air basin, and wildlife directly adjacent to implementation.",
      whyTheyCare: "Natural living systems cannot vote or litigate, yet they carry the physical throughput and waste burden.",
      how: `Absorbs spatial changes, material resource consumption, and ambient externalities: ${pRisk.slice(0, 80)}...`
    },
    {
      id: "s2-1", stage: 2, parentId: "s1-1", childrenIds: ["s3-1"],
      name: "Dependent Household Families & Caregivers", category: "people", headline: "HOUSEHOLD RIPPLE",
      whoTheyAre: "The spouses, children, and elderly dependents living with the primary practitioners.",
      whyTheyCare: "Domestic tranquility, shared family meals, and caregiver schedules depend on the primary earner's routine.",
      how: "Experiences shifting household presence, digital distraction, and domestic schedule reallocations."
    },
    {
      id: "s2-2", stage: 2, parentId: "s1-1", childrenIds: ["s3-2"],
      name: "Local Independent Service Providers & Artisans", category: "institution", headline: "LOCAL COMMONS",
      whoTheyAre: "Neighborhood small businesses, independent suppliers, and local tradespeople.",
      whyTheyCare: "Their survival depends on preserving walkable local commercial relationships and steady community foot traffic.",
      how: "Adapts to shifting community purchasing corridors and centralized workflow substitutions."
    },
    {
      id: "s2-3", stage: 2, parentId: "s1-2", childrenIds: ["s3-3"],
      name: "Secondary Supply Logistics & Transport Drivers", category: "people", headline: "SUPPLY ARTERIES",
      whoTheyAre: "Long-haul freight drivers, warehouse sorters, and subcontracted delivery couriers.",
      whyTheyCare: "They operate under rigid turnaround quotas, highway fatigue, and volatile fuel costs.",
      how: "Pressured to meet accelerated logistics deadlines required to maintain continuous operations."
    },
    {
      id: "s2-4", stage: 2, parentId: "s1-2", childrenIds: ["s3-4"],
      name: "Municipal Public Utility & Emergency Services", category: "institution", headline: "CIVIC BACKBONE",
      whoTheyAre: "Municipal firefighters, public water inspectors, and electrical grid technicians.",
      whyTheyCare: "Public safety agencies must ensure 24/7 reliability even when private initiatives trigger unbudgeted peak loads.",
      how: "Absorbs peak infrastructural loads and civic maintenance coordination without dedicated tax offsets."
    },
    {
      id: "s2-5", stage: 2, parentId: "s1-3", childrenIds: ["s3-5"],
      name: "Downstream Waterways & Migratory Corridors", category: "ecology", headline: "DOWNSTREAM BIOTA",
      whoTheyAre: "Aquatic river species, seasonal migratory birds, and coastal wetland buffer zones.",
      whyTheyCare: "Any upstream disturbance in runoff, thermal balance, or chemical loading concentrates in downstream breeding grounds.",
      how: "Receives secondary environmental runoff and microclimate variations from ongoing operations."
    },
    {
      id: "s2-6", stage: 2, parentId: "s1-3", childrenIds: ["s3-6"],
      name: "Agricultural Farmland & Soil Microbiome Resilience", category: "ecology", headline: "SOIL COMMONS",
      whoTheyAre: "Regional organic farms, subterranean earthworm biomass, and beneficial soil mycelium.",
      whyTheyCare: "Food security and agricultural harvests require uncontaminated groundwater tables and fertile soil microbiomes.",
      how: "Subject to localized environmental deposition and altered regional drainage patterns."
    },
    {
      id: "s3-1", stage: 3, parentId: "s2-1", childrenIds: [],
      name: "Next-Generation Children's Attention & Play", category: "people", headline: "COGNITIVE COMMONS",
      whoTheyAre: "Young children forming their fundamental attention spans, emotional security, and outdoor curiosity.",
      whyTheyCare: "Healthy neural development requires imaginative rest, interpersonal empathy, and unmonitored play.",
      how: "Inherits the ambient distraction and normalized screen pressures of parents immersed in the new routine."
    },
    {
      id: "s3-2", stage: 3, parentId: "s2-2", childrenIds: [],
      name: "Regional Economic Sovereignty & Wealth Circulation", category: "institution", headline: "ECONOMIC SOVEREIGNTY",
      whoTheyAre: "The long-term economic autonomy and civic resilience of the local community.",
      whyTheyCare: "Communities that lose independent merchants become vulnerable to absentee corporate platforms.",
      how: "Determines whether local economic surplus recirculates into community parks or is extracted to distant hubs."
    },
    {
      id: "s3-3", stage: 3, parentId: "s2-3", childrenIds: [],
      name: "Vulnerable Precarious & Gig Economy Laborers", category: "people", headline: "LABOR PRECARITY",
      whoTheyAre: "Informal day laborers, non-contract workers, and gig couriers with zero institutional safety nets.",
      whyTheyCare: "They absorb low pay, algorithmic surveillance, and physical wear to subsidize rapid delivery speeds.",
      how: "Absorbs the systemic risk and physical exhaustion of keeping modern technological supply lines flowing."
    },
    {
      id: "s3-4", stage: 3, parentId: "s2-4", childrenIds: [],
      name: "Public Municipal Infrastructure Solvency", category: "institution", headline: "PUBLIC COMMONS",
      whoTheyAre: "The shared civic infrastructure—clean water pipes, public roads, and community parks—built over generations.",
      whyTheyCare: "Public goods cannot survive when private initiatives externalize maintenance costs onto taxpayers.",
      how: "Bears the long-term deferred maintenance bill of accelerated usage and wear."
    },
    {
      id: "s3-5", stage: 3, parentId: "s2-5", childrenIds: [],
      name: "Deep Multi-Century Groundwater Aquifers", category: "ecology", headline: "DEEP-TIME WATER",
      whoTheyAre: "Ancient fossil aquifers deep underground that take millennia to replenish naturally.",
      whyTheyCare: "Subterranean aquifers are the ultimate biological insurance policy during multi-year planetary droughts.",
      how: "Accumulates long-term geochemical leaching and altered subterranean recharge cycles."
    },
    {
      id: "s3-6", stage: 3, parentId: "s2-6", childrenIds: [],
      name: "Generations Born in 2075 & Deep-Time Descendants", category: "people", headline: "FUTURE COMMONS",
      whoTheyAre: "Our great-grandchildren and the unborn humans who will inherit the infrastructure we lock into place today.",
      whyTheyCare: "They have no voice today, yet they are permanently bound by the environmental and technological path-dependencies we carve.",
      how: `Inherits the systemic legacy, legal precedents, and material depletion resulting from choosing "${coreNoun}" today.`
    }
  ];
}

export default function StakeholderWebView({
  idea,
  results,
  onProceedToJourney,
  onBackToConfessional,
}: StakeholderWebViewProps) {
  const { isLightMode } = useAppTheme();
  const [selectedStage, setSelectedStage] = useState<StageFilter>("all");
  const [activeStory, setActiveStory] = useState<StakeholderStory | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Dynamic stakeholders state
  const [customStakeholders, setCustomStakeholders] = useState<StakeholderStory[] | null>(() => {
    if (results.data?.stakeholderWeb?.stakeholders && results.data.stakeholderWeb.stakeholders.length >= 12) {
      return results.data.stakeholderWeb.stakeholders;
    }
    return null;
  });

  // Dynamically analyze proposal stakeholders on the server for 100% contextual relevance
  useEffect(() => {
    if (results.data?.stakeholderWeb?.stakeholders && results.data.stakeholderWeb.stakeholders.length >= 12) {
      setCustomStakeholders(results.data.stakeholderWeb.stakeholders);
      return;
    }

    let isMounted = true;
    const savedApiKey = localStorage.getItem("myopia_api_key") || undefined;
    fetch("/api/analyze/stakeholder-tree", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idea, data: results.data, papers: results.papers, apiKey: savedApiKey }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((payload) => {
        if (isMounted && payload?.stakeholders && Array.isArray(payload.stakeholders) && payload.stakeholders.length >= 12) {
          setCustomStakeholders(payload.stakeholders);
        }
      })
      .catch((err) => {
        console.warn("Could not fetch dynamic stakeholder tree, using contextual domain generator", err);
      });

    return () => {
      isMounted = false;
    };
  }, [idea, results]);

  // Pan / Drag State for moving the screen around
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
  const hasMovedSignificantlyRef = useRef(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1400, height: 900 });

  // Update container dimensions
  useEffect(() => {
    function updateDimensions() {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setDimensions({
          width: Math.max(rect.width, 600),
          height: Math.max(rect.height, 600),
        });
      }
    }
    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  // Pan interaction handlers (Mouse and Touch)
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    // Only initiate pan if not clicking directly on interactive buttons
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest(".story-card-modal")) {
      return;
    }
    setIsPanning(true);
    hasMovedSignificantlyRef.current = false;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }, [pan]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isPanning) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      hasMovedSignificantlyRef.current = true;
    }
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  }, [isPanning]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    const target = e.target as HTMLElement;
    if (target.closest("button") || target.closest(".story-card-modal")) {
      return;
    }
    setIsPanning(true);
    hasMovedSignificantlyRef.current = false;
    dragStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  }, [pan]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPanning || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - dragStartRef.current.x;
    const dy = touch.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      hasMovedSignificantlyRef.current = true;
    }
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  }, [isPanning]);

  const handleTouchEnd = useCallback(() => {
    setIsPanning(false);
  }, []);

  // Construct the multi-stage tree from dynamic custom analysis or domain contextual engine
  const treeNodes = useMemo(() => {
    if (customStakeholders && customStakeholders.length >= 12) {
      return customStakeholders;
    }
    return buildDomainContextualStakeholderTreeClient(idea, results);
  }, [customStakeholders, results, idea]);

  const centerX = dimensions.width / 2;
  const centerY = dimensions.height / 2;

  // Calculate coordinates for 3 concentric radial branching rings with generous spacing
  const computedNodes: BranchNode[] = useMemo(() => {
    const cx = centerX;
    const cy = centerY;

    // Roomy radii so all nodes have plenty of space
    const r1 = 260;
    const r2 = 500;
    const r3 = 740;

    const stage1Items = treeNodes.filter((n) => n.stage === 1);
    const nodeCoords: Record<string, { x: number; y: number; angle: number }> = {};

    stage1Items.forEach((item, idx) => {
      // Evenly distribute Stage 1 nodes radially around the core
      const angle = (idx / Math.max(stage1Items.length, 1)) * 2 * Math.PI - Math.PI / 2;
      const x = cx + Math.cos(angle) * r1;
      const y = cy + Math.sin(angle) * r1 * 0.85;
      nodeCoords[item.id] = { x, y, angle };
    });

    const stage2Items = treeNodes.filter((n) => n.stage === 2);
    stage2Items.forEach((item, itemIdx) => {
      const parent = nodeCoords[item.parentId || ""] || nodeCoords[stage1Items[itemIdx % stage1Items.length]?.id];
      if (parent) {
        const parentNode = treeNodes.find((n) => n.id === item.parentId);
        const sibIndex = parentNode?.childrenIds?.indexOf(item.id) ?? (itemIdx % 2);
        const spreadOffset = sibIndex === 0 ? -0.40 : 0.40;
        const angle = parent.angle + spreadOffset;
        const x = cx + Math.cos(angle) * r2;
        const y = cy + Math.sin(angle) * r2 * 0.85;
        nodeCoords[item.id] = { x, y, angle };
      }
    });

    const stage3Items = treeNodes.filter((n) => n.stage === 3);
    stage3Items.forEach((item, itemIdx) => {
      const parent = nodeCoords[item.parentId || ""] || nodeCoords[stage2Items[itemIdx % stage2Items.length]?.id];
      if (parent) {
        const parentNode = treeNodes.find((n) => n.id === item.parentId);
        const sibIndex = parentNode?.childrenIds?.indexOf(item.id) ?? (itemIdx % 2);
        const spreadOffset = parentNode?.childrenIds && parentNode.childrenIds.length > 1
          ? (sibIndex === 0 ? -0.18 : 0.18)
          : 0;
        const angle = parent.angle + spreadOffset;
        const x = cx + Math.cos(angle) * r3;
        const y = cy + Math.sin(angle) * r3 * 0.85;
        nodeCoords[item.id] = { x, y, angle };
      }
    });

    return treeNodes.map((item) => {
      const coords = nodeCoords[item.id] || { x: cx, y: cy, angle: 0 };
      const parentCoords = item.parentId && item.parentId !== "core" 
        ? nodeCoords[item.parentId] || { x: cx, y: cy }
        : { x: cx, y: cy };

      const px = parentCoords.x;
      const py = parentCoords.y;
      const x = coords.x;
      const y = coords.y;

      const midX = (px + x) / 2;
      const midY = (py + y) / 2;
      const dx = x - px;
      const dy = y - py;
      const curveStrength = item.stage === 1 ? 0.10 : item.stage === 2 ? 0.16 : 0.08;
      const ctrlX = midX - dy * curveStrength;
      const ctrlY = midY + dx * curveStrength;

      return {
        ...item,
        stage: item.stage || 1,
        parentId: item.parentId || "core",
        childrenIds: item.childrenIds || [],
        x,
        y,
        ctrlX,
        ctrlY,
        pathD: `M ${px} ${py} Q ${ctrlX} ${ctrlY} ${x} ${y}`,
      };
    });
  }, [treeNodes, centerX, centerY, dimensions]);

  // Determine active branch lineage for highlight tracing
  const activeLineageIds = useMemo(() => {
    const targetId = activeStory?.id || hoveredNodeId;
    if (!targetId) return new Set<string>();

    const lineage = new Set<string>();
    lineage.add(targetId);

    let curr = computedNodes.find((n) => n.id === targetId);
    while (curr && curr.parentId && curr.parentId !== "core") {
      lineage.add(curr.parentId);
      curr = computedNodes.find((n) => n.id === curr?.parentId);
    }

    const addDescendants = (nodeId: string) => {
      const node = computedNodes.find((n) => n.id === nodeId);
      if (node && node.childrenIds) {
        node.childrenIds.forEach((childId) => {
          lineage.add(childId);
          addDescendants(childId);
        });
      }
    };
    addDescendants(targetId);

    return lineage;
  }, [activeStory, hoveredNodeId, computedNodes]);

  return (
    <div 
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className={`w-full h-screen relative overflow-hidden select-none transition-colors duration-700 ${
        isPanning ? "cursor-grabbing" : "cursor-grab"
      } ${
        isLightMode 
          ? "bg-[#FAF7F2] text-stone-900" 
          : "bg-[#060709] text-white"
      }`}
    >
      {/* Subtle Pan Hint & Controls (Top Left & Top Right) */}
      <div className="absolute top-16 left-6 z-20 flex items-center gap-2 pointer-events-auto">
        <button
          onClick={onBackToConfessional}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono tracking-wider transition-all cursor-pointer shadow-sm border ${
            isLightMode 
              ? "bg-white/90 hover:bg-white text-stone-700 border-stone-200" 
              : "bg-white/10 hover:bg-white/15 text-zinc-300 border-white/15 backdrop-blur-md"
          }`}
          title="Back to edit proposal"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Edit</span>
        </button>

        {(pan.x !== 0 || pan.y !== 0) && (
          <button
            onClick={() => setPan({ x: 0, y: 0 })}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-mono tracking-wider transition-all cursor-pointer shadow-sm border ${
              isLightMode 
                ? "bg-white/90 hover:bg-white text-stone-600 border-stone-200" 
                : "bg-white/10 hover:bg-white/15 text-zinc-300 border-white/15 backdrop-blur-md"
            }`}
            title="Reset canvas pan"
          >
            <Compass className="w-3 h-3 text-amber-500" />
            <span>Center view</span>
          </button>
        )}
      </div>

      {/* Stage Depth Filter Pills (Top Right) */}
      <div className="absolute top-16 right-6 z-20 flex items-center gap-1 p-1 rounded-full backdrop-blur-xl border shadow-sm pointer-events-auto"
        style={{
          backgroundColor: isLightMode ? "rgba(255, 255, 255, 0.88)" : "rgba(18, 20, 26, 0.8)",
          borderColor: isLightMode ? "rgba(231, 229, 228, 0.85)" : "rgba(255, 255, 255, 0.12)",
        }}
      >
        <button
          onClick={() => setSelectedStage("all")}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
            selectedStage === "all"
              ? isLightMode ? "bg-stone-900 text-white font-bold" : "bg-white text-black font-bold"
              : isLightMode ? "text-stone-600 hover:text-stone-900" : "text-zinc-400 hover:text-white"
          }`}
        >
          All (15)
        </button>

        <button
          onClick={() => setSelectedStage(1)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
            selectedStage === 1
              ? isLightMode ? "bg-rose-600 text-white font-bold shadow-sm" : "bg-rose-500 text-white font-bold shadow-sm"
              : isLightMode ? "text-stone-600 hover:text-stone-900" : "text-zinc-400 hover:text-white"
          }`}
          title="Filter to Stage 1: Direct Harm Touchpoints"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 ring-2 ring-rose-400/30" />
          <span>Stage 1 • Direct Harm</span>
        </button>

        <button
          onClick={() => setSelectedStage(2)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
            selectedStage === 2
              ? isLightMode ? "bg-amber-600 text-white font-bold shadow-sm" : "bg-amber-500 text-black font-bold shadow-sm"
              : isLightMode ? "text-stone-600 hover:text-stone-900" : "text-zinc-400 hover:text-white"
          }`}
          title="Filter to Stage 2: Cascading Risk Ripples"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 ring-2 ring-amber-400/30" />
          <span>Stage 2 • Cascading Risk</span>
        </button>

        <button
          onClick={() => setSelectedStage(3)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${
            selectedStage === 3
              ? isLightMode ? "bg-purple-600 text-white font-bold shadow-sm" : "bg-purple-500 text-white font-bold shadow-sm"
              : isLightMode ? "text-stone-600 hover:text-stone-900" : "text-zinc-400 hover:text-white"
          }`}
          title="Filter to Stage 3: Deep-Time Systemic Debt"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 ring-2 ring-purple-400/30" />
          <span>Stage 3 • Deep-Time Debt</span>
        </button>
      </div>

      {/* Main Pannable Constellation Layer */}
      <div 
        className="w-full h-full absolute inset-0 transition-transform duration-75 ease-out will-change-transform"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0)`,
        }}
      >
        {/* SVG Living Organic Branching Filaments */}
        <svg 
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
          style={{ width: "100%", height: "100%" }}
        >
          <defs>
            <filter id="branch-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <linearGradient id="tree-grad-dark" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C084FC" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#818CF8" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.5" />
            </linearGradient>

            <linearGradient id="tree-grad-light" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818CF8" stopOpacity="0.4" />
              <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Connective Splines from Parent to Child */}
          {computedNodes.map((node, i) => {
            const isMatch = selectedStage === "all" || selectedStage === node.stage;
            const isHighlighted = activeLineageIds.has(node.id);

            const strokeColor = isHighlighted
              ? isLightMode ? "#D9534F" : "#A855F7"
              : isLightMode ? "url(#tree-grad-light)" : "url(#tree-grad-dark)";

            return (
              <g 
                key={`branch-${node.id}`} 
                opacity={isMatch ? (isHighlighted ? 1 : 0.45) : 0.08}
                className="transition-opacity duration-300"
              >
                <path
                  d={node.pathD}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={isHighlighted ? 2.5 : node.stage === 1 ? 2.0 : node.stage === 2 ? 1.5 : 1.2}
                  strokeLinecap="round"
                  className="transition-all duration-300"
                />

                {isMatch && (
                  <circle 
                    r={isHighlighted ? 4.8 : node.stage === 1 ? 3.8 : 3.2} 
                    fill={isHighlighted ? (isLightMode ? "#D9534F" : "#C084FC") : (isLightMode ? "#F59E0B" : "#818CF8")} 
                    filter="url(#branch-glow)"
                  >
                    <animateMotion
                      dur={`${2.6 + node.stage * 0.8 + (i % 3) * 0.3}s`}
                      repeatCount="indefinite"
                      path={node.pathD}
                      keyPoints="0;1"
                      keyTimes="0;1"
                    />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {/* Center Proposal Hub (Root Nucleus) */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          style={{
            position: "absolute",
            left: `${centerX}px`,
            top: `${centerY}px`,
            transform: "translate(-50%, -50%)",
          }}
          className="z-10 flex flex-col items-center justify-center pointer-events-auto"
        >
          <div className="relative flex items-center justify-center">
            {/* Ambient Pulsing Ring */}
            <motion.div 
              animate={{ scale: [1, 1.25, 1], opacity: [0.12, 0.04, 0.12] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className={`absolute w-44 h-44 md:w-56 md:h-56 rounded-full pointer-events-none ${
                isLightMode ? "bg-[#D9534F]" : "bg-purple-600"
              }`} 
            />

            {/* Core Card */}
            <div className={`relative px-5 py-4 rounded-3xl shadow-2xl backdrop-blur-2xl border text-center w-[250px] md:w-[290px] transition-all ${
              isLightMode
                ? "bg-white/95 border-stone-200 text-stone-900 shadow-stone-300/30"
                : "bg-black/90 border-white/20 text-white shadow-black/90"
            }`}>
              <div className="flex items-center justify-center gap-1.5 mb-1.5">
                <span className={`w-2 h-2 rounded-full animate-ping ${isLightMode ? "bg-[#D9534F]" : "bg-purple-400"}`} />
                <span className="text-[9px] font-mono tracking-widest uppercase font-bold opacity-70">
                  THE PROPOSAL
                </span>
              </div>
              <p className="text-xs md:text-sm font-display font-medium leading-snug break-words italic">
                "{idea}"
              </p>
            </div>
          </div>
        </motion.div>

        {/* Orbiting Multi-Stage Stakeholder Nodes (UNTRUNCATED FULL TEXT IN BUBBLE BOX) */}
        {computedNodes.map((node, index) => {
          const isMatch = selectedStage === "all" || selectedStage === node.stage;
          const isPartOfActiveLineage = activeLineageIds.has(node.id);
          const isHovered = hoveredNodeId === node.id;
          const isSelected = activeStory?.id === node.id;

          const CategoryIcon = node.category === "ecology" 
            ? Leaf 
            : node.category === "institution" 
              ? Building2 
              : Users;

          const stageBadge = node.stage === 1 
            ? "T-1" 
            : node.stage === 2 
              ? "T-2" 
              : "T-3";

          return (
            <motion.div
              key={node.id}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ 
                scale: isSelected ? 1.08 : isHovered ? 1.04 : 1, 
                opacity: isMatch ? (isPartOfActiveLineage ? 1 : 0.85) : 0.15,
                y: [0, index % 2 === 0 ? -6 : 6, 0]
              }}
              transition={{
                scale: { duration: 0.25 },
                opacity: { duration: 0.3 },
                y: { duration: 4.5 + (index % 3), repeat: Infinity, ease: "easeInOut" }
              }}
              style={{
                position: "absolute",
                left: `${node.x}px`,
                top: `${node.y}px`,
                transform: "translate(-50%, -50%)",
              }}
              className="z-10 cursor-pointer pointer-events-auto"
              onMouseEnter={() => setHoveredNodeId(node.id)}
              onMouseLeave={() => setHoveredNodeId(null)}
              onClick={(e) => {
                // If user dragged significantly, don't trigger click
                if (hasMovedSignificantlyRef.current) return;
                setActiveStory(node);
              }}
            >
              {/* Un-truncated, cleanly wrapped Node Box with Consequence Callout */}
              <div className={`group relative p-3 md:p-3.5 rounded-2xl backdrop-blur-xl border transition-all duration-300 shadow-md flex items-start gap-3 w-[240px] md:w-[270px] ${
                isSelected
                  ? isLightMode
                    ? "bg-white border-[#D9534F] text-stone-900 ring-2 ring-[#D9534F]/30 shadow-xl"
                    : "bg-zinc-950/95 border-rose-400 text-white ring-2 ring-rose-500/40 shadow-xl shadow-rose-950/80"
                  : isPartOfActiveLineage
                    ? isLightMode
                      ? "bg-white/95 border-stone-400 text-stone-900 shadow-md ring-1 ring-stone-300"
                      : "bg-black/90 border-rose-400/60 text-white shadow-rose-950/40"
                    : isLightMode
                      ? "bg-white/90 border-stone-200 hover:border-stone-400 text-stone-900 hover:shadow-md"
                      : "bg-black/80 border-white/15 hover:border-white/35 text-white"
              }`}>
                {/* Entity Category Glyph */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover:scale-110 ${
                  isLightMode
                    ? node.stage === 1 ? "bg-rose-100 text-rose-800" : node.stage === 2 ? "bg-amber-100 text-amber-800" : "bg-purple-100 text-purple-800"
                    : node.stage === 1 ? "bg-rose-950/80 text-rose-300 border border-rose-700/50" : node.stage === 2 ? "bg-amber-950/80 text-amber-300 border border-amber-700/50" : "bg-purple-950/80 text-purple-300 border border-purple-700/50"
                }`}>
                  <CategoryIcon className="w-4 h-4" />
                </div>

                {/* Identification with FULL UNTRUNCATED TEXT */}
                <div className="flex-1 min-w-0 text-left">
                  <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                    <span className={`text-[8px] font-mono tracking-wider uppercase font-bold px-1.5 py-0.5 rounded ${
                      node.stage === 1
                        ? isLightMode ? "bg-rose-100 text-rose-800" : "bg-rose-900/60 text-rose-300"
                        : node.stage === 2
                          ? isLightMode ? "bg-amber-100 text-amber-800" : "bg-amber-900/60 text-amber-300"
                          : isLightMode ? "bg-purple-100 text-purple-800" : "bg-purple-900/60 text-purple-300"
                    }`}>
                      {node.harmSeverity || stageBadge}
                    </span>
                    <span className="text-[9px] text-stone-400 dark:text-zinc-400 font-mono">
                      {node.headline}
                    </span>
                  </div>

                  {/* Complete untruncated name */}
                  <h3 className="text-xs md:text-sm font-display font-semibold tracking-tight leading-snug whitespace-normal break-words text-stone-900 dark:text-zinc-100">
                    {node.name}
                  </h3>

                  {/* Adverse Consequence Preview */}
                  <div className="mt-1.5 pt-1.5 border-t border-stone-200/60 dark:border-white/10">
                    <p className="text-[10px] text-rose-600 dark:text-rose-400 font-sans leading-tight line-clamp-2">
                      <span className="font-semibold text-rose-700 dark:text-rose-300 font-mono text-[9px] mr-1">⚠ RISK:</span>
                      {node.negativeConsequence || node.how}
                    </p>
                  </div>

                  {node.paperCitation && (
                    <div className="flex items-center gap-1 mt-1 opacity-75">
                      <BookOpen className="w-2.5 h-2.5 text-sky-500 shrink-0" />
                      <span className="text-[8px] font-mono tracking-wider text-sky-700 dark:text-sky-300 truncate max-w-[170px]">
                        OpenAlex Research
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Floating Story Card Modal (Opened on click) */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="story-card-modal fixed z-40 inset-x-4 md:inset-x-auto md:w-[480px] max-w-[95%] bottom-16 md:bottom-20 md:right-8 p-5 md:p-6 rounded-3xl shadow-2xl backdrop-blur-2xl border pointer-events-auto"
            style={{
              backgroundColor: isLightMode ? "rgba(255, 255, 255, 0.97)" : "rgba(12, 14, 18, 0.96)",
              borderColor: isLightMode ? "rgba(217, 83, 79, 0.4)" : "rgba(168, 85, 247, 0.4)",
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-stone-200 dark:border-white/10">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                  isLightMode
                    ? activeStory.category === "ecology" ? "bg-emerald-100 text-emerald-800" : activeStory.category === "institution" ? "bg-amber-100 text-amber-800" : "bg-sky-100 text-sky-800"
                    : activeStory.category === "ecology" ? "bg-emerald-950 text-emerald-300" : activeStory.category === "institution" ? "bg-amber-950 text-amber-300" : "bg-sky-950 text-sky-300"
                }`}>
                  {activeStory.category === "ecology" ? <Leaf className="w-4 h-4" /> : activeStory.category === "institution" ? <Building2 className="w-4 h-4" /> : <Users className="w-4 h-4" />}
                </div>

                <div>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-stone-500 dark:text-zinc-400 font-bold block">
                    {activeStory.stage === 1 ? "STAGE 1 • DIRECT TOUCHPOINT" : activeStory.stage === 2 ? "STAGE 2 • SECONDARY SPLIT" : "STAGE 3 • DEEP-TIME SYSTEMIC RIPPLE"}
                  </span>
                  <h2 className="text-base md:text-lg font-display font-bold leading-tight mt-0.5 whitespace-normal break-words">
                    {activeStory.name}
                  </h2>
                </div>
              </div>

              <button
                onClick={() => setActiveStory(null)}
                className="p-1.5 rounded-full hover:bg-stone-200 dark:hover:bg-white/10 text-stone-400 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="Close story"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Inquiries */}
            <div className="mt-3.5 space-y-3">
              {/* PRIMARY EMPHASIS: Adverse Impact & Consequence */}
              <div className={`p-3.5 rounded-2xl border ${
                isLightMode 
                  ? "bg-rose-50/90 border-rose-200 text-rose-950 shadow-sm" 
                  : "bg-rose-950/30 border-rose-700/50 text-rose-100 shadow-sm"
              }`}>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-rose-700 dark:text-rose-300 font-bold">
                      How It Can Negatively Impact Them
                    </span>
                  </div>
                  <span className={`text-[8px] font-mono uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                    activeStory.stage === 1 
                      ? "bg-rose-600 text-white" 
                      : activeStory.stage === 2 
                        ? "bg-amber-600 text-white" 
                        : "bg-purple-600 text-white"
                  }`}>
                    {activeStory.harmSeverity || (activeStory.stage === 1 ? "Direct Harm" : activeStory.stage === 2 ? "Cascading Risk" : "Deep-Time Debt")}
                  </span>
                </div>

                {activeStory.vulnerabilityLens && (
                  <div className="text-[9px] font-mono uppercase tracking-widest text-rose-600 dark:text-rose-400 font-semibold mb-1">
                    {activeStory.vulnerabilityLens}
                  </div>
                )}

                <p className="text-xs font-sans leading-relaxed text-rose-950 dark:text-rose-100 font-medium">
                  {activeStory.negativeConsequence || activeStory.how}
                </p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                isLightMode ? "bg-stone-50/80 border-stone-200/70" : "bg-white/5 border-white/5"
              }`}>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-zinc-400 block font-bold mb-1">
                  Who Are They?
                </span>
                <p className="text-xs text-stone-700 dark:text-zinc-300 leading-relaxed font-sans">
                  {activeStory.whoTheyAre}
                </p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                isLightMode ? "bg-amber-50/70 border-amber-200/80 text-amber-950" : "bg-amber-950/20 border-amber-700/30 text-amber-200"
              }`}>
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 block font-bold mb-1">
                  Why Would They Care? / What They Stand To Lose
                </span>
                <p className="text-xs leading-relaxed font-sans">
                  {activeStory.whyTheyCare}
                </p>
              </div>

              <div className={`p-3 rounded-2xl border ${
                isLightMode ? "bg-purple-50/70 border-purple-200/80 text-purple-950" : "bg-purple-950/20 border-purple-700/30 text-purple-200"
              }`}>
                <span className="text-[10px] font-mono uppercase tracking-wider text-purple-700 dark:text-purple-400 block font-bold mb-1">
                  Causal Propagation Vector (How It Ripples)
                </span>
                <p className="text-xs leading-relaxed font-sans">
                  {activeStory.how}
                </p>
              </div>

              {/* Grounded OpenAlex Academic Evidence */}
              {(activeStory.paperCitation || activeStory.evidence) && (
                <div className={`p-3 rounded-2xl border ${
                  isLightMode 
                    ? "bg-sky-50/80 border-sky-200/90 text-sky-950" 
                    : "bg-sky-950/30 border-sky-600/40 text-sky-200"
                }`}>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span className="text-[10px] font-mono uppercase tracking-wider text-sky-700 dark:text-sky-300 font-bold">
                      OpenAlex Academic Evidence
                    </span>
                  </div>
                  {activeStory.paperCitation && (
                    <p className="text-[11px] font-mono leading-snug font-medium mb-1 text-sky-900 dark:text-sky-100">
                      {activeStory.paperCitation}
                    </p>
                  )}
                  {activeStory.evidence && (
                    <p className="text-xs leading-relaxed font-sans opacity-90">
                      {activeStory.evidence}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="mt-3.5 pt-2.5 border-t border-stone-200 dark:border-white/10 flex items-center justify-between text-xs">
              <span className="text-stone-400 text-[11px] font-mono">
                Lineage connected to proposal
              </span>
              <button
                onClick={() => setActiveStory(null)}
                className="px-3 py-1 rounded-lg text-xs font-mono uppercase tracking-wider text-stone-600 dark:text-zinc-300 hover:bg-stone-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sleek Tiny Floating Proceed Button ("Further analysis →") */}
      <div className="fixed bottom-6 right-6 z-30 pointer-events-auto">
        <button
          onClick={onProceedToJourney}
          className={`group flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all cursor-pointer shadow-lg hover:shadow-xl hover:scale-105 border ${
            isLightMode
              ? "bg-[#D9534F] text-white border-rose-300 shadow-rose-200"
              : "bg-[#FF4D4D] text-white border-rose-500 shadow-red-950"
          }`}
          title="Proceed to 3-Lens Audit (Iceberg, Butterfly, House)"
        >
          <span>Further analysis</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}
