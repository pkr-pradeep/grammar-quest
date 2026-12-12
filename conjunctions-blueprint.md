# Grammar Quest — Phase 1 Curriculum & Learning Design Blueprint
## Lesson: Conjunctions

**Catalogue Topic ID:** `topic-conjunctions`  
**Lesson Group:** Connectors & Prepositions (`cat-connectors`)  
**Curriculum Policy:** Independent English grammar curriculum (no student-facing class, board, or mission labels)  
**Phase Status:** Phase 1 — Curriculum Design & Content Architecture *(Implementation deferred pending approval)*

---

## 1. Curriculum Sources Reviewed & Verification Notes *(Internal Metadata Only)*

This blueprint was designed by inspecting the existing Grammar Quest codebase and curriculum documentation (`src/content/curriculumCatalog.ts`, `src/content/lessons/lessonRegistry.ts`, `src/content/assessments/assessmentRegistry.ts`, `src/schemas/grammarEngine.schema.ts`, `src/schemas/lesson.schema.ts`, `src/schemas/assessment.schema.ts`, `src/features/grammar-engine/components/WordLaboratory.tsx`, `src/features/grammar-engine/components/IndependentPracticeStage.tsx`, `src/features/missions/TopicExplorer.tsx`, `curriculum-source-map.json`, `curriculum-overview.md`, `content-gaps.md`, `mvp-learning-sequence.md`, `prepositions-blueprint.md`, and `sentence-types-clause-patterns-blueprint.md`).

> **Source Inspection Transparency Note:** The raw `.pdf` textbook files are not mounted inside the current runtime workspace container. All textbook titles, chapter titles, book page ranges, PDF page offsets, and verified notes below come strictly from `curriculum-source-map.json`, `curriculum-overview.md`, and `content-gaps.md`. No unverified sub-section headings, page-by-page splits, or textbook examples have been invented.
>
> **Independent Curriculum Policy:** In accordance with Grammar Quest's product direction, textbook citations, grade tags, and board names remain strictly in internal metadata (`sourceReferences` / Section 1). Student-facing screens, lesson titles, topic names, explanations, and exercises never display academic class numbers, education board names, or `"Mission"` labels.

### 1.1 Verified Source Textbook Coverage

| Source Textbook *(Internal Only)* | Authority / Edition | Verified Chapters & Exact Pages | Verified Coverage & Terminology Notes |
| :--- | :--- | :--- | :--- |
| **Punjab PSEB — *A Practice Book of ENGLISH GRAMMAR & COMPOSITION (GRAMMAR IN USE) for Class IX*** (`pseb-grammar-in-use-9`) | Punjab School Education Board (PSEB)<br>Ed. 2021–22 *(No Class X book supplied)* | • **Chapter 4: Conjunctions** (Book pp. **41–52** / PDF pp. **47–58**)<br>• *(Cross-refs)* **Ch. 5: Simple and Complex Sentences** (pp. 53–60), **Ch. 9: Tenses (Concord and Sequence)** (pp. 94–104) | • Dedicated 12-page chapter covering **Co-ordinating, Subordinating, and Correlative conjunctions**.<br>• Includes an explicit `If` conditionals table on page 43.<br>• Paired directly with Chapter 5 (*Simple and Complex Sentences*). |
| **Assam SEBA — *A NEW METHOD English Grammar For Class IX & X*** (`assam-new-method-9-10`) | Board of Secondary Education, Assam (SEBA)<br>11th Ed. 2023 *(Combined IX–X)* | • **Chapter 12: Conjunctives and Relatives** (Book pp. **194–204** / PDF pp. **203–213**)<br>• *(Cross-refs)* **Ch. 1 L7–L8: Complex & Compound Sentences** (pp. 10–12), **Ch. 1 L9: Conditionals** (pp. 16–17), **Ch. 7: Clauses** (pp. 102–112), **Ch. 16: Transformation** (pp. 260–281) | • Dedicated 11-page chapter titled **Conjunctives and Relatives** covering coordinating links, correlative pairs, and relative clause connectors.<br>• Tested in Exercise A item 10 (p. 201: *"Bread and butter is/are..."* concordance intersection). |
| **Odisha BSE — *Learn and Practise Grammar Class - X*** (`odisha-learn-practise-10`) | Board of Secondary Education, Odisha<br>New Ed. 2013, 2019 | • **Chapter 2: Types of Sentences** (Book pp. **13–22** / PDF pp. **19–28**)<br>• **Chapter 7: Noun Clauses and Relative Clauses** (pp. 71–81)<br>• **Chapter 8: Adverb Clauses** (pp. 82–95 / PDF pp. **88–95**) | • Odisha distributes conjunction systems across clause formation and sentence type chapters rather than a standalone chapter.<br>• Covers coordinating conjunctions in compound sentences (Ch. 2) and subordinating conjunctions in adverb clauses and conditionals (Ch. 8). |
| **Odisha BSE — *LEARN AND PRACTISE GRAMMAR CLASS - IX*** (`odisha-learn-practise-9`) | Board of Secondary Education, Odisha<br>New Ed. 2012, 2019 | • **Chapter 1 Sec. D: Types of Sentences** (Book pp. **23–26** / PDF pp. **29–32**)<br>• *(Cross-ref)* **Ch. 12: The Predicate Phrase** (`S+V+A`, pp. 141–146) | • Introduces sentence types and basic clause conjunction recognition at Class 9 foundation level, paving the way for complex subordination in Class 10. |

