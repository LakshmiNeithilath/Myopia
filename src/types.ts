export interface PaperSource {
  id: string;
  title: string;
  authors: string;
  year: number | string;
  abstract: string;
  doi?: string;
}

export interface IcebergQuadrant {
  text: string;
  citation: string;
  label2Word: string; // 2-word summary label
  isAiGenerated?: boolean;
}

export interface IcebergData {
  benefits: string[];
  hiddenCons: string[];
  quadrants: {
    plannedSuccess: IcebergQuadrant;
    knownTradeoffs: IcebergQuadrant;
    serendipitousSpillovers: IcebergQuadrant;
    perverseRisks: IcebergQuadrant;
  };
}

export interface ButterflyNode {
  id: string;
  label: string;
  label2Word: string; // 2-word summary label
  summary3Word?: string; // exactly 3-word summary label requested by user
  tocStage?: "Intervention / Catalyst" | "Activity & Output" | "Early Outcome" | "Systemic Shift" | "Long-Term Impact" | string;
  assumption?: string; // Explicit causal assumption required for this link to hold
  riskOrCounter?: string; // Breakdown risk or unintended systemic friction
  citation: string;
  description: string;
  type: string; // 'origin' | 'intermediate' | 'endpoint'
  isAiGenerated?: boolean;
}

export interface ButterflyEdge {
  id: string;
  source: string;
  target: string;
}

export interface ButterflyData {
  nodes: ButterflyNode[];
  edges: ButterflyEdge[];
  narrative: string;
}

export interface HouseTier {
  tier: string; // "Flourishing" | "Esteem" | "Belonging" | "Safety" | "Survival"
  level: number;
  label2Word: string; // 2-word summary label
  impact: string;
  criticalExample?: string; // Concrete real-world precedent or case in point
  criticalCommentary?: string; // In-depth critical commentary analyzing power dynamics, externalities & equity
  systemicAssumptions?: string; // Core unstated assumptions about human need fulfillment
  counterPerspective?: string; // Skeptical lens or alternative model
  userReflection?: string; // User-authored critical reflection note
  lever?: string; // Strategic policy / institutional lever
  metric?: string; // Quantitative constraint or threshold metric
  barrier?: string; // Institutional or systemic friction
  citation: string;
  isAiGenerated?: boolean;
}

export interface HouseData {
  tiers: HouseTier[];
}

export interface FuturesHorizon {
  title: string;
  timeframe: string;
  likelihood?: string;
  triggerCondition?: string;
  keyUncertainty?: string;
  systemicShock?: string;
  narrative: string;
}

export interface FuturesConeData {
  probable: FuturesHorizon;
  plausible: FuturesHorizon;
  possible: FuturesHorizon;
  wildcard: FuturesHorizon;
}

export interface TheoryOfChangeNode {
  label: string;
  description: string;
  policyLever: string;
  citation: string;
}

export interface TheoryOfChangeData {
  policyLeveragePoint: string;
  inputs: TheoryOfChangeNode[];
  activities: TheoryOfChangeNode[];
  outputs: TheoryOfChangeNode[];
  outcomes?: TheoryOfChangeNode[];
  systemicImpact?: TheoryOfChangeNode[];
}

export interface POVData {
  id: string; // "accelerationist" | "stewardship" | "justice"
  name: string; // e.g. "Techno-Accelerationist"
  stance: string; // 1-liner stance
  iceberg: IcebergData;
  butterfly: ButterflyData;
  house: HouseData;
  theoryOfChange?: TheoryOfChangeData;
  futuresCone?: FuturesConeData;
}

export type StakeholderCategory = "people" | "ecology" | "institution";
export type ImpactDirection = "helps" | "worse_off";

export interface StakeholderStory {
  id: string;
  name: string;               // e.g. "Downstream Farming Families", "Coastal Wetland Habitats"
  stage?: 1 | 2 | 3;          // 1 = Direct Impact, 2 = Secondary Split, 3 = Tertiary Deep Ripple
  parentId?: string;          // Parent node ID in the ripple split tree
  childrenIds?: string[];     // Downstream split nodes
  category: StakeholderCategory;
  whoTheyAre?: string;        // Who they are and their place in the ecosystem
  whyTheyCare: string;        // Why would they care? / What is at stake for them?
  how: string;                // How might your decision affect them?
  headline?: string;          // 2-word summary tag
  negativeConsequence?: string; // Explicit focus on how the decision negatively impacts them
  vulnerabilityLens?: string;   // The specific vulnerability category / harm vector
  harmSeverity?: "Direct Harm" | "Cascading Risk" | "Deep-Time Debt"; // Consequence stage severity
  paperCitation?: string;     // Grounded OpenAlex academic source / study title
  evidence?: string;          // Synthesized academic finding from OpenAlex
  secondaryEffect?: string;   // Ripple consequence
  direction?: ImpactDirection; // Legacy optional field
}

