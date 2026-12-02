import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Box,
  CheckCircle2,
  GitBranch,
  KeyRound,
  Layers,
  Lock,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  Unlock,
} from 'lucide-react';

interface M14ClassesLabProps {
  onRunSnippet: (snippet: string) => void;
}

type BlueprintKind = 'student' | 'account' | 'hero';

interface StampedObject {
  uid: number;
  varName: string;
  blueprint: BlueprintKind;
  fields: Record<string, string | number>;
  notes: string[];
}

const BLUEPRINTS: Record<
  BlueprintKind,
  {
    className: string;
    classAttrLabel: string;
    classAttrVal: string;
    field1Label: string;
    field1Default: string;
    field2Label: string;
    field2Default: string;
    varPrefix: string;
    noteDefault: string;
    presetCode: string;
  }
> = {
  student: {
    className: 'Student',
    classAttrLabel: 'school_name',
    classAttrVal: '"Unity High, Ikeja"',
    field1Label: 'name',
    field1Default: 'Adaeze',
    field2Label: 'form_class',
    field2Default: 'SS2',
    varPrefix: 'stu',
    noteDefault: 'Prefect',
    presetCode: `class Student:
    school_name = "Unity High, Ikeja"
    def __init__(self, name, form_class):
        self.name = name
        self.form_class = form_class
        self.tags = []

s1 = Student("Adaeze", "SS2")
s2 = Student("Tunde", "SS1")
s1.tags.append("Prefect")
print(s1.name, s1.tags, "|", s2.name, s2.tags, "|", s2.school_name)`,
  },
  account: {
    className: 'BankAccount',
    classAttrLabel: 'bank_code',
    classAttrVal: '"WEMA-NG"',
    field1Label: 'owner',
    field1Default: 'Kemi',
    field2Label: 'balance_ngn',
    field2Default: '15000',
    varPrefix: 'acc',
    noteDefault: 'Verified',
    presetCode: `class BankAccount:
    bank_code = "WEMA-NG"
    def __init__(self, owner, balance_ngn):
        self.owner = owner
        self.balance_ngn = int(balance_ngn)

a1 = BankAccount("Kemi", 15000)
a2 = BankAccount("Emeka", 24000)
print(a1.owner, a1.balance_ngn, "|", a2.owner, a2.balance_ngn, "| Bank:", a1.bank_code)`,
  },
  hero: {
    className: 'RPGHero',
    classAttrLabel: 'world',
    classAttrVal: '"Eko Arena"',
    field1Label: 'alias',
    field1Default: 'Amara',
    field2Label: 'hp',
    field2Default: '100',
    varPrefix: 'hero',
    noteDefault: 'Shield',
    presetCode: `class RPGHero:
    world = "Eko Arena"
    def __init__(self, alias, hp):
        self.alias = alias
        self.hp = int(hp)

h1 = RPGHero("Amara", 100)
h2 = RPGHero("Sadiq", 120)
print(h1.alias, h1.hp, "|", h2.alias, h2.hp, "| World:", h1.world)`,
  },
};

interface MroScenario {
  id: string;
  title: string;
  callLabel: string;
  tree: Array<{
    name: string;
    role: string;
    defines: string[];
    parentNames: string[];
  }>;
  lookupPath: string[];
  resolvedAt: string;
  explanation: string;
  snippet: string;
}

