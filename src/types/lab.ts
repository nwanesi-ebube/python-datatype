export type ThemeId = 'light' | 'dark' | 'high-contrast' | 'ocean' | 'forest' | 'sunset';
export type TextSize = 'S' | 'M' | 'L' | 'XL';
export type LayoutDensity = 'compact' | 'comfortable';

export interface AppearanceSettings {
  theme: ThemeId;
  textSize: TextSize;
  density: LayoutDensity;
  speed: number; // 0.5 to 3
  reduceMotion: boolean;
  readAloud: boolean;
  teachingMode?: boolean;
}

export interface PanelLayoutState {
  leftOpen: boolean;
  rightOpen: boolean;
  bottomOpen: boolean;
  bottomHeight: number;
  focusMode: boolean;
}

export interface LocalLeaderboardEntry {
  id: string;
  playerName: string;
  gameId: string;
  gameTitle: string;
  score: number;
  date: string;
}

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  completedLessons: string[];
  exploredConcepts: string[];
  badges: string[];
  savedCode: Record<string, string>;
  gameHighScores: Record<string, number>;
  dailyChallengeDates?: string[];
  leaderboardEntries?: LocalLeaderboardEntry[];
  playerAlias?: string;
  exerciseSolvedIds?: string[];
  checkpointScores?: Record<string, number>;
  settings: AppearanceSettings;
  panelState: PanelLayoutState;
}

export type PyTypeName =
  | 'int'
  | 'float'
  | 'complex'
  | 'bool'
  | 'str'
  | 'list'
  | 'tuple'
  | 'range'
  | 'dict'
  | 'set'
  | 'frozenset'
  | 'NoneType'
  | 'bytes'
  | 'bytearray'
  | 'function'
  | 'module'
  | 'class'
  | 'instance'
  | 'generator'
  | 'exception'
  | 'ndarray'
  | 'DataFrame'
  | 'Series'
  | 'datetime'
  | 'date'
  | 'time'
  | 'timedelta'
  | 'Match'
  | 'FileIO';

export interface PyObjectSnapshot {
  id: number;
  type: PyTypeName;
  repr: string;
  mutable: boolean;
  previewValue: unknown;
}

export interface TraceVariable {
  name: string;
  objectId: number;
  type: PyTypeName;
  repr: string;
  mutable: boolean;
  changed?: boolean;
  isNew?: boolean;
  aliasedWith?: string[];
}

export interface CallFrameSnapshot {
  id: string;
  name: string;
  line: number;
  locals: Array<{ name: string; repr: string; type: string }>;
  isModule?: boolean;
}

export interface ScopeLayerSnapshot {
  kind: 'Local' | 'Enclosing' | 'Global' | 'Built-in';
  label: string;
  variables: Array<{ name: string; repr: string; type: string }>;
}

export interface ClosureCellSnapshot {
  owner: string;
  name: string;
  repr: string;
  objectId: number;
}

export interface LoopStateSnapshot {
  kind: 'for' | 'while';
  line: number;
  iteration: number;
  totalItems?: number;
  currentItem?: string;
  status: 'running' | 'completed' | 'break';
}

export interface ExceptionEventSnapshot {
  stage: 'raised' | 'caught' | 'finally';
  errorType?: string;
  message?: string;
  line: number;
}

export interface DecoratorChainSnapshot {
  targetName: string;
  decorators: string[];
  activeWrapper?: string;
}

export interface DecisionBranchSnapshot {
  kind: 'if' | 'match';
  conditionText: string;
  branches: Array<{ label: string; result: boolean; selected: boolean }>;
}

export interface TraceStep {
  stepIndex: number;
  line: number;
  codeLine: string;
  narration: string;
  explainMore: string;
  variables: TraceVariable[];
  heap: Record<number, PyObjectSnapshot>;
  outputSoFar: string;
  outputDelta: string;
  stderrDelta?: string;
  eventKind: 'assign' | 'reassign' | 'alias' | 'unpack' | 'swap' | 'del' | 'print' | 'input' | 'expr' | 'control' | 'error';
  changedNames: string[];
  deletedNames?: string[];
  sceneHint?: Record<string, unknown>;
  callStack?: CallFrameSnapshot[];
  scopes?: ScopeLayerSnapshot[];
  closureCells?: ClosureCellSnapshot[];
  loopState?: LoopStateSnapshot;
  exceptionPath?: ExceptionEventSnapshot[];
  decoratorChain?: DecoratorChainSnapshot;
  decisionTrace?: DecisionBranchSnapshot;
}

