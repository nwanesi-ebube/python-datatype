import { LessonDefinition } from '../../types/lab';

export const P2_M14_LESSONS: LessonDefinition[] = [
  {
    id: 'p2-m14-1',
    moduleId: 'p2-m14-classes-objects',
    number: '2.14a',
    title: 'Blueprints, __init__, self & Class vs Instance Attributes',
    subtitle: 'Designing reusable blueprints with class, initialising objects cleanly, and avoiding the mutable class-attribute trap',
    scenarioTitle: 'Lagos Secondary School Student Factory',
    sceneType: 'p2-oop-blueprint',
    refresherLinks: [
      { label: 'Variables & Object Identity', moduleId: 'module-a' },
      { label: 'Dictionaries & Structured Records', moduleId: 'module-d4' },
    ],
    starterCode: `class Student:
    school_name = "Unity High School, Ikeja"  # Class attribute (shared)
    total_enrolled = 0

    def __init__(self, name, form_class, scores=None):
        self.name = name                      # Instance attribute (unique)
        self.form_class = form_class
        self.scores = list(scores) if scores else []
        Student.total_enrolled += 1

    def add_score(self, mark):
        self.scores.append(mark)

    def average(self):
        return round(sum(self.scores) / len(self.scores), 1) if self.scores else 0.0

ada = Student("Adaeze Nwosu", "SS2", [84, 91])
tunde = Student("Tunde Bakare", "SS2", [76])
tunde.add_score(88)

print(ada.name, "avg:", ada.average(), "| School:", ada.school_name)
print(tunde.name, "avg:", tunde.average(), "| Scores:", tunde.scores)
print("Total enrolled via blueprint:", Student.total_enrolled)`,
    predict: {
      prompt: 'If you write `tags = []` directly inside `class Student:` instead of `self.tags = []` inside `__init__`, what happens when `ada.tags.append("Prefect")` runs?',
      options: [
        'Every Student object shares the same `tags` list, so `tunde.tags` becomes `["Prefect"]` too',
        'Only `ada` gets `"Prefect"` because Python copies class lists automatically',
        'Python raises an AttributeError on `ada.tags`',
        'Each object keeps a separate empty list by default',
      ],
      correctIndex: 0,
      explanation:
        'A list assigned at class level belongs to the blueprint itself! Mutating it with `.append()` changes that single shared list for all instances. Always create per-object lists inside `__init__` on `self`.',
    },
    realLifeUses: [
      {
        context: 'School Portals',
        title: 'Modelling learners, teachers, and report cards',
        description:
          'One `Student` blueprint stamps out hundreds of learners, each keeping its own name, subjects, and grades.',
      },
      {
        context: 'Shared Constants vs Per-Object Data',
        title: 'Putting shared school names at class level',
        description:
          'Class attributes hold values shared by all objects (such as `school_name`), while `self` stores unique state.',
      },
      {
        context: 'Clean Behaviour Bundling',
        title: 'Keeping `.average()` alongside `.scores`',
        description:
          'Methods bind data and actions together so callers never have to pass loose dictionaries around.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m14-m1',
        title: 'Mutable class attribute shared by every instance',
        badCode: `class Classroom:\n    roster = []  # Shared across ALL classrooms!\n\na = Classroom()\nb = Classroom()\na.roster.append("Amaka")\nprint("Class B roster:", b.roster)`,
        errorLabel: 'Shared State Trap',
        explanation:
          'Because `roster = []` sits at class scope, `a.roster` and `b.roster` point to the exact same list! Initialise `self.roster = []` inside `__init__`.',
        fixedCode: `class Classroom:\n    def __init__(self):\n        self.roster = []  # Fresh list per instance\n\na = Classroom()\nb = Classroom()\na.roster.append("Amaka")\nprint("Class A:", a.roster, "| Class B:", b.roster)`,
      },
      {
        id: 'p2-m14-m2',
        title: 'Forgetting self as the first method parameter',
        badCode: `class Ticket:\n    def __init__(self, owner):\n        self.owner = owner\n    def show():\n        print("Ticket")\n\nt = Ticket("Sadiq")\nt.show()`,
        errorLabel: 'TypeError (missing self)',
        explanation:
          'Calling `t.show()` automatically passes `t` as the first argument (`self`). If `def show():` forgets `self`, Python raises `TypeError`.',
        fixedCode: `class Ticket:\n    def __init__(self, owner):\n        self.owner = owner\n    def show(self):\n        print("Ticket for:", self.owner)\n\nt = Ticket("Sadiq")\nt.show()`,
      },
    ],
    conceptsCounted: ['class-blueprint', 'init-and-self', 'class-vs-instance-attrs'],
  },
  {
    id: 'p2-m14-2',
    moduleId: 'p2-m14-classes-objects',
    number: '2.14b',
    title: 'Dunder Methods, Encapsulation & @property Gates',
    subtitle: 'Customising str(), len(), ==, <, and + while protecting sensitive attributes behind _protected, __private, and @property setters',
    scenarioTitle: 'Wema Pocket BankAccount Vault',
    sceneType: 'p2-oop-dunder',
    refresherLinks: [
      { label: 'Decorators & Wrappers', moduleId: 'p2-m08-closures-decorators' },
    ],
    starterCode: `class BankAccount:
    def __init__(self, owner, balance_ngn):
        self.owner = owner
        self._branch = "Yaba Main"      # _protected: internal convention
        self.__balance = balance_ngn    # __private: name-mangled vault!

    @property
    def balance(self):
        return self.__balance

    @balance.setter
    def balance(self, amount):
        if amount < 0:
            raise ValueError("Balance cannot be negative!")
        self.__balance = amount

    def __str__(self):
        return f"{self.owner} (₦{self.__balance:,})"

    def __eq__(self, other):
        return self.__balance == other.__balance

    def __lt__(self, other):
        return self.__balance < other.__balance

    def __add__(self, other):
        return BankAccount(f"{self.owner}+{other.owner}", self.__balance + other.__balance)

kemi = BankAccount("Kemi", 15000)
emeka = BankAccount("Emeka", 22500)
joint = kemi + emeka
print("Human view:", joint)
print("Kemi < Emeka?", kemi < emeka, "| Same?", kemi == emeka)
print("Sorted:", [str(a) for a in sorted([emeka, kemi])])`,
    predict: {
      prompt: 'After `kemi = BankAccount("Kemi", 15000)`, what happens if outside code tries to read `kemi.__balance` directly?',
      options: [
        'Python raises AttributeError because `__balance` was name-mangled to `_BankAccount__balance`',
        'It returns `15000` normally just like `kemi.owner`',
        'It automatically calls the `@property` `balance` method',
        'It resets `__balance` to `0`',
      ],
      correctIndex: 0,
      explanation:
        'Attributes starting with double underscore (not ending in `__`) are mangled to `_ClassName__attr` to prevent accidental access or clashes. Expose safe read/write rules using `@property` and `@balance.setter`.',
    },
    realLifeUses: [
      {
        context: 'Fintech & Wallets',
        title: 'Guarding account balances with @property setters',
        description:
          'Keep `self.__balance` private inside the class and check `amount >= 0` in `@balance.setter` before updating.',
      },
      {
        context: 'Clean Printing & Debugging',
        title: 'Implementing __str__ and __repr__',
        description:
          '`__str__` formats friendly text for `print(account)`, while `__repr__` gives unambiguous developer output.',
      },
      {
        context: 'Natural Operators on Objects',
        title: 'Enabling ==, <, len(), and + with dunder methods',
        description:
          'Defining `__lt__` lets `sorted(accounts)` rank accounts by balance; `__len__` makes `len(cart)` work naturally.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m14-m3',
        title: 'Assigning to a read-only @property without a setter',
        badCode: `class Wallet:\n    def __init__(self, naira):\n        self.__naira = naira\n    @property\n    def naira(self):\n        return self.__naira\n\nw = Wallet(5000)\nw.naira = 9000  # No @naira.setter defined!`,
        errorLabel: 'AttributeError (read-only property)',
        explanation:
          'A `@property` with only a getter is read-only! Add `@naira.setter` if callers are allowed to assign `w.naira = ...`.',
        fixedCode: `class Wallet:\n    def __init__(self, naira):\n        self.__naira = naira\n    @property\n    def naira(self):\n        return self.__naira\n    @naira.setter\n    def naira(self, value):\n        if value < 0:\n            raise ValueError("Must be >= 0")\n        self.__naira = value\n\nw = Wallet(5000)\nw.naira = 9000\nprint("Updated wallet:", w.naira)`,
      },
      {
        id: 'p2-m14-m4',
        title: 'Infinite recursion inside a @property setter',
        badCode: `class Item:\n    def __init__(self, price):\n        self._price = price\n    @property\n    def price(self):\n        return self._price\n    @price.setter\n    def price(self, val):\n        self.price = val  # Calls setter forever -> RecursionError!\n\nx = Item(100)\nx.price = 200`,
        errorLabel: 'RecursionError',
        explanation:
          'Assigning `self.price = val` inside the `price` setter triggers the setter again! Always write to the backing field `self._price = val`.',
        fixedCode: `class Item:\n    def __init__(self, price):\n        self._price = price\n    @property\n    def price(self):\n        return self._price\n    @price.setter\n    def price(self, val):\n        self._price = max(0, val)\n\nx = Item(100)\nx.price = 200\nprint("Fixed price:", x.price)`,
      },
    ],
    conceptsCounted: ['dunder-methods', 'encapsulation-mangling', 'property-setter'],
  },
  {
    id: 'p2-m14-3',
    moduleId: 'p2-m14-classes-objects',
    number: '2.14c',
    title: 'Inheritance, super(), Polymorphism, Classmethods & MRO',
    subtitle: 'Extending parent classes cleanly with super(), factory @classmethods, @staticmethods, isinstance(), and method resolution order',
    scenarioTitle: 'School Staff, Student & MRO Tree',
    sceneType: 'p2-oop-inheritance',
    refresherLinks: [
      { label: 'Functions & Scope Rules', moduleId: 'p2-m03-functions' },
      { label: 'Type Checking with isinstance', moduleId: 'p2-m09-type-errors' },
    ],
    starterCode: `class SchoolMember:
    def __init__(self, name):
        self.name = name

    def role_badge(self):
        return f"Member: {self.name}"

class Student(SchoolMember):
    def __init__(self, name, grade):
        super().__init__(name)  # Run parent constructor first
        self.grade = grade

    def role_badge(self):
        return f"Student: {self.name} ({self.grade})"

    @classmethod
    def from_record(cls, text):
        name, grade = text.split(",")
        return cls(name.strip(), grade.strip())

    @staticmethod
    def is_passing(score):
        return score >= 50

class Prefect(Student):
    def __init__(self, name, grade, duty):
        super().__init__(name, grade)
        self.duty = duty

ada = Student.from_record("Adaeze, SS2")
chinedu = Prefect("Chinedu", "SS3", "Library Prefect")

# Polymorphism: both respond cleanly to role_badge()
for person in [ada, chinedu]:
    print(person.role_badge())

print("isinstance(chinedu, SchoolMember):", isinstance(chinedu, SchoolMember))
print("issubclass(Prefect, Student):", issubclass(Prefect, Student))
print("Passing 64?", Student.is_passing(64))
print("MRO:", [c.__name__ for c in Prefect.mro()])`,
    predict: {
      prompt: 'When `chinedu.role_badge()` runs on `Prefect` (which does NOT override `role_badge()`), where does Python find it?',
      options: [
        'It walks `Prefect` -> `Student` -> stops at `Student.role_badge()`',
        'It skips `Student` and uses `SchoolMember.role_badge()`',
        'It calls both `Student.role_badge()` and `SchoolMember.role_badge()` automatically',
        'It raises an AttributeError because `Prefect` did not define `role_badge`',
      ],
      correctIndex: 0,
      explanation:
        'Python follows Method Resolution Order (MRO) from most specific child (`Prefect`) up to parent (`Student`, then `SchoolMember`, then `object`), stopping at the first match!',
    },
    realLifeUses: [
      {
        context: 'Game & App Entities',
        title: 'Sharing common logic in base classes (polymorphism)',
        description:
          '`Hero`, `Merchant`, and `Guard` inherit `.move()` from `Character` while each overriding `.speak()`.',
      },
      {
        context: 'Alternative Constructors',
        title: 'Building objects from CSV or JSON strings with @classmethod',
        description:
          '`@classmethod def from_record(cls, line)` lets subclasses call `.from_record()` and receive the right subclass back.',
      },
      {
        context: 'Utility Helpers',
        title: 'Grouping pure helpers inside a class via @staticmethod',
        description:
          '`@staticmethod def is_passing(score)` belongs conceptually with `Student` without needing `self` or `cls`.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m14-m5',
        title: 'Overriding __init__ without calling super().__init__()',
        badCode: `class Person:\n    def __init__(self, name):\n        self.name = name\n\nclass Teacher(Person):\n    def __init__(self, name, subject):\n        # Forgot super().__init__(name)!\n        self.subject = subject\n\nt = Teacher("Mrs Bello", "Maths")\nprint(t.name)`,
        errorLabel: 'AttributeError (missing parent attr)',
        explanation:
          'When a child defines `__init__`, it completely replaces the parent `__init__` unless you call `super().__init__(...)` inside it.',
        fixedCode: `class Person:\n    def __init__(self, name):\n        self.name = name\n\nclass Teacher(Person):\n    def __init__(self, name, subject):\n        super().__init__(name)\n        self.subject = subject\n\nt = Teacher("Mrs Bello", "Maths")\nprint(t.name, "teaches", t.subject)`,
      },
      {
        id: 'p2-m14-m6',
        title: 'Using @staticmethod when you need cls (breaks subclasses)',
        badCode: `class Base:\n    def __init__(self, val):\n        self.val = val\n    @staticmethod\n    def make_zero():\n        return Base(0)  # Hardcodes Base instead of cls!\n\nclass Child(Base):\n    pass\n\nc = Child.make_zero()\nprint("Is Child?", isinstance(c, Child))`,
        errorLabel: 'Wrong Subclass Type',
        explanation:
          'Hardcoding `Base(0)` inside a `@staticmethod` always creates `Base`. Use `@classmethod` (`def make_zero(cls): return cls(0)`) so `Child.make_zero()` returns a `Child`!',
        fixedCode: `class Base:\n    def __init__(self, val):\n        self.val = val\n    @classmethod\n    def make_zero(cls):\n        return cls(0)\n\nclass Child(Base):\n    pass\n\nc = Child.make_zero()\nprint("Is Child?", isinstance(c, Child))`,
      },
    ],
    conceptsCounted: ['inheritance-super', 'polymorphism-classmethod', 'mro-isinstance'],
  },
  {
    id: 'p2-m14-4',
    moduleId: 'p2-m14-classes-objects',
    number: '2.14d',
    title: 'Composition (has-a vs is-a) & @dataclass',
    subtitle: 'Choosing composition over tangled inheritance, cutting boilerplate with @dataclass, and dodging constructor bugs',
    scenarioTitle: 'School Library Shelf & Dataclass Catalogue',
    sceneType: 'p2-oop-composition',
    refresherLinks: [
      { label: 'Lists & Collections', moduleId: 'module-d3' },
    ],
    starterCode: `from dataclasses import dataclass

@dataclass
class Book:
    title: str
    author: str
    copies: int = 1

class LibraryShelf:
    # Composition: a LibraryShelf HAS-A list of Book objects (not IS-A Book!)
    def __init__(self, section):
        self.section = section
        self.books = []

    def add_book(self, book):
        self.books.append(book)

    def __len__(self):
        return sum(b.copies for b in self.books)

    def find_by_author(self, author):
        return [b.title for b in self.books if author.lower() in b.author.lower()]

b1 = Book("Things Fall Apart", "Chinua Achebe", 4)
b2 = Book("Half of a Yellow Sun", "Chimamanda Adichie", 3)
b3 = Book("Things Fall Apart", "Chinua Achebe", 4)

shelf = LibraryShelf("African Literature")
shelf.add_book(b1)
shelf.add_book(b2)

print("Dataclass repr:", b1)
print("Same book fields (b1 == b3)?", b1 == b3)
print("Total copies on shelf (len):", len(shelf))
print("Achebe titles:", shelf.find_by_author("achebe"))`,
    predict: {
      prompt: 'Why should `LibraryShelf` contain `self.books = []` (composition: has-a) instead of writing `class LibraryShelf(Book):` (inheritance: is-a)?',
      options: [
        'A shelf is NOT a type of book — it HOLDS books, so storing a list of `Book` objects keeps each class focused and clean',
        'Python forbids classes from inheriting more than two attributes',
        '`class LibraryShelf(Book)` cannot have a list attribute',
        'Composition automatically saves every object to disk',
      ],
      correctIndex: 0,
      explanation:
        'Ask: "Is X a kind of Y?" (`Student` IS-A `SchoolMember` -> inheritance) vs "Does X have Y?" (`LibraryShelf` HAS-A `Book` collection -> composition). Favour composition when parts plug together.',
    },
    realLifeUses: [
      {
        context: 'Clean Data Models',
        title: 'Using @dataclass for DTOs and game items',
        description:
          '`@dataclass` automatically generates `__init__`, clean `__repr__`, and field-by-field `==` without boilerplate.',
      },
      {
        context: 'Modular Game Architecture',
        title: 'Composing Trader + Inventory + Wallet objects',
        description:
          'A `Trader` has an `Inventory` and a `Wallet`, letting each subsystem be tested and upgraded independently.',
      },
      {
        context: 'Avoiding Deep Hierarchies',
        title: 'Preferring shallow inheritance + composition',
        description:
          'Deep 5-level inheritance trees become brittle; small composable components stay easy to reason about.',
      },
    ],
    commonMistakes: [
      {
        id: 'p2-m14-m7',
        title: 'Missing required __init__ arguments when creating an object',
        badCode: `class Hero:\n    def __init__(self, name, health):\n        self.name = name\n        self.health = health\n\n# Forgot to pass health!\nh = Hero("Amara")`,
        errorLabel: 'TypeError (missing argument)',
        explanation:
          'Every parameter in `__init__` (except `self` and ones with `= default`) must be supplied when calling `Hero(...)`.',
        fixedCode: `class Hero:\n    def __init__(self, name, health=100):\n        self.name = name\n        self.health = health\n\nh = Hero("Amara")\nprint(h.name, "HP:", h.health)`,
      },
      {
        id: 'p2-m14-m8',
        title: 'Inheriting when composition ("has-a") fits better',
        badCode: `class Engine:\n    def __init__(self, horsepower):\n        self.horsepower = horsepower\n\n# A Car IS NOT an Engine!\nclass Car(Engine):\n    pass\n\nc = Car(120)\nprint("Is Car an Engine?", isinstance(c, Engine))`,
        errorLabel: 'Design Smell (is-a vs has-a)',
        explanation:
          'A car *has* an engine; it *is not* an engine! Store `self.engine = Engine(horsepower)` inside `Car.__init__` instead.',
        fixedCode: `class Engine:\n    def __init__(self, horsepower):\n        self.horsepower = horsepower\n\nclass Car:\n    def __init__(self, model, horsepower):\n        self.model = model\n        self.engine = Engine(horsepower)\n\nc = Car("Innoson IVM", 140)\nprint(c.model, "HP:", c.engine.horsepower)`,
      },
    ],
    conceptsCounted: ['composition-has-a', 'dataclass-boilerplate', 'oop-design-traps'],
  },
];