const MRO_SCENARIOS: MroScenario[] = [
  {
    id: 'prefect-role',
    title: 'Single Chain: chinedu.role_badge()',
    callLabel: 'chinedu.role_badge()',
    tree: [
      { name: 'SchoolMember', role: 'Base class', defines: ['__init__(name)', 'role_badge()'], parentNames: [] },
      { name: 'Student', role: 'Inherits SchoolMember', defines: ['__init__(name, grade)', 'role_badge()', 'is_passing()'], parentNames: ['SchoolMember'] },
      { name: 'Prefect', role: 'Inherits Student', defines: ['__init__(name, grade, duty)'], parentNames: ['Student'] },
    ],
    lookupPath: ['chinedu (instance)', 'Prefect', 'Student'],
    resolvedAt: 'Student',
    explanation:
      'chinedu has no personal role_badge attribute, Prefect does not override it, so Python steps up to Student and finds Student.role_badge().',
    snippet: `class SchoolMember:
    def role_badge(self):
        return "Member"

class Student(SchoolMember):
    def role_badge(self):
        return "Student (inherited by Prefect!)"

class Prefect(Student):
    pass

chinedu = Prefect()
print("Resolved:", chinedu.role_badge())
print("MRO:", [c.__name__ for c in Prefect.mro()])`,
  },
  {
    id: 'prefect-super',
    title: 'super() Chain: Prefect.__init__()',
    callLabel: 'Prefect("Chinedu", "SS3", "Library")',
    tree: [
      { name: 'SchoolMember', role: 'Sets self.name', defines: ['__init__(name)'], parentNames: [] },
      { name: 'Student', role: 'Calls super().__init__ + sets grade', defines: ['__init__(name, grade)'], parentNames: ['SchoolMember'] },
      { name: 'Prefect', role: 'Calls super().__init__ + sets duty', defines: ['__init__(name, grade, duty)'], parentNames: ['Student'] },
    ],
    lookupPath: ['Prefect.__init__', 'Student.__init__', 'SchoolMember.__init__'],
    resolvedAt: 'SchoolMember.__init__',
    explanation:
      'Each super().__init__(...) hands off to the next class in MRO so all attributes (name, grade, duty) are populated without duplicating code.',
    snippet: `class SchoolMember:
    def __init__(self, name):
        self.name = name

class Student(SchoolMember):
    def __init__(self, name, grade):
        super().__init__(name)
        self.grade = grade

class Prefect(Student):
    def __init__(self, name, grade, duty):
        super().__init__(name, grade)
        self.duty = duty

p = Prefect("Chinedu", "SS3", "Library")
print(p.name, p.grade, p.duty)`,
  },
  {
    id: 'diamond-mro',
    title: 'Diamond MRO: SmartPrinter(Scanner, Printer)',
    callLabel: 'device.action() & SmartPrinter.mro()',
    tree: [
      { name: 'Device', role: 'Root base', defines: ['action() -> "Device ready"'], parentNames: [] },
      { name: 'Scanner', role: 'Left branch (Device)', defines: ['action() -> "Scanning..."'], parentNames: ['Device'] },
      { name: 'Printer', role: 'Right branch (Device)', defines: ['action() -> "Printing..."'], parentNames: ['Device'] },
      { name: 'SmartPrinter', role: 'SmartPrinter(Scanner, Printer)', defines: ['passes to left base first'], parentNames: ['Scanner', 'Printer'] },
    ],
    lookupPath: ['device (instance)', 'SmartPrinter', 'Scanner', 'Printer', 'Device'],
    resolvedAt: 'Scanner',
    explanation:
      'C3 Linearisation checks SmartPrinter -> Scanner -> Printer -> Device -> object (left-to-right before shared root), so Scanner wins ahead of Printer!',
    snippet: `class Device:
    def action(self):
        return "Device ready"

class Scanner(Device):
    def action(self):
        return "Scanning document..."

class Printer(Device):
    def action(self):
        return "Printing document..."

class SmartPrinter(Scanner, Printer):
    pass

d = SmartPrinter()
print("Winner:", d.action())
print("C3 MRO:", [c.__name__ for c in SmartPrinter.mro()])`,
  },
];