---

## 2. Learning Scope & Boundary Decisions

### 2.1 Existing Architecture & Ready-Lesson Context
In `src/content/curriculumCatalog.ts`, **Conjunctions** exists as `topic-conjunctions` inside the **`Connectors & Prepositions`** group (`cat-connectors`), paired directly with `Prepositions` (`topic-prepositions`).

### 2.2 Explicit Scope Boundaries with Other Lessons

| Adjacent Grammar Lesson | Status in App | Boundary Decision for *Conjunctions* |
| :--- | :--- | :--- |
| **Subject and Predicate** (`topic-subject-predicate`) & **Sentence Types & Clause Patterns** (`topic-sentence-types`) | `Already available` | Assumes basic understanding of independent vs dependent clauses and Reuses clause pattern notation (`SV`, `SVO`, `SVOC`) without re-teaching basic clause recognition from scratch. |
| **Prepositions** (`topic-prepositions`) | Co-developed lesson (`topic-prepositions`) | Clarifies the critical boundary test: words like **`before, after, until, since, for`** act as **Prepositions** before a **noun/noun phrase** (*"before lunch"*), and as **Conjunctions** before a **clause with a finite verb** (*"before the bell rang"*). |
| **Tenses: Time and Verb Forms** (`topic-tenses`) & **Conditionals** (`topic-conditionals`) | `Already available` / Upcoming | Connects subordinating conjunctions of time and condition (`if, unless, when, until, as soon as`) directly to tense sequence rules in conditional clauses. |
| **Subject–Verb Agreement** (`topic-sva`) | `Already available` | Re-links compound subjects joined by coordinating conjunctions (`and` vs *singular single idea* like *"Bread and butter"* vs `or / neither...nor`). |
| **Noun, Relative & Adverb Clauses** (`topic-clauses`) | Upcoming | Serves as the foundational bridge: shows how coordinating conjunctions link equal clauses (Compound) and subordinating conjunctions introduce dependent clauses (Complex). |

---

## 3. Prerequisite Concepts & Readiness Status

| Prerequisite Concept | Source Lesson in Grammar Quest | Availability Status | How This Lesson Handles It |
| :--- | :--- | :--- | :--- |
| **1. Finite Verbs vs Non-Finite Verb Forms** | *Sentence Types & Clause Patterns* (`topic-sentence-types`) | **Already available** | Activated in Topic 1 to distinguish coordinating clauses (two finite verbs) from prepositional phrases (no finite verb). |
| **2. Independent (Principal) vs Dependent (Subordinate) Clauses** | *Sentence Types & Clause Patterns* (`topic-sentence-types`) | **Already available** | Used in Topic 2 to show how subordinating conjunctions attach a dependent clause to a main clause. |
| **3. Prepositions vs Conjunctions Boundary Test** | *Prepositions* (`topic-prepositions`) | Co-developed | Dedicated comparison box in Topic 1 reviewing words that function as both prepositions and conjunctions depending on whether they precede a noun phrase or a clause. |
| **4. Subject–Verb Agreement in Compound Subjects** | *Subject–Verb Agreement* (`topic-sva`) | **Already available** | Reinforced in Topic 3 when coordinating conjunctions (`and`, `or`, `nor`) combine subjects. |

---

## 4. Proposed Topic Structure & Teaching Sequence (6 Scaffolded Topics)

Instead of presenting a flat dictionary list of conjunctions, the lesson progresses from basic word/phrase joiners to clause-linking mechanics and complex sentence architecture.

