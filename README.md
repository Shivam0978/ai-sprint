
# PROJECT: Resume–Job Match Checker

## 1. Project Objective

Build a complete, responsive web application called **CareerMatch – Resume & Job Compatibility Analyzer**.

The application should allow users to upload or paste their resumes and compare them against a job description. It should intelligently analyze the resume, identify relevant skills, calculate a weighted compatibility score, detect missing skills, rank those skills by importance, and provide actionable recommendations.

The application must be fully functional. Do not create a UI-only prototype or hardcode analysis results.

The primary objective is to demonstrate strong text processing, data handling, skill extraction, normalization, matching algorithms, and edge-case management.

## 2. Technology Stack

Use the following technologies:

- Frontend: React.js with Vite
- Language: JavaScript (ES6+)
- Styling: Tailwind CSS
- Icons: Lucide React
- Charts: Recharts (optional)
- PDF text extraction: PDF.js or pdfjs-dist
- Image text extraction: Tesseract.js (OCR)
- File handling: Native browser File API
- Storage: Browser LocalStorage

IMPORTANT:
- Do not create a backend.
- Do not use MongoDB, Firebase, Supabase, or any external database.
- Do not require API keys.
- Do not depend on external AI APIs.
- All core analysis must run locally in the browser.
- Keep the code modular and maintainable.

## 3. Application Architecture

Use a modular architecture with separate responsibilities.

Suggested structure:

src/
  components/
    Navbar.jsx
    HeroSection.jsx
    ResumeUpload.jsx
    JobDescriptionInput.jsx
    FilePreview.jsx
    MatchScore.jsx
    MatchedSkills.jsx
    MissingSkills.jsx
    SkillPriority.jsx
    Recommendations.jsx
    AnalysisDashboard.jsx
    HistorySection.jsx
    Footer.jsx

  pages/
    Home.jsx
    Analysis.jsx
    History.jsx

  utils/
    textExtractor.js
    imageOCR.js
    textPreprocessor.js
    skillDictionary.js
    skillNormalizer.js
    skillExtractor.js
    matchingEngine.js
    scoreCalculator.js
    priorityCalculator.js
    recommendationEngine.js

  hooks/
    useLocalStorage.js

  App.jsx
  main.jsx
  index.css

Use a clean modular design. Avoid putting the entire application and matching logic inside a single component.

## 4. Main Application Features

### A. Resume Input and Upload

Provide two methods of entering resume information:

1. Upload a resume.
2. Paste resume text manually.

Supported upload formats:

- PDF (.pdf)
- Images (.png, .jpg, .jpeg, .webp)
- Plain text (.txt)

Requirements:

- Support drag-and-drop uploading.
- Provide a browse-files button.
- Display uploaded filename, file type, file size, and upload status.
- Show an image preview for image files.
- Show a document preview for PDFs.
- Extract text from PDFs using PDF.js.
- Extract text from images using Tesseract.js OCR.
- Extract text from TXT files using File.text().
- Allow users to remove and replace uploaded files.
- Allow users to edit extracted text before analysis.
- Show an extraction progress indicator.
- Handle unsupported files and corrupted documents gracefully.
- Validate empty or unreadable files.

For image uploads, use OCR to recognize text rather than treating image metadata as resume content.

Do not upload user documents to external servers.

### B. Job Description Input

Provide a large text editor where users can paste the complete job description.

Include:
- Job title (optional).
- Company name (optional).
- Job description.
- Required skills.
- Preferred skills.

The system should automatically extract relevant skills from the job description.

Allow users to edit or add manually extracted skills before running the analysis.

Provide a clear-all option.

### C. Text Preprocessing

Before comparing documents, preprocess the extracted text.

Implement:

- Lowercase conversion.
- Whitespace normalization.
- Removal of irrelevant punctuation.
- Safe handling of special characters.
- Duplicate word and skill handling.
- Tokenization.
- Preservation of meaningful technical expressions.

IMPORTANT:
Do not remove symbols that are important in technical skills, such as C++, C#, .NET, Node.js, and CI/CD.