export const M14ClassesLab: React.FC<M14ClassesLabProps> = ({ onRunSnippet }) => {
  const [activeTab, setActiveTab] = useState<'factory' | 'mro' | 'vault'>('factory');

  // Tab 1: Blueprint -> Factory
  const [bpKind, setBpKind] = useState<BlueprintKind>('student');
  const bp = BLUEPRINTS[bpKind];
  const [val1, setVal1] = useState(bp.field1Default);
  const [val2, setVal2] = useState(bp.field2Default);
  const [trapMode, setTrapMode] = useState<'safe' | 'shared-trap'>('safe');
  const [sharedTags, setSharedTags] = useState<string[]>(['Club']);
  const [nextUid, setNextUid] = useState(103);
  const [objects, setObjects] = useState<StampedObject[]>([
    {
      uid: 101,
      varName: 'stu_1',
      blueprint: 'student',
      fields: { name: 'Adaeze', form_class: 'SS2' },
      notes: ['Prefect'],
    },
    {
      uid: 102,
      varName: 'stu_2',
      blueprint: 'student',
      fields: { name: 'Tunde', form_class: 'SS1' },
      notes: [],
    },
  ]);

  // Tab 2: MRO Family Tree
  const [mroIdx, setMroIdx] = useState(0);
  const [lookupStep, setLookupStep] = useState(1);
  const scenario = MRO_SCENARIOS[mroIdx];

  // Tab 3: Encapsulation Vault
  const [vaultOwner, setVaultOwner] = useState('Kemi');
  const [vaultBranch, setVaultBranch] = useState('Yaba Main');
  const [vaultBalance, setVaultBalance] = useState(15000);
  const [setterAttempt, setSetterAttempt] = useState('22000');
  const [vaultLog, setVaultLog] = useState<{ status: 'ok' | 'warn' | 'err'; title: string; detail: string }>({
    status: 'ok',
    title: 'Vault ready',
    detail: 'Try reading public .owner, protected ._branch, private .__balance, or setting balance via @property.',
  });

  const switchBlueprint = (next: BlueprintKind) => {
    setBpKind(next);
    const meta = BLUEPRINTS[next];
    setVal1(meta.field1Default);
    setVal2(meta.field2Default);
    setSharedTags(['Club']);
    setObjects([
      {
        uid: nextUid,
        varName: `${meta.varPrefix}_1`,
        blueprint: next,
        fields: { [meta.field1Label]: meta.field1Default, [meta.field2Label]: meta.field2Default },
        notes: [meta.noteDefault],
      },
      {
        uid: nextUid + 1,
        varName: `${meta.varPrefix}_2`,
        blueprint: next,
        fields: { [meta.field1Label]: next === 'student' ? 'Chidi' : next === 'account' ? 'Emeka' : 'Sadiq', [meta.field2Label]: next === 'student' ? 'SS3' : next === 'account' ? '24000' : '120' },
        notes: [],
      },
    ]);
    setNextUid((u) => u + 2);
  };

  const stampObject = () => {
    const clean1 = val1.trim() || bp.field1Default;
    const clean2 = val2.trim() || bp.field2Default;
    const idx = objects.length + 1;
    setObjects((prev) => [
      ...prev.slice(-3),
      {
        uid: nextUid,
        varName: `${bp.varPrefix}_${idx}`,
        blueprint: bpKind,
        fields: { [bp.field1Label]: clean1, [bp.field2Label]: clean2 },
        notes: [],
      },
    ]);
    setNextUid((u) => u + 1);
  };

  const appendNoteToCard = (uid: number) => {
    if (trapMode === 'shared-trap') {
      setSharedTags((prev) => [...prev, bp.noteDefault]);
    } else {
      setObjects((prev) =>
        prev.map((o) => (o.uid === uid ? { ...o, notes: [...o.notes, bp.noteDefault] } : o))
      );
    }
  };

  const handleVaultSetter = () => {
    const num = Number(setterAttempt);
    if (Number.isNaN(num)) {
      setVaultLog({
        status: 'err',
        title: 'TypeError / ValueError',
        detail: `"${setterAttempt}" is not a valid Naira number.`,
      });
      return;
    }
    if (num < 0) {
      setVaultLog({
        status: 'err',
        title: 'Blocked by @balance.setter -> ValueError',
        detail: `ValueError: Balance cannot be negative (${num}). __balance stayed safely at ₦${vaultBalance.toLocaleString()}.`,
      });
      return;
    }
    setVaultBalance(num);
    setVaultLog({
      status: 'ok',
      title: 'Accepted by @balance.setter',
      detail: `acc.balance = ${num} passed validation and updated _BankAccount__balance to ₦${num.toLocaleString()}.`,
    });
  };

  return (
    <div className="space-y-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setActiveTab('factory')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'factory'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Box className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Blueprint &rarr; Factory</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mro')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'mro'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Inheritance &amp; MRO Path</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vault')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'vault'
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Lock className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Encapsulation Vault</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            onRunSnippet(
              activeTab === 'factory'
                ? bp.presetCode
                : activeTab === 'mro'
                  ? scenario.snippet
                  : `class BankAccount:\n    def __init__(self, owner, balance):\n        self.owner = owner\n        self._branch = "${vaultBranch}"\n        self.__balance = balance\n    @property\n    def balance(self):\n        return self.__balance\n    @balance.setter\n    def balance(self, amt):\n        if amt < 0:\n            raise ValueError("Balance cannot be negative!")\n        self.__balance = amt\n\nacc = BankAccount("${vaultOwner}", ${vaultBalance})\nprint("Public owner:", acc.owner, "| Property balance:", acc.balance)\nprint("Mangled vault:", acc._BankAccount__balance)`
            )
          }
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Run in Code Editor</span>
        </button>
      </div>

      {/* TAB 1: BLUEPRINT -> FACTORY */}
      {activeTab === 'factory' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['student', 'account', 'hero'] as BlueprintKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => switchBlueprint(kind)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    bpKind === kind
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]/40'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  class {BLUEPRINTS[kind].className}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setTrapMode('safe')}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  trapMode === 'safe'
                    ? 'bg-[var(--semantic-success-soft)] text-[var(--semantic-success-text)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Safe: self.tags = []
              </button>
              <button
                type="button"
                onClick={() => setTrapMode('shared-trap')}
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  trapMode === 'shared-trap'
                    ? 'bg-[var(--semantic-warning-soft)] text-[var(--semantic-warning-text)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Trap: Class tags = []
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
            {/* Blueprint Card */}
            <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                  <span className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
                    class {bp.className} (Blueprint)
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">1 template in memory</span>
                </div>
                <pre className="mt-2 p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] font-mono-tabular text-[11px] leading-relaxed overflow-x-auto m-0">
{`class ${bp.className}:
    ${bp.classAttrLabel} = ${bp.classAttrVal}${
      trapMode === 'shared-trap' ? `\n    tags = ${JSON.stringify(sharedTags)}  # SHARED!` : ''
    }
    def __init__(self, ${bp.field1Label}, ${bp.field2Label}):
        self.${bp.field1Label} = ${bp.field1Label}
        self.${bp.field2Label} = ${bp.field2Label}${
          trapMode === 'safe' ? '\n        self.tags = []  # Per object' : ''
        }`}
                </pre>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-[11px] text-[var(--text-secondary)] space-y-1">
                    <span>{bp.field1Label}</span>
                    <input
                      type="text"
                      value={val1}
                      onChange={(e) => setVal1(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono-tabular text-[var(--text-primary)]"
                    />
                  </label>
                  <label className="text-[11px] text-[var(--text-secondary)] space-y-1">
                    <span>{bp.field2Label}</span>
                    <input
                      type="text"
                      value={val2}
                      onChange={(e) => setVal2(e.target.value)}
                      className="w-full px-2 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-mono-tabular text-[var(--text-primary)]"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  onClick={stampObject}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Stamp New {bp.className} Card</span>
                </button>
              </div>
            </div>

            {/* Stamped Object Cards in Memory */}
            <div className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)]">
                  Stamped Instance Cards ({objects.length} distinct objects in memory)
                </span>
                <span className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
                  is check: s1 is s2 &rarr; False
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {objects.map((obj) => {
                  const displayedTags = trapMode === 'shared-trap' ? sharedTags : obj.notes;
                  return (
                    <div
                      key={obj.uid}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-subtle)]">
                        <span className="font-mono-tabular text-xs font-bold text-[var(--accent-primary)]">
                          {obj.varName}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)] tabular-nums">
                          id #{obj.uid} · {BLUEPRINTS[obj.blueprint].className}
                        </span>
                      </div>
                      <div className="space-y-1 font-mono-tabular text-[11px]">
                        {Object.entries(obj.fields).map(([k, v]) => (
                          <div key={k} className="flex items-center justify-between gap-2">
                            <span className="text-[var(--text-secondary)]">self.{k}</span>
                            <span className="font-semibold text-[var(--text-primary)]">{String(v)}</span>
                          </div>
                        ))}
                        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]/60">
                          <span className="text-[var(--text-secondary)]">
                            {trapMode === 'shared-trap' ? 'Class.tags' : 'self.tags'}
                          </span>
                          <span
                            className={`font-semibold ${
                              trapMode === 'shared-trap'
                                ? 'text-[var(--semantic-warning-text)]'
                                : 'text-[var(--text-primary)]'
                            }`}
                          >
                            {JSON.stringify(displayedTags)}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => appendNoteToCard(obj.uid)}
                        className="w-full px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent-primary)]/50 text-[11px] font-semibold text-[var(--text-primary)] transition-colors"
                      >
                        {obj.varName}.tags.append(&quot;{bp.noteDefault}&quot;)
                      </button>
                    </div>
                  );
                })}
              </div>

              {trapMode === 'shared-trap' && (
                <div className="flex items-start gap-2 p-2.5 rounded-lg bg-[var(--semantic-warning-soft)] border border-[var(--semantic-warning)]/40 text-xs text-[var(--semantic-warning-text)]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Notice! Appending to any card updates ALL cards because `tags = []` lives on `class {bp.className}`, not inside `__init__` on `self`.
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INHERITANCE & MRO LOOKUP */}
      {activeTab === 'mro' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {MRO_SCENARIOS.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setMroIdx(idx);
                    setLookupStep(1);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                    mroIdx === idx
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]/40'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setLookupStep((s) => (s < scenario.lookupPath.length ? s + 1 : 1))}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <span>Step MRO ({lookupStep}/{scenario.lookupPath.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLookupStep(scenario.lookupPath.length)}
                className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap shrink-0"
              >
                Resolve
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
            {/* Family Tree Nodes */}
            <div className="lg:col-span-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2">
              <div className="text-xs font-bold text-[var(--text-primary)]">
                Class Hierarchy · Call: <code className="font-mono-tabular text-[var(--accent-primary)]">{scenario.callLabel}</code>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {scenario.tree.map((node) => {
                  const visitedIdx = scenario.lookupPath.findIndex((p) => p.startsWith(node.name));
                  const isVisited = visitedIdx !== -1 && visitedIdx < lookupStep;
                  const isCurrent = visitedIdx === lookupStep - 1;
                  const isWinner = isVisited && scenario.resolvedAt.startsWith(node.name);
                  return (
                    <div
                      key={node.name}
                      className={`rounded-lg border p-2.5 transition-colors ${
                        isWinner
                          ? 'bg-[var(--semantic-success-soft)] border-[var(--semantic-success)]'
                          : isCurrent
                            ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)]'
                            : isVisited
                              ? 'bg-[var(--bg-surface)] border-[var(--accent-primary)]/40'
                              : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-tabular text-xs font-bold text-[var(--text-primary)]">
                          class {node.name}
                        </span>
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                          {isWinner ? 'Found!' : isCurrent ? 'Checking...' : node.role}
                        </span>
                      </div>
                      {node.parentNames.length > 0 && (
                        <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                          Inherits: {node.parentNames.join(', ')}
                        </div>
                      )}
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {node.defines.map((d) => (
                          <code
                            key={d}
                            className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-[var(--text-primary)]"
                          >
                            {d}
                          </code>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Method Lookup Breadcrumb */}
            <div className="lg:col-span-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Layers className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>Lookup Path (object &rarr; class &rarr; parents)</span>
                </div>
                <div className="space-y-1.5">
                  {scenario.lookupPath.map((hop, idx) => {
                    const reached = idx < lookupStep;
                    const active = idx === lookupStep - 1;
                    const resolved = reached && hop === scenario.resolvedAt;
                    return (
                      <div
                        key={hop}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-mono-tabular ${
                          resolved
                            ? 'bg-[var(--semantic-success-soft)] border-[var(--semantic-success)] text-[var(--semantic-success-text)] font-bold'
                            : active
                              ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] font-bold'
                              : reached
                                ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                                : 'bg-[var(--bg-surface)]/50 border-[var(--border-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        <span>
                          {idx + 1}. {hop}
                        </span>
                        <span className="text-[11px]">
                          {resolved ? 'Match executed' : reached ? 'Checked' : 'Waiting'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-2 border-t border-[var(--border-subtle)]">
                {scenario.explanation}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ENCAPSULATION LOCKED VAULT */}
      {activeTab === 'vault' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          <div className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-2.5">
            <div className="text-xs font-bold text-[var(--text-primary)]">
              Inside <code className="font-mono-tabular text-[var(--accent-primary)]">acc = BankAccount(...)</code> Cabinet
            </div>

            {/* Public row */}
            <div className="rounded-lg border border-[var(--semantic-success)]/40 bg-[var(--bg-surface)] p-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Unlock className="w-4 h-4 text-[var(--semantic-success-text)] shrink-0" />
                <div>
                  <div className="font-mono-tabular text-xs font-bold text-[var(--text-primary)]">
                    acc.owner = &quot;{vaultOwner}&quot;
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    Public attribute · open read/write
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = vaultOwner === 'Kemi' ? 'Chinedu' : 'Kemi';
                  setVaultOwner(next);
                  setVaultLog({
                    status: 'ok',
                    title: 'Public Write Allowed',
                    detail: `acc.owner changed freely to "${next}".`,
                  });
                }}
                className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold text-[var(--text-primary)] whitespace-nowrap shrink-0"
              >
                Swap Owner
              </button>
            </div>

            {/* Protected row */}
            <div className="rounded-lg border border-[var(--semantic-warning)]/40 bg-[var(--bg-surface)] p-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[var(--semantic-warning-text)] shrink-0" />
                <div>
                  <div className="font-mono-tabular text-xs font-bold text-[var(--text-primary)]">
                    acc._branch = &quot;{vaultBranch}&quot;
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)]">
                    _protected · Python allows access, convention warns &ldquo;internal&rdquo;
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = vaultBranch === 'Yaba Main' ? 'Wuse II' : 'Yaba Main';
                  setVaultBranch(next);
                  setVaultLog({
                    status: 'warn',
                    title: 'Convention Warning (_protected)',
                    detail: `acc._branch worked ("${next}"), though leading underscore signals internal code.`,
                  });
                }}
                className="px-2.5 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold text-[var(--text-primary)] whitespace-nowrap shrink-0"
              >
                Touch _branch
              </button>
            </div>

            {/* Private row */}
            <div className="rounded-lg border border-[var(--semantic-error)]/40 bg-[var(--bg-surface)] p-2.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[var(--semantic-error-text)] shrink-0" />
                  <div>
                    <div className="font-mono-tabular text-xs font-bold text-[var(--text-primary)]">
                      __balance = ₦{vaultBalance.toLocaleString()}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)]">
                      __private · mangled to <code className="font-mono-tabular">_BankAccount__balance</code>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setVaultLog({
                      status: 'err',
                      title: 'AttributeError: no attribute __balance',
                      detail: "Outside code cannot reach acc.__balance directly because Python mangled it to acc._BankAccount__balance!",
                    })
                  }
                  className="px-2.5 py-1 rounded border border-[var(--semantic-error)]/40 bg-[var(--semantic-error-soft)] text-[11px] font-semibold text-[var(--semantic-error-text)] whitespace-nowrap shrink-0"
                >
                  Try acc.__balance
                </button>
              </div>
              <div className="flex items-center gap-2 pt-1.5 border-t border-[var(--border-subtle)]">
                <KeyRound className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />
                <span className="text-[11px] font-semibold text-[var(--text-secondary)] shrink-0">
                  @balance.setter:
                </span>
                <input
                  type="text"
                  value={setterAttempt}
                  onChange={(e) => setSetterAttempt(e.target.value)}
                  className="w-24 px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] font-mono-tabular text-xs text-[var(--text-primary)]"
                />
                <button
                  type="button"
                  onClick={handleVaultSetter}
                  className="px-2.5 py-1 rounded bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-[11px] font-semibold whitespace-nowrap shrink-0"
                >
                  acc.balance = val
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSetterAttempt('-500');
                    setVaultLog({
                      status: 'err',
                      title: 'Blocked by @balance.setter -> ValueError',
                      detail: 'Negative amount -500 rejected by the @balance.setter guard! Vault balance unchanged.',
                    });
                  }}
                  className="px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-semibold text-[var(--text-secondary)] whitespace-nowrap shrink-0"
                >
                  Test -500
                </button>
              </div>
            </div>
          </div>

          {/* Gate Inspector Output */}
          <div className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[var(--text-primary)]">Gatekeeper Response</span>
                <button
                  type="button"
                  onClick={() => {
                    setVaultBalance(15000);
                    setSetterAttempt('22000');
                    setVaultLog({
                      status: 'ok',
                      title: 'Vault reset',
                      detail: 'Restored acc.balance to ₦15,000.',
                    });
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div
                className={`rounded-lg border p-3 space-y-1.5 ${
                  vaultLog.status === 'ok'
                    ? 'bg-[var(--semantic-success-soft)] border-[var(--semantic-success)]/40 text-[var(--semantic-success-text)]'
                    : vaultLog.status === 'warn'
                      ? 'bg-[var(--semantic-warning-soft)] border-[var(--semantic-warning)]/40 text-[var(--semantic-warning-text)]'
                      : 'bg-[var(--semantic-error-soft)] border-[var(--semantic-error)]/40 text-[var(--semantic-error-text)]'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-bold">
                  {vaultLog.status === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{vaultLog.title}</span>
                </div>
                <p className="text-xs leading-relaxed opacity-95">{vaultLog.detail}</p>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-secondary)] space-y-1">
              <div className="font-semibold text-[var(--text-primary)]">Key Encapsulation Rules:</div>
              <div>1. <code>owner</code> &rarr; Public: anyone can read or change directly.</div>
              <div>2. <code>_branch</code> &rarr; Protected convention: handle inside class or subclasses.</div>
              <div>3. <code>__balance</code> &rarr; Name-mangled to <code>_BankAccount__balance</code>; expose safely via <code>@property</code>!</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