export interface TracebackFrame {
  line: number;
  frameName: string;
  codeLine: string;
}

export interface FriendlyError {
  errorType: string;
  message: string;
  line: number;
  friendlyTitle: string;
  friendlyReason: string;
  hint: string;
  traceback?: TracebackFrame[];
}

export type EngineStepYield =
  | { kind: 'step'; trace: TraceStep }
  | { kind: 'input'; prompt: string; line: number; partialOutput: string }
  | { kind: 'done'; steps: TraceStep[]; finalOutput: string; finalStderr: string }
  | { kind: 'error'; error: FriendlyError; steps: TraceStep[]; finalOutput: string };

export interface CommonMistakeItem {
  id: string;
  title: string;
  badCode: string;
  errorLabel: string;
  explanation: string;
  fixedCode: string;
}

export interface RealLifeUse {
  context: string;
  title: string;
  description: string;
}

export interface PredictChallenge {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonDefinition {
  id: string;
  moduleId: string;
  number: string;
  title: string;
  subtitle: string;
  scenarioTitle: string;
  sceneType:
    | 'tuck-shop'
    | 'class-register'
    | 'naming-lab'
    | 'unpacking-cups'
    | 'savings-ledger'
    | 'print-pipeline'
    | 'receipt-printer'
    | 'report-card'
    | 'input-pipeline'
    | 'atm-pin'
    | 'registration-form'
    | 'int-bus-fare'
    | 'float-fuel-pump'
    | 'complex-vector'
    | 'bool-logic-gate'
    | 'none-locker'
    | 'str-index-tape'
    | 'str-cleaner'
    | 'str-search-replace'
    | 'str-split-join'
    | 'list-queue'
    | 'list-methods'
    | 'tuple-coords'
    | 'range-numberline'
    | 'dict-records'
    | 'set-venn'
    | 'frozenset-lock'
    | 'bytes-packets'
    | 'conversion-bridge'
    | 'operator-bench'
    | 'mutability-clone'
    | 'type-blueprint'
    | 'p2-waec-grader'
    | 'p2-logic-gates'
    | 'p2-truthy-check'
    | 'p2-match-case'
    | 'p2-water-tank'
    | 'p2-roll-call'
    | 'p2-loop-control'
    | 'p2-nested-grid'
    | 'p2-function-machine'
    | 'p2-legb-scope'
    | 'p2-lambda-sort'
    | 'p2-suitcase-unpack'
    | 'p2-args-kwargs'
    | 'p2-merge-swap'
    | 'p2-enumerate-register'
    | 'p2-zipper-pairs'
    | 'p2-zip-advanced'
    | 'p2-conveyor-comp'
    | 'p2-dict-set-comp'
    | 'p2-gen-vs-list'
    | 'p2-assembly-pipeline'
    | 'p2-hof-partial'
    | 'p2-hof-predicates'
    | 'p2-closure-backpack'
    | 'p2-decorator-wrap'
    | 'p2-decorator-checkpoint'
    | 'p2-traceback-anatomy'
    | 'p2-type-collision'
    | 'p2-defensive-types'
    | 'p2-safety-net'
    | 'p2-exception-hierarchy'
    | 'p2-safe-patterns'
    | 'p2-retry-pattern'
    | 'p2-datetime-timeline'
    | 'p2-calendar-clock'
    | 'p2-timezone-strip'
    | 'p2-regex-scanner'
    | 'p2-regex-groups'
    | 'p2-regex-quantifiers'
    | 'p2-file-cabinet'
    | 'p2-file-pointer'
    | 'p2-file-csv-json'
    | 'p2-oop-blueprint'
    | 'p2-oop-dunder'
    | 'p2-oop-inheritance'
    | 'p2-oop-composition'
    | 'p2-pip-shop'
    | 'p2-pip-pins'
    | 'p2-venv-rooms'
    | 'p2-venv-project'
    | 'p2-stats-summary'
    | 'p2-numpy-grid'
    | 'p2-numpy-ops'
    | 'p2-pandas-table'
    | 'p2-pandas-clean'
    | 'p2-pandas-group'
    | 'p2-web-robots'
    | 'p2-web-dom'
    | 'p2-web-clean'
    | 'p2-api-client'
    | 'p2-api-server'
    | 'p2-api-crud';
  starterCode: string;
  predict?: PredictChallenge;
  realLifeUses: RealLifeUse[];
  commonMistakes: CommonMistakeItem[];
  conceptsCounted: string[];
  refresherLinks?: Array<{ label: string; lessonId?: string; moduleId?: string }>;
}

export interface MethodExplorerEntry {
  id: string;
  type: PyTypeName;
  name: string;
  signature: string;
  returns: PyTypeName;
  mutatesInPlace: boolean;
  summary: string;
  sampleCode: (sampleLiteral: string) => string;
  tip: string;
}

export interface PrintPerfectLevel {
  id: string;
  title: string;
  targetOutput: string;
  hint: string;
  starterCode: string;
}

export interface InputDetectiveCase {
  id: string;
  title: string;
  context: string;
  buggyCode: string;
  sampleInput: string;
  actualOutput: string;
  expectedOutput: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  fixedCode: string;
}

export interface DoDontItem {
  id: string;
  kind: 'do' | 'dont';
  title: string;
  code: string;
  summary: string;
  reason: string;
}

export interface NamePoliceCard {
  id: string;
  candidate: string;
  isValid: boolean;
  category: string;
  reason: string;
  tip?: string;
}

export interface ModuleDefinition {
  id: string;
  code: string;
  title: string;
  description: string;
  stageReady: boolean;
  stageNumber: number;
  lessons: LessonDefinition[];
  part?: 1 | 2;
  moduleNumber?: number;
  conceptsPreview?: string[];
  refresherModuleIds?: string[];
  miniGames?: string[];
  capstoneUnlock?: string;
  simulatedFeatures?: string[];
}

export interface MCQExercise {
  id: string;
  context?: string;
  prompt: string;
  code?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hints?: [string, string, string];
  kindTag?: 'scenario' | 'numpy-pandas' | 'checkpoint';
}

export interface TheoryExercise {
  id: string;
  context?: string;
  prompt: string;
  keyPoints: string[];
  modelAnswer: string;
  hints?: [string, string, string];
}

export interface CodingExercise {
  id: string;
  context?: string;
  title: string;
  prompt: string;
  starterCode: string;
  expectedOutput: string;
  hint: string;
  hints?: [string, string, string];
  practiceKind?: 'python' | 'regex' | 'terminal' | 'api';
  regexSamples?: {
    shouldMatch: string[];
    shouldNotMatch: string[];
  };
  terminalSpec?: {
    acceptedPrefixes: string[];
    requiredTokens: string[];
    sampleCommand: string;
  };
  apiSpec?: {
    expectedMethod: 'GET' | 'POST' | 'PUT' | 'DELETE';
    expectedUrlContains: string;
    sampleBody?: string;
    requireJsonField?: string;
  };
}

export interface DebuggingExercise {
  id: string;
  context?: string;
  title: string;
  prompt: string;
  buggyCode: string;
  expectedOutput: string;
  hint: string;
  hints?: [string, string, string];
  tracebackPreview?: string;
}

export interface ModuleExerciseBank {
  moduleId: string;
  mcq: MCQExercise[];
  theory: TheoryExercise[];
  coding: CodingExercise[];
  debugging: DebuggingExercise[];
  checkpoint?: MCQExercise[];
}

export interface ModuleSummarySheet {
  moduleId: string;
  code: string;
  title: string;
  bigIdea: string;
  keyRules: Array<{ syntax: string; meaning: string }>;
  commonTraps: string[];
  classroomDemoCode: string;
  discussionPrompts: string[];
  cheatSheetTitle?: string;
  cheatSheetRows?: Array<{ item: string; syntax: string; note: string }>;
}