| Order | Topic Title | Difficulty Level | Core Focus |
| :---: | :--- | :--- | :--- |
| **1** | **Role of Conjunctions & Preposition vs Conjunction Boundary** | `Beginner` | What conjunctions link (words, phrases, clauses), coordinating equal partners, and the crucial boundary test (`before/after/since` + noun vs clause). |
| **2** | **Coordinating Conjunctions (`and, but, or, so, yet, for, nor`)** | `Beginner` → `Intermediate` | Joining independent clauses to form compound sentences, semantic shades of coordination (addition, contrast, choice, result, exception, reason, negative addition). |
| **3** | **Correlative Conjunction Pairs (`either...or, neither...nor, not only...but also, both...and, whether...or`)** | `Intermediate` | Balanced paired connectors, parallel structure requirements, and subject-verb agreement rules when joining subjects. |
| **4** | **Subordinating Conjunctions of Time, Place, Reason & Purpose (`because, since, as, when, while, where, that`)** | `Intermediate` | Introducing dependent clauses, expressing cause/effect, timeline synchronisation, and clause placement (front vs middle position with comma rules). |
| **5** | **Subordinating Conjunctions of Condition, Concession & Comparison (`if, unless, although, though, whereas, than`)** | `Intermediate` → `Advanced` | Conditional logic (`if/unless`), contrastive concession (`although/though`), and proportional comparison. |
| **6** | **Punctuation, Comma Rules, Common Errors & Advanced Synthesis** | `Advanced` | Comma placement before coordinating conjunctions in compound sentences, avoiding double conjunction errors (*"Although it rained, but we went"*), and error spotting. |

---

## 5. Topic-by-Topic Learning Design

All examples adhere to Grammar Quest's Indian school, science, nature, heritage, and **Healthy Food & Lifestyle** guidelines.

---

### Topic 1: Role of Conjunctions & Preposition vs Conjunction Boundary (`Beginner`)
- **Learning Objective:**
  - *Understand:* A conjunction is a connecting word that joins words, phrases, or clauses.
  - *Differentiate:* Recognise when words like `before, after, since, until, for` act as prepositions (followed by a noun phrase) versus conjunctions (followed by a clause containing a finite verb).
- **Explanation Required:**
  - Define conjunctions as grammar bridges (*"The word conjunction comes from Latin *conjungere* — to join together"*).
  - Show 3 levels of joining:
    1. Words: *"Fresh apples **and** ripe bananas"*
    2. Phrases: *"In the morning **or** in the evening"*
    3. Clauses: *"The bell rang, **and** the students entered the lab"*
  - **The Preposition vs Conjunction Boundary Test:**
    - *"After **morning assembly** [Noun Phrase]*" -> **Preposition**
    - *"After **morning assembly ended** [Subject + Finite Verb]*" -> **Conjunction**
- **Proposed Teaching & Activity Alignment:**
  - *Visual Focus:* Highlight conjunction token (`Yellow` / connector tone) with bridge arcs.
  - *WordLab Task:* `identify-group` + `missing-words` — Spot the conjunction and classify whether the trailing unit is a noun phrase or a finite clause.

---

### Topic 2: Coordinating Conjunctions (`and, but, or, so, yet, for, nor`) (`Beginner` → `Intermediate`)
- **Learning Objective:**
  - Master the 7 coordinating conjunctions (FANBOYS minus 'n' + 'and') and their exact logical functions in compound sentences.
- **Explanation Required:**
  - **AND**: Addition (*"The school garden grows tomatoes, **and** the students harvest them"*).
  - **BUT / YET**: Contrast / Surprise (*"The soil was dry, **but** the monsoon revived the crops"* / *"The test was difficult, **yet** she scored full marks"*).
  - **OR**: Choice / Alternative (*"Drink fresh coconut water, **or** have a glass of buttermilk"*).
  - **SO**: Result / Consequence (*"The sun set early, **so** we returned from the playground"*).
  - **FOR**: Reason / Explanation (*formal; *"The hikers rested, **for** they were exhausted"*).
  - **NOR**: Negative addition (*formal; *"He did not eat sweets, **nor** did he drink cold beverages"*).
- **Proposed Teaching & Activity Alignment:**
  - *WordLab Task:* `sentence-construction` & `missing-words` — Choose the correct coordinating conjunction to link two independent clauses based on logic.

---

