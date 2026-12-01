# CareerMatch – System Architecture Document (SAD)

**Application:** CareerMatch – Resume & Job Compatibility Analyzer  
**Architecture Style:** 100% Client-Side Single-Page Application (SPA)  
**Source Root:** `src/` (React 19, Vite 8, Tailwind CSS 4)  

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Technology Stack](#2-technology-stack)
3. [High-Level System Architecture](#3-high-level-system-architecture)
4. [Architectural Layers](#4-architectural-layers)
5. [Detailed Data Flow Architecture](#5-detailed-data-flow-architecture)
6. [Internal Module Architecture](#6-internal-module-architecture)
7. [Data Models and Data Structures](#7-data-models-and-data-structures)
8. [Component Interaction Architecture](#8-component-interaction-architecture)
9. [State Management Architecture](#9-state-management-architecture)
10. [Security and Privacy Architecture](#10-security-and-privacy-architecture)
11. [Error Handling and Edge Cases](#11-error-handling-and-edge-cases)
12. [Performance Architecture](#12-performance-architecture)
13. [Deployment Architecture](#13-deployment-architecture)
14. [Limitations, Codebase Observations, and Future Scalability](#14-limitations-codebase-observations-and-future-scalability)

---

## 1. System Overview

### 1.1 Purpose & Problem Solved
**CareerMatch** is a browser-native Resume–Job Match Checker designed to help job applicants objectively evaluate how well their resume skills align with a target job description before submitting an application.

Manual comparison between a multi-page resume and a long job description is error-prone because:
- Technical skills appear under different aliases, abbreviations, or casings (`JS` vs. `JavaScript`, `ReactJS` vs. `React`, `Mongo DB` vs. `MongoDB`).
- Naive keyword counters confuse distinct skills (`Java` vs. `JavaScript`, `C` vs. `C++` / `CI/CD`) or strip critical symbols (`C++`, `C#`, `.NET`, `Node.js`).
- Unweighted keyword counts treat optional nice-to-have skills identically to mandatory core requirements.

### 1.2 Primary Objectives & Capabilities
Based on the implemented codebase, CareerMatch delivers:
1. **Multi-Format Resume Ingestion**: Drag-and-drop or file picker upload for `.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`, and `.txt` files, plus direct paste/edit text input (`ResumeUpload.jsx`, `textExtractor.js`, `imageOCR.js`).
2. **Job Description & Requirement Capture**: Structured capture of optional job title, optional company name, full job description text, explicit required skills, and explicit preferred skills (`JobDescriptionInput.jsx`).
3. **Technical-Symbol-Preserving Preprocessing**: Normalization of whitespace, unicode bullets, and punctuation while preserving `C++`, `C#`, `.NET`, `Node.js`, and `CI/CD` (`textPreprocessor.js`).
4. **Canonical Skill Extraction & Normalization**: Boundary-aware and phrase-aware matching across 104 canonical skills in 9 categories plus 4 compound expansions (`skillDictionary.js`, `skillNormalizer.js`, `skillExtractor.js`).
5. **Weighted Compatibility Scoring**: Contextual classification of job skills into Mandatory (`5×`), Preferred (`3×`), and Optional (`1×`) tiers, editable by the user before analysis (`scoreCalculator.js`).
6. **Prioritized Gap Ranking & Grounded Recommendations**: Priority ranking of missing skills and non-fabricated action items categorized into learning targets, skills to highlight, and project framing (`priorityCalculator.js`, `recommendationEngine.js`).
7. **Interactive Results Dashboard & Local History**: Visual circular score gauge, Recharts category breakdown chart, filterable missing skills, sortable skill breakdown table, and persistent browser history via `LocalStorage` (`AnalysisDashboard.jsx`, `HistorySection.jsx`, `useLocalStorage.js`).

### 1.3 Architectural Approach & Technical Boundaries
CareerMatch executes **entirely inside the user's browser**:
- **No backend server**, **no external database**, **no API keys**, and **no external AI API calls** exist in the application.
- **Why client-side architecture fits**:
  - Resumes contain personally identifiable information (PII); keeping document parsing (`pdfjs-dist`, `tesseract.js`) and skill matching local eliminates server-side PII retention and upload latency.
  - Deterministic rule- and dictionary-based matching executes in milliseconds on the client without API rate limits or inference cost.
  - Static asset distribution lowers hosting complexity to zero-backend static CDNs.
- **Boundaries**:
  - Skill recognition is bounded by the predefined 104-skill dictionary (`DEFAULT_SKILL_DICTIONARY`) plus manual user-entered skills; semantic inference (e.g., inferring `React` from `"built SPA components"` without naming React) is out of scope in this version.
  - Persistence is scoped per browser origin via `window.localStorage` (`careermatch_history_v1`), not synchronized across devices.

---

## 2. Technology Stack

Verified directly against `package.json` and active source imports:

| Dependency | Version (`package.json`) | Role in CareerMatch | Active Files |
| :--- | :--- | :--- | :--- |
| `react` / `react-dom` | `^19.3.1` | Component UI rendering, hooks (`useState`, `useMemo`, `useEffect`, `useRef`, `useCallback`) | `src/main.jsx`, `src/App.jsx`, all components/pages |
| `vite` | `^8.4.0` | ES module dev server, HMR, Rollup/Rolldown production bundler, `?url` worker asset bundling | `vite.config.js` |
| `@vitejs/plugin-react` | `^6.3.0` | React Fast Refresh and JSX transform in Vite | `vite.config.js` |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | Utility-first responsive CSS styling via `@import "tailwindcss";` | `src/index.css`, all UI components |
| `lucide-react` | `^1.85.0` | Vector UI icons across navigation, upload cards, badges, and dashboard | `Navbar.jsx`, `HeroSection.jsx`, `AnalysisDashboard.jsx`, etc. |
| `recharts` | `^3.11.3` | Responsive stacked `BarChart` comparing Matched vs. Missing skills per domain category | `src/components/AnalysisDashboard.jsx` |
| `pdfjs-dist` | `^6.5.438` | Lazy-loaded client-side PDF parser (`getDocument`, `getPage`, `getTextContent`) with bundled worker (`pdf.worker.min.mjs?url`) | `src/utils/textExtractor.js` |
| `tesseract.js` | `^7.0.0` | Lazy-loaded client-side WebAssembly OCR engine (`createWorker`, fallback `recognize`) for image resumes | `src/utils/imageOCR.js` |
| `oxlint` (dev) | `^1.94.0` | Fast static linting (`npm run lint`) | CLI tooling |
| Browser File API (Native) | Web Standard | `File.text()`, `File.arrayBuffer()`, `URL.createObjectURL()`, drag-and-drop `DataTransfer` | `ResumeUpload.jsx`, `FilePreview.jsx`, `textExtractor.js`, `imageOCR.js` |
| Browser LocalStorage (Native) | Web Standard | JSON persistence for up to 25 past analyses under key `careermatch_history_v1` | `src/hooks/useLocalStorage.js` |

> **Note on unused starter artifacts**: `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, and `src/assets/vite.svg` remain from initial Vite scaffolding and are not imported by the running application.

---

## 3. High-Level System Architecture

```mermaid
flowchart TB
    User["User (Browser Client)"]

    subgraph Browser["Browser Runtime Environment"]
        subgraph UI["Presentation & Orchestration (React 19 SPA)"]
            AppShell["App.jsx (Navigation & Active Analysis State)"]
            Navbar["Navbar & Footer"]
            HomePage["Home.jsx / HeroSection.jsx"]
            AnalysisPage["Analysis.jsx (Input & Live Skill Orchestrator)"]
            ResumeUI["ResumeUpload.jsx & FilePreview.jsx"]
            JobUI["JobDescriptionInput.jsx"]
            Dashboard["AnalysisDashboard.jsx (MatchScore, MatchedSkills, MissingSkills, SkillPriority, Recommendations, Recharts)"]
            HistoryPage["History.jsx / HistorySection.jsx"]
        end

        subgraph FileLayer["Client-Side File Processing Layer (Lazy-Loaded)"]
            TextExt["textExtractor.js (Validation & Router)"]
            PdfEngine["PDF.js (pdfjs-dist + pdf.worker.min.mjs)"]
            OcrEngine["imageOCR.js (Tesseract.js Worker)"]
            TxtReader["Native File.text()"]
        end

        subgraph AnalysisCore["Text & Skill Intelligence Engine (Pure ES6 Modules)"]
            Preproc["textPreprocessor.js"]
            Dict["skillDictionary.js (104 Skills, 9 Categories)"]
            Norm["skillNormalizer.js (Alias Resolution)"]
            SkillExt["skillExtractor.js (Boundary & Context Scanner)"]
            Matcher["matchingEngine.js (Set Comparison)"]
            Scorer["scoreCalculator.js (Weighted Formula)"]
            Prioritizer["priorityCalculator.js (Gap Ranking)"]
            RecEngine["recommendationEngine.js (Action Plan)"]
        end

        subgraph Storage["Persistence Layer"]
            Hook["useLocalStorage.js (useAnalysisHistory)"]
            LS[("Browser LocalStorage: careermatch_history_v1")]
        end
    end

    User -->|"Navigates / Clicks CTAs"| AppShell
    User -->|"Uploads PDF, Image, TXT or Pastes Text"| ResumeUI
    User -->|"Pastes JD & Optional Skills"| JobUI

    AppShell --> Navbar
    AppShell --> HomePage
    AppShell --> AnalysisPage
    AppShell --> HistoryPage

    AnalysisPage --> ResumeUI
    AnalysisPage --> JobUI
    AnalysisPage --> Dashboard

    ResumeUI -->|"File Object"| TextExt
    TextExt -->|".pdf"| PdfEngine
    TextExt -->|".png/.jpg/.webp"| OcrEngine
    TextExt -->|".txt"| TxtReader
    PdfEngine -->|"Extracted Text + Page Count"| AnalysisPage
    OcrEngine -->|"Recognized Text + Progress"| AnalysisPage
    TxtReader -->|"Plain Text"| AnalysisPage

    AnalysisPage -->|"Raw Resume & JD Text"| SkillExt
    SkillExt --> Preproc
    SkillExt --> Dict
    SkillExt --> Norm
    SkillExt -->|"Normalized Resume & Job Skills"| AnalysisPage

    AnalysisPage -->|"Trigger Analysis"| Matcher
    Matcher --> Norm
    Matcher -->|"Matched / Missing / Additional"| Scorer
    Matcher -->|"Missing Skills"| Prioritizer
    Scorer -->|"Score Summary"| RecEngine
    Prioritizer -->|"Ranked Missing Skills"| RecEngine
    RecEngine -->|"Recommendations"| AnalysisPage

    AnalysisPage -->|"onAnalysisComplete(record)"| AppShell
    AppShell -->|"saveAnalysis(record)"| Hook
    Hook <-->|"JSON Read/Write"| LS
    Hook -->|"History Records"| HistoryPage
    HistoryPage -->|"View Details"| AppShell
```

### Architectural Layer Responsibilities
1. **Presentation Layer**: Renders responsive SaaS UI views (`Home`, `Analysis`, `History`, `AnalysisDashboard`), collects files/text, renders progress bars, previews PDFs/images, and charts category coverage.
2. **Application / Orchestration Layer**: `App.jsx`, `Analysis.jsx`, and `useAnalysisHistory` coordinate routing between views, live skill preview updates via `useMemo`, user skill overrides, validation, pipeline execution, and history persistence.
3. **File Processing Layer**: Lazily loads `pdfjs-dist` and `tesseract.js` on demand to extract text from local files without blocking initial app load or uploading files externally.
4. **Text Processing & Skill Intelligence Layer**: Normalizes text while safeguarding technical punctuation, extracts skills with custom regex lookaround boundaries, maps aliases to canonical names, and infers requirement importance from JD section headers and line cues.
5. **Matching & Analysis Layer**: Performs set-based skill comparison, weighted scoring, priority ranking, and grounded recommendation generation.
6. **Data Persistence Layer**: Serializes text-only analysis summaries (never binaries) to `window.localStorage` with schema sanitization and quota-overflow trimming.

---

## 4. Architectural Layers

### A. Presentation Layer
Implemented across `src/pages/` and `src/components/`:
- **Navigation & Shell**:
  - `Navbar.jsx`: Renders the CareerMatch brand, desktop/mobile navigation (`Home`, `Analyze Resume`, `History` with live record count badge, `About`), local-privacy badge, and `Start Check` CTA.
  - `Footer.jsx`: Summarizes client-side privacy guarantees, `LocalStorage` usage, and non-ATS score disclaimer.
- **Landing View**:
  - `Home.jsx` wraps `HeroSection.jsx`, presenting the value proposition, `Analyze Your Resume` CTA, `#how-it-works` 3-step guide, `Try Sample Match` button, and `#about-section` feature cards.
- **Input & Live Preview Views**:
  - `ResumeUpload.jsx`: Provides drag-and-drop dropzone, hidden `<input type="file" accept=".pdf,.txt,.png,.jpg,.jpeg,.webp,...">`, `Browse Files` / `Replace Uploaded File` button, `Clear Resume` button, and a 9-row editable `<textarea>` with live word/character counts.
  - `FilePreview.jsx`: Displays file metadata (`name`, `kind`, `formatFileSize(size)`, `pageCount`), `Replace` / `Remove` actions, animated progress bar during `status === 'extracting'`, success/error status banners, an `<img>` preview for images, and an `<iframe>` preview for PDFs using a `URL.createObjectURL(file)` memoized URL revoked on cleanup.
  - `JobDescriptionInput.jsx`: Captures `jobTitle`, `companyName`, `jobDescription` (`<textarea>` with word/char count), `requiredSkillsText`, `preferredSkillsText`, and a `Clear All` action.
- **Results Visualization Views**:
  - `AnalysisDashboard.jsx`: Top action bar (`Edit Inputs & Re-run`, `New Analysis`), `MatchScore`, 2-column grid of `MatchedSkills` + `MissingSkills` + Recharts stacked `BarChart`, `SkillPriority`, `Recommendations`, and a sortable **Detailed Skill Breakdown** table (`Sort: Importance`, `Sort: Status`).
  - `MatchScore.jsx`: Renders an SVG circular progress ring (`strokeDashoffset` transition), compatibility tier badge (`Strong Match`, `Good Match`, `Partial Match`, `Low Match`, `No Job Skills Detected`), weighted formula breakdown, disclaimer banner, and 4 summary metric cards.
  - `MatchedSkills.jsx`: Groups matched skills by category with green indicators and weight tags (`+5`, `+3`, `+1`), plus an **Additional Resume Skills** card.
  - `MissingSkills.jsx`: Displays missing skills with `High Priority`, `Medium Priority`, and `Low Priority` badges and filter tabs (`All`, `Mandatory`, `Preferred`, `Optional`).
  - `SkillPriority.jsx`: Renders a numbered priority list (`#1`, `#2`, ...) with category pill and computed priority reason.
  - `Recommendations.jsx`: Displays cards typed by `Skills to Learn`, `Existing Skills to Highlight`, and `Projects & Experience`, with impact label and related skill chips.
- **History View**:
  - `History.jsx` wraps `HistorySection.jsx`, showing saved records with job title, company, color-coded percentage badge, matched/missing counts, date, `View Details`, `Delete`, `Clear All History`, and an empty state when no history exists.

**Communication Pattern**: Presentation components are stateless or hold minimal local UI state (e.g., `mobileOpen` in `Navbar`, `filter` in `MissingSkills`, `sortBy`/`sortDir` in `AnalysisDashboard`, `isDragging` in `ResumeUpload`). All domain data flows downward via props and mutations flow upward via explicit callbacks (`onResumeTextChange`, `onAnalysisComplete`, `onViewAnalysis`, etc.).

---

### B. Application / Orchestration Layer
Orchestration is handled across three units:
1. **`src/App.jsx`**:
   - Manages top-level view routing (`activePage`: `'home' | 'analysis' | 'history'`), `activeAnalysis` (currently viewed result object), `sampleSessionKey`, and `useSampleOnMount`.
   - Connects `useAnalysisHistory()` to `Navbar`, `Analysis`, and `History`.
   - `handleAnalysisComplete(record)` persists the record via `saveAnalysis(record)` and immediately sets `activeAnalysis` to render `AnalysisDashboard`.
2. **`src/pages/Analysis.jsx`**:
   - Coordinates resume upload (`fileInfo`, `extractionState`, `resumeText`), job description fields (`jobTitle`, `companyName`, `jobDescription`, `requiredSkillsText`, `preferredSkillsText`), live extraction (`extractedResumeSkills`, `extractedJobSkills` via `useMemo`), manual overrides (`jobImportanceOverrides`, `removedJobSkills`, `manualJobSkills`, `manualResumeSkills`, `removedResumeSkills`), and validation (`validationError`).
   - `handleRunAnalysis()` executes the synchronous 4-stage pipeline (`matchSkills` → `calculateMatchScore` → `rankMissingSkills` → `generateRecommendations`), constructs the canonical `analysisRecord`, and passes it to `onAnalysisComplete`.
3. **`src/hooks/useLocalStorage.js`**:
   - `useAnalysisHistory()` manages reading, sanitizing, deduplicating, capping (max 25 records), deleting, and clearing saved analyses.

---

### C. File Processing Layer
Implemented in `src/utils/textExtractor.js` and `src/utils/imageOCR.js`.

#### 1. Validation & Dispatch (`extractResumeFromFile`)
Before invoking any parser:
- `detectFileKind(file)` inspects both `file.type` (MIME) and lowercase filename extension (`.pdf`, `.txt`, `.png`, `.jpg`, `.jpeg`, `.webp`). Unrecognized formats throw `"Unsupported file format..."`.
- Rejects zero-byte files (`file.size === 0`) and files exceeding `MAX_FILE_SIZE_BYTES` (`15 * 1024 * 1024` bytes / 15 MB).

#### 2. PDF Processing (`extractTextFromPdf` in `textExtractor.js`)
1. Lazily imports `pdfjs-dist` (`await import('pdfjs-dist')`) and binds the local bundled worker (`await import('pdfjs-dist/build/pdf.worker.min.mjs?url')`) to `pdfjsLib.GlobalWorkerOptions.workerSrc`.
2. Reads the `File` into memory via `await file.arrayBuffer()`.
3. Loads the PDF via `pdfjsLib.getDocument({ data: arrayBuffer }).promise`.
   - Catches `PasswordException` and throws a clear message requesting an unlocked PDF.
   - Catches structural parse errors and throws a corrupted-PDF error message.
4. Iterates pages `1..totalPages`, calling `pdfDocument.getPage(pageNum)` and `page.getTextContent()`, joining `item.str` fragments per page and updating progress (`25 + Math.round((pageNum / totalPages) * 70)`).
5. Joins page strings with `\n\n`.
6. **Scanned PDF Handling**: If `combinedText` is empty (typical of scanned/image-only PDFs with no text layer), it does **not** automatically invoke Tesseract OCR on PDF pages; instead, it throws a descriptive error advising the user to upload an image/screenshot for OCR or paste text manually. *(Automatic PDF-to-Canvas-to-OCR fallback is a potential future enhancement, not currently implemented.)*

#### 3. Image Processing (`extractTextFromImage` in `imageOCR.js`)
1. Creates a temporary browser Blob URL via `URL.createObjectURL(file)`.
2. Lazily imports `tesseract.js` (`await import('tesseract.js')`).
3. Instantiates a worker via `createWorker('eng', 1, { logger })` (with fallback to `Tesseract.recognize` if `createWorker` is unavailable).
4. Streams `logger` progress events (`status === 'recognizing text'`) mapped to `20%–98%` into `onProgress`.
5. Validates extracted text: if empty or `< 5` non-whitespace characters, throws `"No readable text could be detected in this image..."`.
6. Always executes `await worker.terminate()` and `URL.revokeObjectURL(objectUrl)` inside `finally` to prevent WebAssembly worker and memory leaks.

#### 4. Plain Text Processing (`extractTextFromTxt` in `textExtractor.js`)
1. Reads UTF-8 text natively via `await file.text()`.
2. Rejects empty or whitespace-only files.

#### Native PDF Extraction vs. Image OCR
| Aspect | Native PDF Extraction (`pdfjs-dist`) | Image OCR (`tesseract.js`) |
| :--- | :--- | :--- |
| Input Source | Vector text objects embedded in PDF streams | Raster pixel grids (`.png`, `.jpg`, `.jpeg`, `.webp`) |
| Speed | Fast (milliseconds per page) | Slower (seconds; WebAssembly neural inference) |
| Accuracy | Exact characters from PDF text layer | Depends on image resolution, font clarity, and contrast |
| Failure Mode | Scanned image PDFs yield 0 text | Blurry/blank images yield `< 5` chars or noisy text |

---

### D. Text Processing Layer
Implemented in `src/utils/textPreprocessor.js`:
- `normalizeTextKeepLines(rawText)`:
  - Strips zero-width characters (`\u200B-\u200D`, `\uFEFF`) and replaces non-breaking spaces (`\u00A0`) with regular spaces.
  - Normalizes curly quotes (`‘’`, `“”`) and en/em dashes (`–`, `—`) to ASCII equivalents.
  - Converts common resume bullet glyphs (`•`, `▪`, `◦`, `●`, `■`, `◆`, `▸`, `▹`, `➢`, `➤`, `★`, `☆`, `✓`, `✔`) into newlines so adjacent bulleted skills stay segmented.
  - Normalizes `\r\n` to `\n`, collapses horizontal whitespace per line, and drops duplicate blank lines.
- `preprocessText(rawText)`:
  - Converts to lowercase (`lowercaseText`).
  - Strips irrelevant surrounding punctuation (`()[]{}"'?!*~@^`=<>$%&\|`) while **preserving** `+`, `#`, `.`, `/`, `-`, `_`, `:`, `,`, `;`.
  - Tokenizes on whitespace/commas/semicolons and runs `cleanToken(token)` to strip stray outer punctuation while preserving leading `.` on `.net` and trailing `+` / `#` on `C++`, `C#`, `F#`.
  - Deduplicates tokens into `uniqueTokens` (`Set`) and detects `preservedExpressions` against a list of 25 technical expressions (`c++`, `c#`, `.net`, `node.js`, `ci/cd`, `scikit-learn`, etc.).
- **How processed text reaches extraction**: `skillExtractor.js` calls `normalizeTextKeepLines(rawText)` directly inside `scanTextForSkills()` and `extractJobSkills()` so line breaks (for section header tracking) and casing (for case-sensitive single-token guards like `C`, `R`, `Go`, `OS`, `REST`, `Express`, `Spark`) remain intact.

---

### E. Skill Intelligence Layer
Implemented across `skillDictionary.js`, `skillNormalizer.js`, and `skillExtractor.js`:

1. **Skill Dictionary (`skillDictionary.js`)**:
   - `SKILL_CATEGORIES`: 9 categories (`Programming Languages`, `Frontend`, `Backend`, `Databases`, `Tools & Platforms`, `Data & AI`, `Testing`, `Core CS`, `Other`).
   - `DEFAULT_SKILL_DICTIONARY`: 104 canonical skill entries, each with `name`, `category`, `aliases` (case-insensitive), and optional `caseSensitiveAliases`.
   - `COMPOUND_SKILL_EXPANSIONS`: Expands `dsa` → `['Data Structures', 'Algorithms']`, `mern` → `['MongoDB', 'Express.js', 'React', 'Node.js']`, `mean` → `['MongoDB', 'Express.js', 'Angular', 'Node.js']`, and `lamp` → `['Linux', 'MySQL', 'PHP']`.
   - `buildSkillDictionary(customSkills)`: Extensible helper to merge custom skill definitions.

2. **Skill Normalization (`skillNormalizer.js`)**:
   - Builds two module-level lookup maps at startup: `ALIAS_MAP` (normalized alias → canonical name) and `CANONICAL_META_MAP` (canonical name → `{ name, category }`).
   - `normalizeSkill(rawSkill)`: Normalizes casing and whitespace (`normalizeAliasKey`), looks up `ALIAS_MAP`, then retries a compact key stripping spaces/hyphens/dots (`"Node JS"` → `"nodejs"` → `"Node.js"`, `"Mongo DB"` → `"mongodb"` → `"MongoDB"`). Unrecognized skills return `{ canonical: trimmed, category: 'Other', isKnown: false }`.
   - `deduplicateNormalizedSkills(skills)`: Uses a `Set` of lowercase canonical names so `"JS"`, `"js"`, `"JavaScript"`, and `"ES6"` collapse to a single `"JavaScript"` entry.

3. **Boundary-Aware Extraction & False-Positive Prevention (`skillExtractor.js`)**:
   - `compileMatchers()` compiles all aliases sorted **longest-first** (`b.length - a.length`).
   - `buildAliasRegex(alias, caseSensitive)` avoids standard JS `\b` (which breaks on `+`, `#`, `.`) and instead constructs custom ES2018+ lookarounds:
     - **Left boundary**: `(?<![A-Za-z0-9_+#.-])` (or `(?<![A-Za-z0-9_+#-])` for `.net`). Notice `/` is intentionally allowed on the left so `C/C++` and `HTML/CSS` extract both sides.
     - **Right boundary**: `(?![A-Za-z0-9_+#-]|(?:\.[A-Za-z0-9]))` — prevents `Java` from matching inside `JavaScript`, `Git` inside `GitHub`, and `C` inside `C++`, `C#`, or `CI/CD`, while allowing trailing sentence punctuation (`React.`).
     - **Prose disambiguation guards**:
       - `C`, `R`, `Go`, `OS`, `REST`, `Express`, `Spark` are matched via `caseSensitiveAliases` so lowercase English prose (`"rest of the team"`, `"express interest"`, `"go to"`) never triggers them.
       - Additional negative lookaheads block `"Go to/through/on/ahead/..."`, `"R&D"`, `"Express interest/desire/..."`, and `"Spark interest/creativity/..."`.

4. **Job Skill Categorization & Importance Classification (`extractJobSkills`)**:
   - Scans the job description line by line, tracking `activeSectionImportance` whenever a heading matches `SECTION_HEADER_PATTERNS` (`Required Qualifications:`, `Preferred Skills:`, `Optional:`, etc.).
   - Checks inline cues (`MANDATORY_PATTERNS`, `PREFERRED_PATTERNS`, `OPTIONAL_PATTERNS`) per line (`detectLineImportance`).
   - Merges explicit `requiredSkillsText` (forces `mandatory`) and `preferredSkillsText` (assigns `preferred` unless already marked mandatory) via `parseExplicitSkillList`.
   - Assigns weights (`IMPORTANCE_WEIGHTS`): `mandatory: 5`, `preferred: 3`, `optional: 1`.
   - When a job description contains no explicit importance cues anywhere, skills default to `mandatory` (weight 5) and remain editable in `Analysis.jsx`.

---

### F. Matching and Analysis Layer
Implemented across `matchingEngine.js`, `scoreCalculator.js`, `priorityCalculator.js`, and `recommendationEngine.js`:

1. **Set-Based Matching (`matchSkills`)**:
   - Converts both `resumeSkills` and `jobSkills` into canonical `Map`s keyed by `canonical.toLowerCase()` (`buildCanonicalSkillMap`), guaranteeing zero duplicate counting.
   - `Set` membership partitions skills into:
     - `matchedSkills`: in both `jobKeys` and `resumeKeys`.
     - `missingSkills`: in `jobKeys` but not `resumeKeys`.
     - `additionalSkills`: in `resumeKeys` but not `jobKeys`.

2. **Weighted Scoring Formula (`calculateMatchScore`)**:
   $$\text{Match Score (\%)} = \text{round}\left(\frac{\sum_{s \in \text{Matched}} w(s)}{\sum_{j \in \text{JobSkills}} w(j)} \times 100\right)$$
   where $w(s) \in \{5\text{ (Mandatory)}, 3\text{ (Preferred)}, 1\text{ (Optional)}\}$ (or user-overridden weight).
   - **Zero-Skill Guard**: If `totalWeight === 0`, `rawPercentage` and `matchPercentage` evaluate safely to `0` (never `NaN`).
   - **Compatibility Tiers** (`getCompatibilityCategory`):
     - `totalJobSkills === 0` → `No Job Skills Detected`
     - `80–100%` → `Strong Match`
     - `60–79%` → `Good Match`
     - `40–59%` → `Partial Match`
     - `0–39%` → `Low Match`
   - Also builds `categoryBreakdown` (`{ category, required, matched, missing }`) for the Recharts visualization.

3. **Missing Skills Priority Ranking (`rankMissingSkills`)**:
   - Sorts `missingSkills` deterministically by:
     1. Importance tier (`mandatory` → `preferred` → `optional`)
     2. `weight` descending
     3. JD `frequency` descending
     4. Alphabetical `name`
   - Attaches `priorityRank` (`1..N`), `priorityLevel` (`High Priority` / `Medium Priority` / `Low Priority`), `priorityTone`, and a dynamic `reason` string.

4. **Recommendation Generation (`generateRecommendations`)**:
   - Strictly grounded in actual analysis outputs; never fabricates experience or advises claiming unpossessed skills.
   - Produces typed cards:
     - `learn` (`Skills to Learn`): Up to 4 top mandatory missing skills + summary card if > 4, up to 3 preferred missing skills, and optional bonus skills when mandatory/preferred gaps are 0.
     - `highlight` (`Existing Skills to Highlight`): Matched mandatory or single-mention skills to surface prominently, plus a 100%-coverage summary card when applicable.
     - `experience` (`Projects & Experience`): Project-framing guidance around top matched skills and transferable additional resume skills.
     - Edge-case cards when `normalizedJobSkills.length === 0` or `normalizedResumeSkills.length === 0`.

---

### G. Data Persistence Layer
Implemented in `src/hooks/useLocalStorage.js`:
- **Storage Key**: `'careermatch_history_v1'`
- **Record Limits**: Maximum `MAX_HISTORY_RECORDS = 25` records; `resumeText` and `jobDescription` are capped at `MAX_TEXT_LENGTH_STORED = 12000` characters per record.
- **No Binary Storage**: Uploaded `File` objects (PDFs, PNG/JPG/WEBP images) are held transiently in component memory (`fileInfo.file`) only for extraction and local ObjectURL preview; they are **never** converted to Base64 or persisted in `LocalStorage`, preventing rapid exhaustion of browser ~5–10 MB `LocalStorage` limits.
- **CRUD Operations**:
  - **Create / Save**: `saveAnalysis(analysisResult)` generates/preserves a unique ID (`cm_<timestamp>_<rand>`), validates via `sanitizeHistoryRecord()`, prepends to the array, deduplicates by `id`, slices to 25 items, and serializes via `JSON.stringify`.
  - **Retrieve**: `useLocalStorage` reads and parses `careermatch_history_v1` on mount and synchronizes across tabs via the `window` `'storage'` event. Every record passes through `sanitizeHistoryRecord()` on read.
  - **Delete / Clear**: `deleteAnalysis(id)` filters out the matching ID; `clearHistory()` resets storage to `[]`.
- **Resilience**:
  - `isLocalStorageAvailable()` detects disabled/private-mode storage and falls back to in-memory state with a `storageWarning` banner.
  - Malformed JSON in `localStorage` is caught in `try/catch`, returning `initialValue` without crashing; malformed individual records return `null` from `sanitizeHistoryRecord()` and are filtered out.
  - `QuotaExceededError` triggers an automatic eviction loop (`trimmed.pop()`) removing oldest history entries until `setItem` succeeds, notifying the user via `storageWarning`.

**Representative `LocalStorage` JSON Structure (`careermatch_history_v1`)**:
```json
[
  {
    "id": "cm_1764582000000_x9k2p1",
    "createdAt": "2026-12-01T09:40:00.000Z",
    "jobTitle": "Full Stack Software Engineer",
    "companyName": "Nimbus Tech",
    "resumeText": "Alex Rivera\nFull Stack Developer...",
    "jobDescription": "We are seeking a Full Stack Software Engineer...",
    "scoreSummary": {
      "matchPercentage": 73,
      "rawPercentage": 73.1,
      "matchedWeight": 38,
      "totalWeight": 52,
      "matchedCount": 8,
      "missingCount": 4,
      "totalRequiredCount": 12,
      "additionalCount": 5,
      "categoryLabel": "Good Match",
      "categoryTier": "good",
      "explanation": "Your profile aligns well with many key requirements...",
      "disclaimer": "This is a skill-based compatibility score...",
      "categoryBreakdown": [
        { "category": "Programming Languages", "required": 2, "matched": 2, "missing": 0 }
      ]
    },
    "matchedSkills": [
      {
        "name": "JavaScript",
        "category": "Programming Languages",
        "frequency": 1,
        "matchedAliases": ["JavaScript", "JS"],
        "importance": "mandatory",
        "weight": 5,
        "contextReason": "Mentioned in a required/mandatory context",
        "resumeFrequency": 2,
        "status": "matched"
      }
    ],
    "missingSkills": [],
    "rankedMissingSkills": [],
    "additionalSkills": [],
    "normalizedJobSkills": [],
    "normalizedResumeSkills": [],
    "recommendations": []
  }
]
```

---

## 5. Detailed Data Flow Architecture

### Workflow 1: Resume Upload and Extraction
```mermaid
flowchart TD
    Start["User Selects or Drops File / Pastes Text"] --> InputChoice{"Input Method?"}
    InputChoice -->|"Paste or Edit Directly"| EditText["resumeText State Updated in Analysis.jsx"]
    InputChoice -->|"Upload File"| FileSelect["ResumeUpload.jsx: processFile(file)"]

    FileSelect --> Detect["textExtractor.js: detectFileKind(file)"]
    Detect --> Validate{"Valid Type & Size <= 15 MB & > 0 B?"}
    Validate -->|"Invalid / Empty / Too Large"| ErrState["extractionState = error; Show Alert Banner"]

    Validate -->|".pdf"| PdfBranch["extractTextFromPdf: Lazy-Load pdfjs-dist + Worker"]
    PdfBranch --> PdfCheck{"Readable & Has Text Layer?"}
    PdfCheck -->|"Corrupted / Password / Scanned Empty"| ErrState
    PdfCheck -->|"Pages 1..N Extracted"| CombinePdf["Join Page Text + Report Progress"]

    Validate -->|".png / .jpg / .jpeg / .webp"| ImgBranch["extractTextFromImage: Lazy-Load tesseract.js Worker"]
    ImgBranch --> ImgProgress["Report OCR Progress 5% -> 98%"]
    ImgProgress --> ImgCheck{"Readable Text >= 5 Chars?"}
    ImgCheck -->|"No Readable Text / OCR Failure"| ImgCleanFail["Terminate Worker & Revoke URL -> ErrState"]
    ImgCheck -->|"OCR Succeeded"| ImgCleanOk["Terminate Worker & Revoke URL -> Extracted Text"]

    Validate -->|".txt"| TxtBranch["extractTextFromTxt: file.text()"]
    TxtBranch --> TxtCheck{"Non-Empty Text?"}
    TxtCheck -->|"Empty"| ErrState
    TxtCheck -->|"Valid"| TxtOk["Trimmed Plain Text"]

    CombinePdf --> SetPreview["FilePreview.jsx Shows Metadata & Preview"]
    ImgCleanOk --> SetPreview
    TxtOk --> SetPreview
    SetPreview --> EditText
```
**Stage Explanation**: Users can either paste text directly into `#resume-text-editor` or drop/browse a file. `ResumeUpload.jsx` delegates to `extractResumeFromFile()`, which validates MIME/extension and byte size, branches to `pdfjs-dist`, `tesseract.js`, or `File.text()`, streams progress updates into `extractionState`, populates `FilePreview.jsx`, and writes the extracted string into `resumeText` so the user can edit it before analysis.

---

### Workflow 2: Job Description Processing
*(Note: In the current implementation, job descriptions are entered via text fields rather than file upload.)*
```mermaid
flowchart LR
    User["User"] --> Inputs["JobDescriptionInput.jsx: jobTitle, companyName, jobDescription, requiredSkillsText, preferredSkillsText"]
    Inputs --> State["React State in Analysis.jsx"]
    State --> Extractor["skillExtractor.js: extractJobSkills()"]
    Extractor --> LineNorm["textPreprocessor.js: normalizeTextKeepLines()"]
    LineNorm --> SecDetect["Section Header & Line Cue Detection"]
    SecDetect --> SkillScan["scanTextForSkills() + parseExplicitSkillList()"]
    SkillScan --> Override["Merge User Importance Overrides & Manual Job Skills"]
    Override --> Preview["Live Editable Job Skills Preview (Mandatory 5x / Preferred 3x / Optional 1x)"]
```
**Stage Explanation**: As the user types or pastes into `JobDescriptionInput.jsx`, `Analysis.jsx` recalculates `extractedJobSkills` inside `useMemo`. `extractJobSkills()` normalizes lines, tracks section headings (`Required`, `Preferred`, `Optional`) and inline cues, parses explicit comma-separated fields, merges manual additions/removals/importance overrides, and renders the live editable list.

---

### Workflow 3: Skill Extraction and Normalization
```mermaid
flowchart TD
    Raw["Raw Document Text"] --> KeepLines["normalizeTextKeepLines(): Strip Zero-Width, Normalize Bullets & Quotes"]
    KeepLines --> Compile["Compiled Matchers (104 Skills Sorted Longest Alias First)"]
    Compile --> Regex["Boundary-Aware Regex Scan (Preserves C++, C#, .NET, Node.js, CI/CD)"]
    Regex --> Guards["Case-Sensitive & Prose Guards (Blocks Java in JavaScript, Go to, R&D)"]
    Guards --> Compound["Compound Expansion (DSA, MERN, MEAN, LAMP)"]
    Compound --> Norm["skillNormalizer.js: normalizeSkill() & ALIAS_MAP"]
    Norm --> Dedup["Map Keyed by lowercase(canonicalName)"]
    Dedup --> Final["Deduplicated Canonical Skill Array with Category & Count"]
```
**Stage Explanation**: `scanTextForSkills()` normalizes unicode artifacts while keeping line structure and capitalization, executes boundary-safe regexes longest-alias-first, expands compound acronyms, maps aliases through `skillNormalizer.js`, and deduplicates hits into a canonical `Map` keyed by lowercase canonical name.

---

### Workflow 4: Resume–Job Matching
```mermaid
flowchart LR
    R["Normalized Resume Skills"] --> Match["matchingEngine.js: matchSkills()"]
    J["Normalized Job Skills (with Weights)"] --> Match
    Match --> SetCmp{"Set Membership Comparison"}
    SetCmp -->|"In Both Sets"| Matched["matchedSkills"]
    SetCmp -->|"Job Only"| Missing["missingSkills"]
    SetCmp -->|"Resume Only"| Additional["additionalSkills"]

    Matched --> Score["scoreCalculator.js: calculateMatchScore()"]
    Missing --> Score
    Additional --> Score
    Missing --> Prio["priorityCalculator.js: rankMissingSkills()"]

    Score --> Rec["recommendationEngine.js: generateRecommendations()"]
    Prio --> Rec
    Matched --> Rec
    Additional --> Rec
```
**Stage Explanation**: `matchSkills()` builds deduplicated canonical maps for resume and job skills and partitions them using `Set` lookups. `calculateMatchScore()` sums matched vs. total job weights and assigns a tier (`Strong`, `Good`, `Partial`, `Low`, or `No Job Skills Detected`). `rankMissingSkills()` orders gaps by importance tier, weight, and frequency, and `generateRecommendations()` produces grounded action cards.

---

### Workflow 5: Results Generation
```mermaid
flowchart LR
    Click["User Clicks Analyze Resume Compatibility"] --> Valid{"Resume & JD Non-Empty & Not Extracting?"}
    Valid -->|"No"| ValErr["Display validationError Alert"]
    Valid -->|"Yes"| Run["Run Pipeline -> Build analysisRecord"]
    Run --> Persist["App.jsx: saveAnalysis(analysisRecord) -> LocalStorage"]
    Persist --> SetActive["Set activeAnalysis State"]
    SetActive --> Dash["Render AnalysisDashboard.jsx"]
    Dash --> Visuals["MatchScore Gauge, Matched/Missing Cards, Recharts BarChart, Priority List, Recommendations, Sortable Table"]
    Visuals --> UserAct["Filter Missing / Sort Table / Edit Inputs / New Analysis"]
```
**Stage Explanation**: Clicking the primary CTA validates inputs, synchronously computes the `analysisRecord`, saves it via `useAnalysisHistory`, updates `activeAnalysis` in `App.jsx`, and switches `Analysis.jsx` from the 2-column editor to `AnalysisDashboard.jsx`.

---

### Workflow 6: LocalStorage Persistence
```mermaid
flowchart TD
    Done["Analysis Completed in Analysis.jsx"] --> BuildRec["Build analysisRecord with Unique ID cm_timestamp_rand"]
    BuildRec --> Sanitize["sanitizeHistoryRecord(): Clamp Score, Cap Text <= 12,000 Chars, Validate Arrays"]
    Sanitize --> Cap["Prepend & Deduplicate by ID, Slice to Max 25 Records"]
    Cap --> Serialize["JSON.stringify -> localStorage.setItem('careermatch_history_v1')"]
    Serialize --> QuotaCheck{"QuotaExceededError?"}
    QuotaCheck -->|"Yes"| Trim["Pop Oldest Record(s) & Retry + Set storageWarning"]
    QuotaCheck -->|"No"| Saved["Persisted Across Browser Refreshes"]
    Saved --> Retrieve["App Mount / storage Event: JSON.parse + sanitizeHistoryRecord"]
    Retrieve --> HistoryUI["HistorySection.jsx Displays Cards (View Details / Delete / Clear All)"]
```
**Stage Explanation**: Only extracted text and computed analysis structures are persisted—never file binaries. On mount or cross-tab `storage` events, `useLocalStorage` parses JSON safely, discards corrupted entries via `sanitizeHistoryRecord()`, and feeds `HistorySection.jsx`.

---

## 6. Internal Module Architecture

| Module | Responsibility | Key Exported Functions / Constants | Inputs | Outputs | Dependencies / Communicates With |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `src/utils/textExtractor.js` | File validation, MIME/extension routing, PDF & TXT extraction | `extractResumeFromFile`, `detectFileKind`, `formatFileSize`, `SUPPORTED_EXTENSIONS`, `MAX_FILE_SIZE_BYTES` | `File` object, `onProgress` callback | `Promise<{ text, kind, pageCount }>` | `pdfjs-dist` (lazy), `imageOCR.js`, called by `ResumeUpload.jsx`, `FilePreview.jsx` |
| `src/utils/imageOCR.js` | Browser-side image OCR via Tesseract.js worker | `extractTextFromImage` | Image `File`, `onProgress` callback | `Promise<{ text, confidence }>` | `tesseract.js` (lazy), called by `textExtractor.js` |
| `src/utils/textPreprocessor.js` | Text cleanup, symbol preservation, tokenization | `normalizeTextKeepLines`, `cleanToken`, `preprocessText`, `splitIntoSegments` | `rawText` string | Normalized string / token metadata object | Pure JS; `normalizeTextKeepLines` used by `skillExtractor.js` |
| `src/utils/skillDictionary.js` | Canonical skill catalog & compound acronyms | `SKILL_CATEGORIES`, `DEFAULT_SKILL_DICTIONARY`, `COMPOUND_SKILL_EXPANSIONS`, `buildSkillDictionary` | Optional `customSkills` array | Dictionary array | Used by `skillNormalizer.js`, `skillExtractor.js` |
| `src/utils/skillNormalizer.js` | Case-insensitive alias mapping & canonical deduplication | `normalizeSkill`, `deduplicateNormalizedSkills`, `getSkillCategory`, `registerCustomSkills`, `normalizeAliasKey` | `rawSkill` string or skill array | `{ canonical, category, isKnown }` or `string[]` | `skillDictionary.js`; used by `skillExtractor.js`, `matchingEngine.js`, `Analysis.jsx` |
| `src/utils/skillExtractor.js` | Boundary-aware extraction & JD importance classification | `extractResumeSkills`, `extractJobSkills`, `parseExplicitSkillList`, `IMPORTANCE_WEIGHTS` | Resume text or `{ jobDescription, requiredSkillsText, preferredSkillsText }` | Canonical skill arrays (with `importance`, `weight`, `frequency`) | `skillDictionary.js`, `skillNormalizer.js`, `textPreprocessor.js`; used by `Analysis.jsx` |
| `src/utils/matchingEngine.js` | Canonical `Set`-based resume vs. job skill comparison | `matchSkills` | `resumeSkills`, `jobSkills` | `{ matchedSkills, missingSkills, additionalSkills, normalizedResumeSkills, normalizedJobSkills }` | `skillNormalizer.js`, `skillExtractor.js`; used by `Analysis.jsx` |
| `src/utils/scoreCalculator.js` | Weighted compatibility scoring, zero-skill guard, category stats | `calculateMatchScore`, `getCompatibilityCategory`, `COMPATIBILITY_DISCLAIMER` | `matchResult` object | Score summary object (`matchPercentage`, weights, counts, tier, `categoryBreakdown`) | Pure JS; used by `Analysis.jsx` |
| `src/utils/priorityCalculator.js` | Deterministic ranking of missing skills | `rankMissingSkills` | `missingSkills` array | Ranked array with `priorityRank`, `priorityLevel`, `priorityTone`, `reason` | Pure JS; used by `Analysis.jsx` |
| `src/utils/recommendationEngine.js` | Grounded action items (`learn`, `highlight`, `experience`) | `generateRecommendations` | Matched, ranked missing, additional, score summary, normalized sets | Array of recommendation card objects | Pure JS; used by `Analysis.jsx` |
| `src/utils/sampleData.js` | Preloaded sample resume & JD for quick demo | `SAMPLE_DATA` | — | `{ jobTitle, companyName, resumeText, jobDescription, requiredSkillsText, preferredSkillsText }` | Used by `Analysis.jsx` |
| `src/hooks/useLocalStorage.js` | Safe `LocalStorage` access, schema sanitization, quota recovery | `useLocalStorage`, `useAnalysisHistory`, `sanitizeHistoryRecord` | Storage key, `analysisResult` / `id` | `{ history, saveAnalysis, deleteAnalysis, clearHistory, storageWarning }` | Browser `localStorage`; used by `App.jsx` |

---

## 7. Data Models and Data Structures

### A. Uploaded File Metadata (`fileInfo` & `extractionState` in `Analysis.jsx`)
*Implemented transient UI state (not persisted to `LocalStorage`):*
```json
{
  "fileInfo": {
    "file": "<File instance in memory>",
    "name": "alex_rivera_resume.pdf",
    "type": "application/pdf",
    "size": 148230,
    "kind": "pdf",
    "pageCount": 2
  },
  "extractionState": {
    "status": "success",
    "progress": 100,
    "message": "Extracted text from 2 PDF page(s).",
    "error": null
  }
}
```

### B. Job Description Inputs (`Analysis.jsx` State)
*Implemented input fields (no standalone `jobId` until packaged into an `analysisRecord`):*
```json
{
  "jobTitle": "Full Stack Software Engineer",
  "companyName": "Nimbus Tech",
  "jobDescription": "Required Qualifications:\n- Strong proficiency in JS, React...",
  "requiredSkillsText": "React, Node.js",
  "preferredSkillsText": "Docker, AWS"
}
```

### C. Skill Objects (`skillDictionary.js`, `skillExtractor.js`, `matchingEngine.js`)
Dictionary definition entry vs. runtime extracted/matched skill object:
```json
{
  "dictionaryEntry": {
    "name": "JavaScript",
    "category": "Programming Languages",
    "aliases": ["javascript", "js", "ecmascript", "es6", "es6+", "es2015", "vanilla js", "vanilla javascript"]
  },
  "extractedJobSkill": {
    "name": "JavaScript",
    "category": "Programming Languages",
    "importance": "mandatory",
    "weight": 5,
    "frequency": 2,
    "contextReason": "Mentioned in a required/mandatory context"
  },
  "rankedMissingSkill": {
    "name": "Docker",
    "category": "Tools & Platforms",
    "importance": "preferred",
    "weight": 3,
    "frequency": 1,
    "status": "missing",
    "priorityRank": 1,
    "priorityLevel": "Medium Priority",
    "priorityTone": "medium",
    "reason": "Listed as a preferred / nice-to-have skill (weight 3)."
  }
}
```
*(Note: Skill objects are keyed by canonical lowercase `name`, rather than numeric `skillId`s.)*

### D. Matching & Score Result (`scoreCalculator.js` + `matchingEngine.js`)
```json
{
  "matchPercentage": 65,
  "rawPercentage": 65.0,
  "matchedWeight": 13,
  "totalWeight": 20,
  "matchedCount": 3,
  "missingCount": 2,
  "totalRequiredCount": 5,
  "additionalCount": 1,
  "categoryLabel": "Good Match",
  "categoryTier": "good",
  "explanation": "Your profile aligns well with many key requirements...",
  "disclaimer": "This is a skill-based compatibility score computed from normalized skill overlap and requirement weights, not an official ATS score or probability of selection.",
  "categoryBreakdown": [
    { "category": "Frontend", "required": 1, "matched": 1, "missing": 0 }
  ]
}
```

### E. Analysis History Record (`analysisRecord` in `Analysis.jsx` & `useLocalStorage.js`)
Implemented flat record stored in `careermatch_history_v1`:
- `id`: `cm_<timestamp>_<random>`
- `createdAt`: ISO-8601 timestamp
- `jobTitle`, `companyName`
- `resumeText`, `jobDescription` (capped at 12,000 chars each on save)
- `scoreSummary`, `matchedSkills`, `missingSkills`, `rankedMissingSkills`, `additionalSkills`, `normalizedJobSkills`, `normalizedResumeSkills`, `recommendations`

---

## 8. Component Interaction Architecture

```mermaid
flowchart TD
    Main["main.jsx"] --> App["App.jsx"]
    App --> Navbar["Navbar.jsx"]
    App --> Home["Home.jsx"]
    App --> Analysis["Analysis.jsx"]
    App --> History["History.jsx"]
    App --> Footer["Footer.jsx"]

    Home --> Hero["HeroSection.jsx"]
    History --> HistSec["HistorySection.jsx"]

    Analysis -->|"Editor Mode"| ResUp["ResumeUpload.jsx"]
    Analysis -->|"Editor Mode"| JDIn["JobDescriptionInput.jsx"]
    Analysis -->|"Editor Mode"| FilePrev["FilePreview.jsx"]

    Analysis -->|"Results Mode (activeAnalysis != null)"| Dash["AnalysisDashboard.jsx"]
    Dash --> MS["MatchScore.jsx"]
    Dash --> Matched["MatchedSkills.jsx"]
    Dash --> Missing["MissingSkills.jsx"]
    Dash --> Chart["Recharts BarChart"]
    Dash --> SP["SkillPriority.jsx"]
    Dash --> Rec["Recommendations.jsx"]
```

### Component Hierarchy & Data Flow
1. **`App.jsx` (Root State Coordinator)**:
   - Passes `activePage`, `onNavigate`, and `historyCount` to `Navbar.jsx`.
   - Passes `onStartAnalysis` and `onLoadSample` to `Home.jsx` → `HeroSection.jsx`.
   - Passes `activeAnalysis`, `onAnalysisComplete`, `onClearActiveAnalysis`, `initialUseSample`, and `storageWarning` to `Analysis.jsx`.
   - Passes `history`, `onViewAnalysis`, `onDeleteAnalysis`, `onClearHistory`, `onStartNew`, and `storageWarning` to `History.jsx` → `HistorySection.jsx`.
2. **`Analysis.jsx` (Editor ↔ Dashboard Switcher)**:
   - When `activeAnalysis` is `null`, renders the 2-column editor:
     - `ResumeUpload.jsx` receives `resumeText`, `fileInfo`, `extractionState`, `fileInputRef`, and setter callbacks (`onResumeTextChange`, `onFileInfoChange`, `onExtractionStateChange`).
     - `JobDescriptionInput.jsx` receives `jobTitle`, `companyName`, `jobDescription`, `requiredSkillsText`, `preferredSkillsText`, and `onClearAll`.
     - `FilePreview.jsx` shares `fileInfo` and `extractionState` alongside `onRemove` and `onReplaceClick` (which triggers `fileInputRef.current?.click()`).
   - When `activeAnalysis` is populated (either from `handleRunAnalysis()` or clicking `View Details` in `HistorySection`), `Analysis.jsx` renders `AnalysisDashboard.jsx` with `analysis={activeAnalysis}`, `onBackToEditor`, and `onStartNew`.
   - Clicking `Edit Inputs & Re-run` hydrates empty editor fields from `activeAnalysis` and clears `activeAnalysis` back to `null`.

---

## 9. State Management Architecture

CareerMatch intentionally uses **built-in React state and custom hooks** rather than Redux, Zustand, or Context API, because state sharing is shallow (at most 2–3 component levels):

| State Domain | Owner | Mechanism | Purpose |
| :--- | :--- | :--- | :--- |
| Navigation & Active Result | `App.jsx` | `useState` (`activePage`, `activeAnalysis`, `sampleSessionKey`, `useSampleOnMount`) | Switches pages, triggers fresh/sample Analysis mounts via `key={sampleSessionKey}`, holds viewed result |
| Persistent History & Storage Warnings | `useAnalysisHistory` (`useLocalStorage.js`) | `useState`, `useCallback`, `useEffect` (`storage` event listener) | Reads/writes `careermatch_history_v1`, sanitizes records, surfaces `storageWarning` |
| Resume & JD Inputs | `Analysis.jsx` | `useState` (`resumeText`, `jobTitle`, `companyName`, `jobDescription`, `requiredSkillsText`, `preferredSkillsText`) | Controlled inputs for editing and pre-analysis updates |
| File Upload & OCR/PDF Progress | `Analysis.jsx` | `useState` (`fileInfo`, `extractionState`) | Tracks selected `File`, extraction status (`idle` / `extracting` / `success` / `error`), percentage `progress`, `message`, and `error` |
| Live Extracted Skills & Overrides | `Analysis.jsx` | `useMemo` + `useState` (`jobImportanceOverrides`, `removedJobSkills`, `manualJobSkills`, `manualResumeSkills`, `removedResumeSkills`) | Recomputes normalized skill previews on every text edit without stale duplicate state |
| Validation Feedback | `Analysis.jsx` | `useState` (`validationError`) | Blocks invalid analysis runs and clears as soon as user edits inputs |
| Local UI Interactions | Leaf Components | `useState` (`mobileOpen`, `isDragging`, `filter`, `sortBy`, `sortDir`) | Purely visual menu/drag/filter/sort toggles |

**Why no Context API or external store**: Only `history` and `activeAnalysis` span pages; passing them directly as props keeps dependencies minimal and data flow explicit.

---

## 10. Security and Privacy Architecture

- **Zero Server Exposure**: Resumes and job descriptions are never sent over HTTP/HTTPS to any backend or third-party AI API. All regex matching, PDF parsing, and Tesseract OCR run inside the local browser tab.
- **No Binary Persistence**: Uploaded `.pdf` and image files are processed strictly in volatile memory (`ArrayBuffer` / `ObjectURL`), never stored in `LocalStorage`, and Blob URLs are explicitly revoked (`URL.revokeObjectURL`) when previews unmount or OCR completes.
- **Safe Text Rendering**: React's JSX escapes all extracted resume text, job descriptions, filenames, and skill names automatically; `dangerouslySetInnerHTML` is **never** used anywhere in the codebase, mitigating XSS injection from untrusted PDF/TXT content.
- **Input & File Safeguards**: `textExtractor.js` enforces an explicit extension/MIME allowlist, 0-byte checks, and a 15 MB file size ceiling before allocating `ArrayBuffer`s.
- **Privacy Limitations of `LocalStorage`**:
  - `LocalStorage` is **unencrypted plaintext** scoped to the browser origin. Anyone with physical access to an unlocked browser profile, DevTools, or a browser extension with page access can read `careermatch_history_v1`.
  - Users can delete individual entries or wipe all saved data via `Clear All History` in `HistorySection.jsx`.
- **Dependency Considerations**:
  - `tesseract.js` fetches English traineddata (`eng`) from its default CDN on the first OCR run unless cached by the browser; PDF and text analysis remain 100% offline-capable once the Vite bundle is loaded.

---

## 11. Error Handling and Edge Cases

All 20 edge cases required in the design are handled across the pipeline:

| Edge Case | Handling Mechanism | User-Facing Result |
| :--- | :--- | :--- |
| Empty resume / empty JD | Guarded in `Analysis.jsx` `handleRunAnalysis()` | Displays `role="alert"` banner; prevents analysis |
| Empty uploaded file (`0 B`) | `file.size === 0` check in `extractResumeFromFile` | Throws error displayed in `FilePreview` / `ResumeUpload` |
| Unsupported file format | `detectFileKind()` rejects non-PDF/TXT/Image | Lists supported extensions clearly |
| Corrupted or password PDF | `try/catch` around `pdfjsLib.getDocument()` | Specific error for `PasswordException` or corrupt PDF |
| Scanned image-only PDF | Empty `combinedText` after scanning all pages | Instructs user to upload image for OCR or paste text |
| Unreadable / blank image | `< 5` non-whitespace chars after OCR | Prompts for clearer image or manual paste |
| OCR worker failure | `try/catch/finally` in `extractTextFromImage` | Terminates worker, revokes URL, surfaces error message |
| Duplicate skills & aliases | `Map` keyed by `canonical.toLowerCase()` + `Set` | `JS` + `JavaScript` + `ES6` count once |
| Case variations | Case-insensitive `ALIAS_MAP` & regex `'gi'` | `reactjs`, `REACTJS`, `React.js` → `React` |
| `Java` vs. `JavaScript` | Lookaround boundaries `(?![A-Za-z0-9_+#-])` | `Java` never triggers on `JavaScript` |
| Technical symbols (`C++`, `C#`, `.NET`, `CI/CD`) | Preserved in `textPreprocessor` & custom boundaries | `C` never falsely triggers inside `C++`, `C#`, or `CI/CD` |
| Zero matched / zero missing / zero recognized skills | `scoreCalculator` & `recommendationEngine` guards | Shows `0%`, `No Job Skills Detected`, or `0 missing` banner |
| Division by zero | `totalWeight > 0 ? ... : 0` in `calculateMatchScore` | Safe `0%` score; never `NaN` |
| Very long resume / JD text | Single-pass regex scan + `12,000` char storage cap | Fast matching; safe `LocalStorage` persistence |
| `LocalStorage` unavailable / malformed JSON | `isLocalStorageAvailable()` + `try/catch` + `sanitizeHistoryRecord()` | Falls back gracefully without crashing UI |
| `LocalStorage` quota exceeded | Eviction loop (`trimmed.pop()`) in `useLocalStorage` | Trims oldest records and shows `storageWarning` |
| Editing text or uploading new file after analysis | Reactive `useMemo` re-extraction + reset `removedResumeSkills` | Live skill preview updates immediately |

---

## 12. Performance Architecture

- **Code Splitting / Lazy Loading**: `pdfjs-dist` (~444 KB chunk + ~1.27 MB worker) and `tesseract.js` are imported dynamically (`await import(...)`) only when a user actually uploads a PDF or image, keeping initial landing/paste-mode loads lightweight.
- **Non-Blocking Extraction & Progress Feedback**: Both PDF page iteration and Tesseract OCR execute asynchronously (worker threads / WebAssembly workers) and stream percentage updates to `FilePreview.jsx`, while disabling conflicting actions (`Replace`, `Remove`, `Analyze`) during `status === 'extracting'`.
- **Worker Cleanup**: `extractTextFromImage` explicitly calls `await worker.terminate()` in `finally` to release WASM heap memory after every OCR job.
- **Compiled Matcher Caching**: `DEFAULT_MATCHERS` are compiled and length-sorted once at module load in `skillExtractor.js` rather than rebuilding 100+ `RegExp` objects on every keystroke.
- **Memoized Derivation**: `Analysis.jsx` (`extractedResumeSkills`, `extractedJobSkills`), `FilePreview.jsx` (`previewUrl`), and `AnalysisDashboard.jsx` (`tableRows`) use `useMemo` to prevent unnecessary recalculation on unrelated state updates.
- **Potential Bottleneck**: Very large resumes pasted into `resumeText` trigger `extractResumeSkills` on each keystroke; for extremely large inputs (>50 KB), debouncing `resumeText` before running `useMemo` could further smooth typing latency.

---

## 13. Deployment Architecture

CareerMatch compiles to static HTML, CSS, JavaScript, and Web Worker assets—requiring **zero backend infrastructure**:

- **Development Server**: `npm run dev` launches Vite 8 with HMR.
- **Production Build**: `npm run build` outputs static assets into `dist/` (verified output includes `dist/index.html`, CSS bundle, JS chunks, lazy `pdf-*.js` chunk, and `pdf.worker.min-*.mjs`).
- **Local Preview**: `npm run preview` serves `dist/` locally.
- **Verification Commands**:
  - `npm install` — Install dependencies
  - `npm run dev` — Start local development server
  - `npm run build` — Build production bundle
  - `npm run preview` — Preview production bundle
  - `npm test` — Execute Node test runner (`node --test tests/*.test.js`)
  - `npm run lint` — Run `oxlint` static checks
- **Static Hosting**: Deploy `dist/` directly to Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3 + CloudFront, or Nginx.
- **Environment Variables**: None required.
- **Cross-Session Persistence**: `LocalStorage` persists per origin across browser restarts until cleared by the user or browser storage eviction.

---

## 14. Limitations, Codebase Observations, and Future Scalability

### Current Limitations & Codebase Observations
1. **Dictionary-Bound Matching**: Only the 104 predefined skills (and their aliases/compound expansions) are auto-extracted; niche or emerging tools require manual entry via the preview inputs or Required/Preferred fields.
2. **Job Description Input Mode**: Unlike resumes, job descriptions currently accept pasted/edited text and comma-separated skills only (no PDF/image upload on the JD panel).
3. **Scanned PDFs**: Image-only PDFs are detected and rejected cleanly rather than rasterized to canvas for automatic OCR.
4. **Unused Helper & Starter Files Observed**:
   - `preprocessText()` and `splitIntoSegments()` in `textPreprocessor.js` and `registerCustomSkills()` in `skillNormalizer.js` are exported and tested/available for extension, while the active UI path calls `normalizeTextKeepLines()` and `normalizeSkill()`.
   - `src/App.css` and `src/assets/*` remain unused from Vite's starter template.

### Proposed Future Enhancements (Not Currently Implemented)
- **PDF-to-Canvas OCR Fallback**: Render zero-text PDF pages onto an offscreen `<canvas>` and pass them to `extractTextFromImage`.
- **Exportable PDF / Markdown Match Reports**: Generate downloadable summary reports from `AnalysisDashboard`.
- **Semantic / NLP Skill Extraction**: Optional backend or local WebGPU embedding model to infer contextual skills and seniority beyond exact aliases.
- **Backend API, Auth & Cloud Database**: Optional user accounts, encrypted cloud history sync across devices, multi-resume A/B comparison, and tailored job recommendations.
