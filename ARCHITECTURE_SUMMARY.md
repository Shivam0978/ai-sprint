# CareerMatch – Architecture Summary

## Overview
**CareerMatch – Resume & Job Compatibility Analyzer** is a zero-backend, client-side React Single-Page Application (SPA) that analyzes resume compatibility against job descriptions directly inside the user's browser. It eliminates server-side PII exposure, external AI API dependencies, and API key requirements by combining browser-native file extraction, deterministic skill intelligence, weighted scoring, and `LocalStorage` persistence.

---

## Major Architectural Decisions

1. **100% Client-Side Execution (No Backend / No External DB)**
   - **Decision**: Run PDF parsing (`pdfjs-dist`), OCR (`tesseract.js`), text preprocessing, skill extraction, weighted scoring, and persistence exclusively in the browser.
   - **Rationale**: Resumes contain sensitive personal data; client-side execution preserves user privacy, removes network latency for analysis, and enables static-site deployment.
2. **Lazy Loading Heavy Extraction Engines**
   - **Decision**: Dynamically import `pdfjs-dist` (with Vite `?url` local worker bundling) and `tesseract.js` inside `textExtractor.js` and `imageOCR.js` only when users upload PDF or image files.
   - **Rationale**: Keeps initial page rendering fast for users who paste text or upload `.txt` files while still supporting rich client-side extraction when needed.
3. **Boundary-Aware & Symbol-Preserving Skill Matching**
   - **Decision**: Use custom ES2018 lookaround regular expressions (`buildAliasRegex`) sorted longest-alias-first, combined with case-sensitive prose guards (`C`, `R`, `Go`, `OS`, `REST`, `Express`, `Spark`) and a centralized `ALIAS_MAP`.
   - **Rationale**: Standard `\b` word boundaries fail on `C++`, `C#`, `.NET`, `Node.js`, and `CI/CD`, and naive substring matching falsely conflates `Java` with `JavaScript` or `C` with `CI/CD`.
4. **Weighted & Editable Importance Scoring**
   - **Decision**: Classify job requirements into `Mandatory` (`5×`), `Preferred` (`3×`), and `Optional` (`1×`) using section headers, inline cues, and explicit skill fields, while allowing users to override weights in the UI before scoring.
   - **Rationale**: Prevents repeated buzzwords from distorting match percentages and makes scoring transparent (`(Matched Weight / Total Weight) × 100`).
5. **Text-Only LocalStorage Persistence with Quota Protection**
   - **Decision**: Persist only extracted text (capped at 12,000 chars per field), normalized skill lists, scores, and recommendations in `careermatch_history_v1` (max 25 records)—never raw PDF or image binaries.
   - **Rationale**: Avoids exhausting the ~5–10 MB browser `LocalStorage` limit; `sanitizeHistoryRecord()` and `QuotaExceededError` eviction ensure corrupted or oversized entries never crash the app.
6. **Lightweight React State Architecture**
   - **Decision**: Manage state via React `useState`, `useMemo`, and the custom `useAnalysisHistory` hook without Redux or Context API.
   - **Rationale**: State flows cleanly across `App.jsx` → `Analysis.jsx` / `History.jsx` with minimal boilerplate.

---

## Verified Technology Stack

| Layer | Technology | Version (`package.json`) | Purpose |
| :--- | :--- | :--- | :--- |
| UI Framework | React & React DOM | `^19.3.1` | Component UI, state, memoization |
| Build Tool | Vite & `@vitejs/plugin-react` | `^8.4.0` / `^6.3.0` | Dev server, HMR, static production bundling |
| Styling | Tailwind CSS & `@tailwindcss/vite` | `^4.3.5` | Responsive utility-first styling |
| Icons | Lucide React | `^1.85.0` | Navigation, status, and dashboard icons |
| Charts | Recharts | `^3.11.3` | Stacked category skill comparison bar chart |
| PDF Parser | `pdfjs-dist` | `^6.5.438` | Page-by-page client-side PDF text extraction |
| Image OCR | `tesseract.js` | `^7.0.0` | WebAssembly OCR for PNG/JPG/WEBP resumes |
| Browser APIs | File API & `LocalStorage` | Native | File reading (`File.text`, `arrayBuffer`), Blob previews, history persistence |

---

## Main Processing Pipelines

1. **Resume Ingestion Pipeline**:
   `ResumeUpload.jsx` → `extractResumeFromFile()` (`textExtractor.js`) → Validates type/size → Branches to `pdfjs-dist` (`.pdf`), `extractTextFromImage()` via `tesseract.js` (`.png`/`.jpg`/`.webp`), or `File.text()` (`.txt`) → Streams progress to `FilePreview.jsx` → Populates editable `resumeText`.
2. **Skill Extraction & Normalization Pipeline**:
   `normalizeTextKeepLines()` (`textPreprocessor.js`) → `extractResumeSkills()` / `extractJobSkills()` (`skillExtractor.js`) → `DEFAULT_SKILL_DICTIONARY` (104 skills, 9 categories, 4 compound expansions) → `normalizeSkill()` (`skillNormalizer.js`) → Deduplicated canonical sets with JD importance weights.
3. **Matching, Scoring & Recommendation Pipeline**:
   `matchSkills()` (`matchingEngine.js`) → Partitions into `matchedSkills`, `missingSkills`, `additionalSkills` → `calculateMatchScore()` (`scoreCalculator.js`) computes weighted percentage + tier → `rankMissingSkills()` (`priorityCalculator.js`) ranks gaps → `generateRecommendations()` (`recommendationEngine.js`) builds grounded action cards.
4. **Results & Persistence Pipeline**:
   `Analysis.jsx` packages `analysisRecord` → `saveAnalysis()` (`useLocalStorage.js`) sanitizes and stores JSON in `careermatch_history_v1` → `AnalysisDashboard.jsx` renders gauge, cards, Recharts chart, priority list, recommendations, and sortable table → `HistorySection.jsx` lists/reopens/deletes saved runs.