### D. Skill Extraction Engine

Create a comprehensive predefined skill dictionary.

Include categories such as:

1. Programming languages:
   JavaScript, Python, Java, C, C++, C#, TypeScript, PHP, Go, Rust.

2. Frontend:
   HTML, CSS, React, Angular, Vue, Next.js, Tailwind CSS, Bootstrap.

3. Backend:
   Node.js, Express.js, Django, Flask, Spring Boot, REST API, GraphQL.

4. Databases:
   MongoDB, MySQL, PostgreSQL, Redis, Firebase, SQLite.

5. Tools and platforms:
   Git, GitHub, Docker, Kubernetes, AWS, Azure, Linux, Postman.

6. Data and AI:
   Machine Learning, Deep Learning, NLP, TensorFlow, PyTorch, Pandas, NumPy.

7. Testing:
   Jest, Selenium, Cypress, Unit Testing, Integration Testing.

8. Core CS:
   Data Structures, Algorithms, OOP, DBMS, Operating Systems, Computer Networks.

9. Other:
   Cybersecurity, CI/CD, Agile, System Design.

The dictionary should be extensible.

Extract skills from both resume and job description.

Avoid extracting a skill merely because its characters appear inside an unrelated word.

Use word-boundary-aware matching and phrase-aware extraction.

### E. Skill Normalization

This is a critical feature.

Different spellings, abbreviations, versions, and letter cases must map to a common canonical skill.

Examples:

- JS = JavaScript
- NodeJS = Node.js
- Node JS = Node.js
- ReactJS = React
- React.js = React
- Mongo DB = MongoDB
- HTML5 = HTML
- CSS3 = CSS
- PostgreSQL = PostgreSQL
- GitHub = GitHub

Normalization must be case-insensitive.

Create a centralized alias mapping dictionary.

Do not count multiple aliases of the same skill as separate skills.

For example, if the resume contains both JS and JavaScript, count them as one canonical skill.

Be careful not to treat Java and JavaScript as equivalent.

### F. Skill Categorization and Importance

Classify job-description skills into:

- Mandatory / Required
- Preferred
- Optional

Determine importance using:
- Explicit keywords such as required, must-have, mandatory, preferred, and optional.
- Context around each skill.
- Frequency of relevant mentions.

Do not rely exclusively on frequency because repeated words should not artificially inflate importance.

Assign weights:

- Mandatory: 5
- Preferred: 3
- Optional: 1

Allow the scoring engine to use these weights.

When the job description does not explicitly categorize skills, use a reasonable default classification and make the classification editable by the user.

### G. Matching Engine

Compare the normalized resume skills against the normalized job-description skills.

Classify skills into:

1. Matched skills: Present in both.
2. Missing skills: Required by the job but absent from the resume.
3. Additional skills: Present in the resume but not requested by the job.

Use sets or equivalent data structures to avoid duplicate counting.

The results must be generated dynamically from the uploaded or pasted content.

### H. Weighted Match Percentage

Use the following formula:

Match Score = (Sum of weights of matched job skills / Sum of weights of all job skills) × 100

Example:

Job requirements:
- JavaScript: 5
- React: 5
- Node.js: 5
- MongoDB: 3
- Docker: 2

Resume skills:
- JavaScript
- React
- MongoDB

Matched weight = 13

Total weight = 20

Match Score = 65%

Display:
- Overall match percentage.
- Number of matched skills.
- Number of missing skills.
- Total required skills.
- Weighted compatibility score.

Handle zero required skills safely. Never allow division by zero.

Clearly label the result as a skill-based compatibility score, not an actual ATS score or probability of selection.

### I. Missing Skills Priority Ranking

Identify missing skills and rank them according to:

1. Mandatory skills first.
2. Preferred skills second.
3. Optional skills last.

Within the same category, use contextual importance and frequency as secondary ranking factors.

Display:
- Skill name.
- Skill category.
- Priority level.
- Reason for its priority.

Use visual labels:

- High Priority
- Medium Priority
- Low Priority