### Topic 3: Correlative Conjunction Pairs (`either...or, neither...nor, not only...but also, both...and`) (`Intermediate`)
- **Learning Objective:**
  - Construct balanced sentences using correlative pairs and apply parallel structure and subject-verb agreement rules.
- **Explanation Required:**
  - Correlative conjunctions work as a **two-part team**:
    - **Both...and**: *"**Both** the science teacher **and** the students observed the eclipse."* (Plural verb)
    - **Either...or**: *"**Either** fresh fruit **or** warm milk is served."* (Verb agrees with nearest subject)
    - **Neither...nor**: *"**Neither** the textbook **nor** the class notes were left behind."*
    - **Not only...but also**: *"**Not only** did they clean the lab, **but** they **also** replanted the herbs."*
  - **Parallel Structure Rule:** The words immediately following both parts must match in grammatical form (*"He likes **not only** *reading* **but also** *writing*"* — noun/gerund matches noun/gerund).
- **Proposed Teaching & Activity Alignment:**
  - *WordLab Task:* `word-replacement` & `error-identification` — Spot and fix broken parallel structures or agreement errors in correlative sentences.

---

### Topic 4: Subordinating Conjunctions of Time, Place, Reason & Purpose (`Intermediate`)
- **Learning Objective:**
  - Introduce dependent clauses using subordinating conjunctions and understand clause order and comma rules.
- **Explanation Required:**
  - Subordinating conjunctions connect a **dependent (subordinate) clause** to an **independent (main) clause**.
  - Categories:
    - **Time:** `when, while, before, after, since, until, as soon as` (*"Water the plants **when** the soil dries out"*).
    - **Reason / Cause:** `because, since, as` (*"**Because** healthy food nourishes the body, we include green vegetables daily"*).
    - **Place:** `where, wherever` (*"Plant the saplings **where** sunlight reaches directly"*).
  - **Comma Rule:** When the dependent clause comes *first*, separate it with a comma (*"Because the bell rang, we entered"*). When it comes *second*, no comma is needed (*"We entered because the bell rang"*).
- **Proposed Teaching & Activity Alignment:**
  - *WordLab Task:* `categorise` & `sentence-construction` — Sort subordinating conjunctions by category and reorder clause halves with correct punctuation.

---

### Topic 5: Subordinating Conjunctions of Condition, Concession & Comparison (`Intermediate` → `Advanced`)
- **Learning Objective:**
  - Master conditional (`if, unless`), concessive (`although, though`), and comparative (`than, as...as`) conjunctions.
- **Explanation Required:**
  - **Condition:** `if` (positive condition), `unless` (meaning *if not*; *"**Unless** you water the seeds, they will not sprout"*).
  - **Concession (Contrast):** `although, though, even though` (*"**Although** the slope was steep, the hikers reached the summit"*).
  - **Comparison:** `than, as...as` (*"Regular exercise is more beneficial **than** sitting indoors all day"*).
- **Proposed Teaching & Activity Alignment:**
  - *WordLab Task:* `error-identification` & `word-replacement` — Spot double conjunction traps (*"Although it rained, but..."* is incorrect; choose either *Although* or *but*, never both).

---

### Topic 6: Punctuation, Comma Rules, Common Errors & Advanced Synthesis (`Advanced`)
- **Learning Objective:**
  - Review punctuation standards for compound and complex sentences, eliminate double connectors, and pass a comprehensive Conjunctions Challenge.
- **Explanation Required:**
  - Review 3 major error traps:
    1. *Double Conjunctions:* *"Although she was tired, **but** she finished her homework."* (Incorrect — remove *but*).
    2. *Comma Splice with Conjunction:* *"We went to the garden, **and** we picked fresh lemons."* (Correct comma placement before coordinating conjunction in longer clauses).
    3. *Correlative Mismatch:* mismatched grammar after *either/or*.
- **Proposed Teaching & Activity Alignment:**
  - *Independent Practice / Test:* Comprehensive multi-activity assessment covering recognition, coordination, correlation, subordination, and error correction.

---

## 6. Assessment & Progress Tracking Architecture

Conjunction mastery is tracked across three evaluation layers:
1. **Guided Activity Checkpoints (Activities A–F):** Token identification, preposition vs conjunction boundary sorting, coordinating vs subordinating classification, and error spotting.
2. **Independent Practice Stage:** Multi-sentence construction and connector replacement labs.
3. **Formal Assessment Unit:** 10-item standard quiz covering conjunction identification, correlative pairing agreement, subordinate clause placement, and punctuation correction.
