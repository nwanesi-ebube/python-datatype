import { MCQExercise, ModuleExerciseBank } from '../../types/lab';

/**
 * Explicit registry of Part 1 everyday contexts already used in `src/data/moduleSummaries.ts`
 * and `moduleA`–`moduleE`. Part 2 questions must avoid reusing these exact contexts.
 */
export const PART1_USED_CONTEXTS = [
  'Tuck Shop Snacks & Meat Pie',
  'Class Register & Student Marks',
  'School Noticeboard & Receipt ID',
  'ATM PIN & 4-Digit Entry',
  'School Portal Registration Form',
  'Bus Fare & Kobo Wallet',
  'Fuel Pump Litre Gauge',
  'Football Pitch Vector',
  'Simple Interest Calculator',
  'Quiz Capital of Nigeria',
  'Lagos Route Towns Split',
  'Variable Memory Name Tag',
] as const;

export const PART2_MODULE_IDS = [
  'p2-m01-conditionals',
  'p2-m02-loops',
  'p2-m03-functions',
  'p2-m04-packing-unpacking',
  'p2-m05-enumerate-zip',
  'p2-m06-list-comprehension',
  'p2-m07-higher-order-functions',
  'p2-m08-closures-decorators',
  'p2-m09-type-errors',
  'p2-m10-exception-handling',
  'p2-m11-date-and-time',
  'p2-m12-regex',
  'p2-m13-file-handling',
  'p2-m14-classes-objects',
  'p2-m15-pip',
  'p2-m16-venv',
  'p2-m17-statistics-numpy',
  'p2-m18-pandas',
  'p2-m19-web-scraping',
  'p2-m20-apis',
] as const;

export const PART2_MODULE_META: Array<{ id: string; code: string; title: string; group: 1 | 2 | 3 | 4 }> = [
  { id: 'p2-m01-conditionals', code: 'M1', title: 'Conditionals', group: 1 },
  { id: 'p2-m02-loops', code: 'M2', title: 'Loops', group: 1 },
  { id: 'p2-m03-functions', code: 'M3', title: 'Functions & lambda', group: 1 },
  { id: 'p2-m04-packing-unpacking', code: 'M4', title: 'Packing & Unpacking', group: 1 },
  { id: 'p2-m05-enumerate-zip', code: 'M5', title: 'enumerate & zip', group: 1 },
  { id: 'p2-m06-list-comprehension', code: 'M6', title: 'Comprehensions', group: 2 },
  { id: 'p2-m07-higher-order-functions', code: 'M7', title: 'Higher-Order Functions', group: 2 },
  { id: 'p2-m08-closures-decorators', code: 'M8', title: 'Closures & Decorators', group: 2 },
  { id: 'p2-m09-type-errors', code: 'M9', title: 'Type Errors & Tracebacks', group: 2 },
  { id: 'p2-m10-exception-handling', code: 'M10', title: 'Exception Handling', group: 2 },
  { id: 'p2-m11-date-and-time', code: 'M11', title: 'Date & Time', group: 3 },
  { id: 'p2-m12-regex', code: 'M12', title: 'Regular Expressions', group: 3 },
  { id: 'p2-m13-file-handling', code: 'M13', title: 'File Handling', group: 3 },
  { id: 'p2-m14-classes-objects', code: 'M14', title: 'Classes & Objects', group: 3 },
  { id: 'p2-m15-pip', code: 'M15', title: 'pip Package Manager', group: 3 },
  { id: 'p2-m16-venv', code: 'M16', title: 'Virtual Environments', group: 4 },
  { id: 'p2-m17-statistics-numpy', code: 'M17', title: 'Statistics & NumPy', group: 4 },
  { id: 'p2-m18-pandas', code: 'M18', title: 'pandas DataFrames', group: 4 },
  { id: 'p2-m19-web-scraping', code: 'M19', title: 'Web Scraping', group: 4 },
  { id: 'p2-m20-apis', code: 'M20', title: 'APIs: Use & Build', group: 4 },
];

/**
 * Lazy-loads the requested Part 2 module exercise bank in small 5-module chunks
 * so the main app bundle remains lightweight on initial launch.
 */
export async function loadPart2ExerciseBank(moduleId: string): Promise<ModuleExerciseBank | null> {
  const meta = PART2_MODULE_META.find((m) => m.id === moduleId);
  if (!meta) return null;
  if (meta.group === 1) {
    const mod = await import('./group1_m1_m5');
    return mod.PART2_GROUP1_BANKS.find((b) => b.moduleId === moduleId) ?? null;
  }
  if (meta.group === 2) {
    const mod = await import('./group2_m6_m10');
    return mod.PART2_GROUP2_BANKS.find((b) => b.moduleId === moduleId) ?? null;
  }
  if (meta.group === 3) {
    const mod = await import('./group3_m11_m15');
    return mod.PART2_GROUP3_BANKS.find((b) => b.moduleId === moduleId) ?? null;
  }
  const mod = await import('./group4_m16_m20');
  return mod.PART2_GROUP4_BANKS.find((b) => b.moduleId === moduleId) ?? null;
}

export async function loadPart2FinalReview(): Promise<MCQExercise[]> {
  const mod = await import('./part2Review');
  return mod.PART2_FINAL_REVIEW_QUESTIONS;
}