### J. Recommendation Engine

Generate actionable recommendations based on the analysis.

Examples:

- Your resume is missing Node.js, which is marked as mandatory in this job description.
- Add relevant projects demonstrating React if you have practical experience.
- Highlight your MongoDB experience more clearly.
- Consider learning Docker because it is listed as a preferred skill.

Recommendations must be based on actual analysis results.

Do not invent skills, qualifications, certifications, or work experience for the candidate.

Never suggest adding a skill to the resume unless the candidate genuinely possesses that skill.

Distinguish between:
- Skills to learn.
- Existing skills to highlight.
- Relevant projects or experience to mention if genuinely applicable.

## 5. Results Dashboard

After analysis, display a professional results dashboard.

Include:

### A. Overall Compatibility

- Large circular progress indicator.
- Match percentage.
- Compatibility category.
- Short explanation of the result.

Use these indicative categories:
- 80–100%: Strong Match
- 60–79%: Good Match
- 40–59%: Partial Match
- 0–39%: Low Match

### B. Skill Summary Cards

Create cards for:
- Total job skills.
- Matched skills.
- Missing skills.
- Additional resume skills.

### C. Matched Skills Section

Display matched skills using green indicators.

Group them by category.

### D. Missing Skills Section

Display missing skills using clear priority labels.

Allow filtering by:
- All
- Mandatory
- Preferred
- Optional

### E. Additional Skills Section

Display skills found in the resume but not in the job description.

### F. Skill Comparison

Create a comparison visualization between job requirements and resume skills.

### G. Recommendations

Display personalized recommendations in separate cards.

### H. Detailed Analysis

Show a detailed table:

Skill | Job Importance | Resume Status | Priority

Allow sorting by importance and status.

## 6. LocalStorage Persistence

Use browser LocalStorage as the only persistence mechanism for this version.

Store:

- Previous analyses.
- Resume text.
- Job descriptions.
- Match scores.
- Matched skills.
- Missing skills.
- Additional skills.
- Analysis timestamps.
- Optional job title and company name.

Requirements:

- Save analysis history automatically after successful analysis.
- Allow users to revisit previous analysis results.
- Allow users to delete individual history records.
- Allow users to clear all history.
- Persist data after browser refresh.
- Handle malformed or unavailable LocalStorage gracefully.
- Use unique IDs for each analysis.
- Add reasonable limits to history storage.

IMPORTANT:
Do not store uploaded PDF or image binaries as Base64 in LocalStorage. This can exceed browser storage limits. Store extracted text and analysis metadata instead.

Uploaded files should be processed locally and discarded when no longer needed.

Display a clear notice that analysis data is stored locally in the browser.

## 7. User Interface and Design

Create a polished, modern SaaS-style interface.

Design direction:
- Professional career-tech product.
- Clean, minimal and premium.
- White or very light background.
- Deep navy text.
- Indigo or blue primary accents.
- Green for matched skills.
- Red or orange for missing skills.
- Subtle shadows.
- Rounded cards.
- Consistent spacing.
- Smooth but restrained animations.

Use Lucide React icons.

### Navbar

Include:
- CareerMatch logo.
- Home.
- Analyze Resume.
- History.
- About.

### Landing Page

Include:
- Hero heading: "Know How Well Your Resume Matches Your Dream Job."
- Short explanatory subtitle.
- Primary CTA: Analyze Your Resume.
- Secondary CTA: How It Works.
- Feature highlights.
- Three-step explanation of the process.

### Analysis Page

Use a two-column layout on desktop:

Left:
- Resume upload.
- Resume text editor.
- Job description input.

Right:
- Upload status.
- Extracted skill preview.
- Analyze button.

On mobile, use a single-column layout.

### Results Page

Use a clear dashboard hierarchy.

Top:
- Overall match percentage.
- Compatibility summary.

Middle:
- Matched skills.
- Missing skills.
- Additional skills.

Bottom:
- Priority ranking.
- Recommendations.
- Detailed comparison.

### History Page

Show previous analyses with:
- Job title.
- Company.
- Match score.
- Date.
- View details action.
- Delete action.