export interface StakeholderConstellationData {
  decision: string;
  summary: string;
  stakeholders: StakeholderStory[];
}

export interface AnalyzeResult {
  count: number;
  papers?: PaperSource[];
  data?: {
    executiveSummary?: string; // Consolidated summary across moral imagination pillars
    stakeholderWeb?: StakeholderConstellationData;
    povs: POVData[];
  };
}

export enum AppStep {
  LANDING = "landing",
  CONFESSIONAL = "confessional",
  LOADING = "loading",
  DATA_VOID = "data_void",
  STAKEHOLDER_WEB = "stakeholder_web",
  JOURNEY = "journey",
  REFLECTION = "reflection",
  EXPORT = "export",
  NEURONS = "neurons"
}

export interface RecalibrationResult {
  userReflection: string;
  beforeSummary: string;
  afterSummary: string;
  deltaNarrative: string;
  mitigatedRisks: string[];
  strengthenedTiers: string[];
  recalibratedPOV: POVData;
  createdAt: string;
}

export interface StoredSession {
  id: string;
  email: string;
  emailMask: string;
  idea: string;
  results: AnalyzeResult;
  termsAccepted: boolean;
  createdAt: string;
  tags: string[];
  domain: string;
  summary: string;
  reflections?: Record<string, string>;
  recalibration?: RecalibrationResult;
}

export interface NeuronNode {
  id: string;
  idea: string;
  email: string;
  emailMask: string;
  rawEmail?: string;
  tags: string[];
  domain: string;
  summary: string;
  paperCount: number;
  createdAt: string;
  results: AnalyzeResult;
  x?: number;
  y?: number;
  similarity?: number;
  semanticCosine?: number;
  isSemanticMatch?: boolean;
}

export interface ReflectionQuestionnaire {
  systemicHumility: string; // “Where might your original assumptions break down when faced with real-world complexity?”
  riskAllocation: string; // “Who or what is most exposed to the secondary consequences of this intervention?”
  thresholdsIndicators: string; // “What signal or condition would indicate this intervention is failing or causing harm?”
  governanceControls: string; // “What safeguards, overrides, or constraints should govern this deployment?”
  reformedPrompt: string; // “Rewrite your prompt incorporating the constraints and safeguards identified above:”
}

export interface QuestionnaireResponses {
  systemicHumility?: string;
  riskAllocation?: string;
  thresholdsIndicators?: string;
  governanceControls?: string;
  reformedPrompt: string;
  // Legacy aliases
  harmedGroups?: string;
  fragileAssumptions?: string;
  nonNegotiableSafeguards?: string;
}

export interface ReflectionVersion {
  id: string;
  versionNumber: number;
  title: string;
  timestamp: string;
  prompt: string;
  systemicHumility: string;
  riskAllocation: string;
  thresholdsIndicators: string;
  governanceControls: string;
  reformedPrompt: string;
  mode?: "notes" | "questionnaire";
  scope?: "full" | "targeted";
  targetAreaLabel?: string;
  targetExcerpt?: string;
  scratchpadContent?: string;
  questionnaire?: QuestionnaireResponses;
  tierReflections?: Record<number, string>;
  recalibrationResult?: RecalibrationResult;
  auditResult?: AnalyzeResult;
  isServerCommitted?: boolean;
  serverCommittedAt?: string;
  tokenMetrics?: {
    promptTokensEstimated: number;
    savedPercent: number;
    executionMs: number;
  };
}

export interface VersionDiffResult {
  sourceVersionId: string;
  targetVersionId: string;
  sourceVersionNum: number;
  targetVersionNum: number;
  promptDiff?: { type: "add" | "remove" | "same"; text: string }[];
  textDiff: { type: "add" | "remove" | "same"; text: string }[];
  newlyMitigatedRisks: string[];
  removedMitigatedRisks: string[];
  strengthenedTiersDelta: { tier: string; status: "added" | "maintained" | "removed" }[];
  tocShiftsDelta: { stage: string; shiftBefore: string; shiftAfter: string }[];
}
