# CareerMatch – Architecture Diagrams

This reference compiles all validated Mermaid architecture diagrams for **CareerMatch – Resume & Job Compatibility Analyzer**, derived directly from the implemented codebase.

---

## 1. High-Level System Architecture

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
            Dashboard["AnalysisDashboard.jsx (Dashboard & Recharts)"]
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

---

## 2. Layered Architecture

```mermaid
flowchart TB
    subgraph L1["1. Presentation Layer (src/components/, src/pages/)"]
        P1["Navbar.jsx, Footer.jsx, Home.jsx, HeroSection.jsx"]
        P2["ResumeUpload.jsx, FilePreview.jsx, JobDescriptionInput.jsx"]
        P3["AnalysisDashboard.jsx, MatchScore.jsx, MatchedSkills.jsx, MissingSkills.jsx, SkillPriority.jsx, Recommendations.jsx"]
        P4["History.jsx, HistorySection.jsx"]
    end

    subgraph L2["2. Application & Orchestration Layer"]
        O1["App.jsx (Routing, Active Analysis, Sample Trigger)"]
        O2["Analysis.jsx (Validation, Live Memoized Previews, Override State, Pipeline Execution)"]
    end

    subgraph L3["3. File Processing Layer (src/utils/)"]
        F1["textExtractor.js (detectFileKind, extractTextFromPdf, extractTextFromTxt)"]
        F2["imageOCR.js (extractTextFromImage via Tesseract.js)"]
    end

    subgraph L4["4. Text & Skill Intelligence Layer (src/utils/)"]
        S1["textPreprocessor.js (normalizeTextKeepLines, preprocessText, cleanToken)"]
        S2["skillDictionary.js (DEFAULT_SKILL_DICTIONARY, COMPOUND_SKILL_EXPANSIONS)"]
        S3["skillNormalizer.js (normalizeSkill, deduplicateNormalizedSkills)"]
        S4["skillExtractor.js (extractResumeSkills, extractJobSkills, parseExplicitSkillList)"]
    end

    subgraph L5["5. Matching & Analysis Layer (src/utils/)"]
        M1["matchingEngine.js (matchSkills)"]
        M2["scoreCalculator.js (calculateMatchScore)"]
        M3["priorityCalculator.js (rankMissingSkills)"]
        M4["recommendationEngine.js (generateRecommendations)"]
    end

    subgraph L6["6. Data Persistence Layer (src/hooks/)"]
        D1["useLocalStorage.js (useLocalStorage, useAnalysisHistory, sanitizeHistoryRecord)"]
        D2[("window.localStorage ['careermatch_history_v1']")]
    end

    L1 --> L2
    L2 --> L3
    L2 --> L4
    L2 --> L5
    L2 --> L6
    L3 --> L4
    L4 --> L5
    L6 --> D2
```

---

## 3. Resume File Processing Flow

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

---

## 4. Job Description Processing Flow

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

---

## 5. Skill Extraction and Normalization Flow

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

---

## 6. Matching Engine Flow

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

---

## 7. LocalStorage Data Persistence Flow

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

---

## 8. React Component Interaction Diagram

```mermaid
flowchart TD
    Main["main.jsx"] --> App["App.jsx (activePage, activeAnalysis, useAnalysisHistory)"]
    App --> Navbar["Navbar.jsx (activePage, onNavigate, historyCount)"]
    App --> Footer["Footer.jsx (onNavigate)"]

    App -->|"activePage === 'home'"| Home["Home.jsx"]
    Home --> Hero["HeroSection.jsx (onStartAnalysis, onLoadSample)"]

    App -->|"activePage === 'history'"| History["History.jsx"]
    History --> HistSec["HistorySection.jsx (history, onViewAnalysis, onDeleteAnalysis, onClearHistory, onStartNew)"]

    App -->|"activePage === 'analysis'"| Analysis["Analysis.jsx (Inputs, Live Skills, handleRunAnalysis)"]
    Analysis -->|"Editor Mode"| ResUp["ResumeUpload.jsx (resumeText, fileInfo, extractionState)"]
    Analysis -->|"Editor Mode"| JDIn["JobDescriptionInput.jsx (jobTitle, companyName, jobDescription, explicit skills)"]
    Analysis -->|"Editor Mode"| FilePrev["FilePreview.jsx (fileInfo, extractionState, onRemove, onReplaceClick)"]

    Analysis -->|"Results Mode (activeAnalysis != null)"| Dash["AnalysisDashboard.jsx (analysis, onBackToEditor, onStartNew)"]
    Dash --> MS["MatchScore.jsx (scoreSummary, jobTitle, companyName)"]
    Dash --> Matched["MatchedSkills.jsx (matchedSkills, additionalSkills)"]
    Dash --> Missing["MissingSkills.jsx (missingSkills)"]
    Dash --> Chart["Recharts BarChart (categoryBreakdown)"]
    Dash --> SP["SkillPriority.jsx (rankedMissingSkills)"]
    Dash --> Rec["Recommendations.jsx (recommendations)"]
```