Include a friendly empty state when no history exists.

## 8. Edge Cases and Validation

The following cases MUST be handled:

1. Empty resume input.
2. Empty job description.
3. Empty uploaded file.
4. Corrupted PDF.
5. Unsupported file format.
6. Image with no readable text.
7. Duplicate skills.
8. Case variations.
9. Different versions and aliases of the same skill.
10. Java versus JavaScript.
11. No matched skills.
12. No missing skills.
13. No recognized job skills.
14. No recognized resume skills.
15. Very long resume text.
16. Very long job descriptions.
17. LocalStorage quota exceeded.
18. Missing or malformed history records.
19. User changes extracted text before analysis.
20. User uploads a new resume after a previous analysis.

Show understandable error messages. Never let the application crash because of malformed input.

## 9. Performance and Reliability

- Keep analysis processing on the client side.
- Lazy-load PDF.js and Tesseract.js where possible.
- Show progress during PDF extraction and OCR.
- Avoid blocking the UI during long OCR operations.
- Use reusable utility functions.
- Keep matching logic independent from UI components.
- Prevent unnecessary React re-renders.
- Use proper loading, success and error states.
- Ensure responsive behavior on mobile, tablet and desktop.

## 10. Testing Requirements

Test the matching engine with realistic examples.

Example test:

Resume:
"Experienced in JavaScript, ReactJS, NodeJS, Mongo DB and Git."

Job description:
"Looking for a developer skilled in JS, React, Node.js, MongoDB, Docker and AWS."

Expected:
- JavaScript: Matched.
- React: Matched.
- Node.js: Matched.
- MongoDB: Matched.
- Docker: Missing.
- AWS: Missing.
- Git: Additional.

Also verify:
- Java must not match JavaScript.
- JS must match JavaScript.
- Duplicate skill aliases count once.
- Matching is case-insensitive.
- Score calculations are mathematically correct.
- Empty inputs do not cause crashes.
- History survives a page refresh.

## 11. Development Instructions

Follow this implementation sequence:

Phase 1: Initialize the React + Vite application and install dependencies.

Phase 2: Create the responsive application layout and reusable components.

Phase 3: Implement PDF, image and text file extraction.

Phase 4: Implement text preprocessing and skill extraction.

Phase 5: Implement skill normalization and alias mapping.

Phase 6: Implement matching, weighted scoring and missing-skill ranking.

Phase 7: Build the results dashboard and recommendations.

Phase 8: Implement LocalStorage history and retrieval.

Phase 9: Handle all required edge cases.

Phase 10: Test the complete application and fix errors.

Do not stop after generating the initial UI.

Do not leave placeholder functions or fake analysis results.

Do not claim a feature is complete unless it actually works.

## 12. Final Acceptance Criteria

The project is considered complete only when:

- Users can upload PDFs.
- Users can upload images and extract text using OCR.
- Users can upload TXT files.
- Users can paste and edit resume text.
- Users can paste and edit job descriptions.
- Skills are extracted dynamically.
- Skill aliases are normalized correctly.
- Matched and missing skills are identified correctly.
- A weighted match percentage is calculated.
- Missing skills are ranked by importance.
- Useful recommendations are generated.
- Previous analyses are saved in LocalStorage.
- Users can revisit and delete previous analyses.
- All major edge cases are handled.
- The interface works on desktop and mobile.
- No external backend or API key is required.

## Final Instruction

Prioritize correctness, completeness, and reliability over unnecessary complexity.

Build this as a real, usable application suitable for a competitive one-hour AI development challenge.

First inspect the existing project directory. If a project already exists, preserve its working structure and dependencies wherever possible. Do not unnecessarily overwrite existing files.

Implement the application, run it, test all essential workflows, and fix any errors before declaring completion.

At the end, provide:
1. A summary of implemented features.
2. Project folder structure.
3. Installation and execution commands.
4. Known limitations, if any.
5. Test results and any remaining issues.

Do not merely explain how to build it. Actually implement the complete application.
