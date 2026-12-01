import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  FileText,
  Layers,
  Lock,
  ScanText,
  Sparkles,
  Target,
  UploadCloud,
} from 'lucide-react';

export default function HeroSection({ onStartAnalysis, onLoadSample }) {
  const features = [
    {
      icon: ScanText,
      title: 'PDF, Image OCR & Text Extraction',
      description:
        'Upload PDFs via PDF.js, scanned resume images via Tesseract.js OCR, or plain text files—processed strictly in your browser.',
    },
    {
      icon: Cpu,
      title: 'Smart Skill Normalization',
      description:
        'Automatically unifies aliases like JS → JavaScript, ReactJS → React, and NodeJS → Node.js without confusing Java and JavaScript.',
    },
    {
      icon: Target,
      title: 'Weighted Compatibility Scoring',
      description:
        'Classifies job skills into Mandatory (5×), Preferred (3×), and Optional (1×) weights to calculate an objective skill overlap score.',
    },
    {
      icon: Layers,
      title: 'Prioritized Skill Gap Ranking',
      description:
        'Ranks missing requirements by importance and context so you know exactly which gaps matter most before applying.',
    },
    {
      icon: BarChart3,
      title: 'Interactive Visual Dashboard',
      description:
        'Review matched vs. missing breakdowns, additional strengths, filterable gap cards, and a sortable requirement table.',
    },
    {
      icon: Lock,
      title: 'Private Browser LocalStorage',
      description:
        'Zero external servers, API keys, or cloud uploads. Your extracted text and past analyses stay locally in your browser.',
    },
  ];

  const steps = [
    {
      step: '01',
      icon: UploadCloud,
      title: 'Upload or Paste Your Resume',
      description:
        'Drop a PDF, PNG/JPG/WEBP image, or TXT file—or paste your resume directly. Review and edit the extracted text anytime.',
    },
    {
      step: '02',
      icon: FileText,
      title: 'Add the Job Description',
      description:
        'Paste the target job posting along with optional title, company, and explicit skills. Adjust extracted requirement weights as needed.',
    },
    {
      step: '03',
      icon: Sparkles,
      title: 'Inspect Match Score & Action Plan',
      description:
        'Get your weighted skill compatibility percentage, prioritized missing skills, category comparison, and grounded recommendations.',
    },
  ];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Client-Side Skill Intelligence • No API Keys Required</span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Know How Well Your Resume Matches Your Dream Job.
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
              Upload your resume in PDF, image, or text format and compare it against any job
              description. CareerMatch normalizes technical skills, calculates a weighted
              compatibility score, ranks missing skills by priority, and delivers grounded
              recommendations—all locally in your browser.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <button
                type="button"
                onClick={onStartAnalysis}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:bg-indigo-700 hover:shadow-lg sm:w-auto"
              >
                <span>Analyze Your Resume</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <a
                href="#how-it-works"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 sm:w-auto"
              >
                <span>How It Works</span>
              </a>

              {onLoadSample && (
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-3.5 text-sm font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 sm:w-auto"
                >
                  <span>Try Sample Match</span>
                </button>
              )}
            </div>

            {/* Trust indicators */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                PDF.js &amp; Tesseract OCR
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                85+ Normalized Tech Skills
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Zero Server Uploads
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works (3-Step Explanation) */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
            How It Works
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Three Steps to Clearer Applications
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Transparent, deterministic text processing and weighted matching—never a black-box guess.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-2xl font-extrabold text-slate-200">{item.step}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="about-section" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold tracking-widest text-indigo-600 uppercase">
            Built for Accuracy &amp; Privacy
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Engineered Beyond Simple Keyword Counting
          </h2>
          <p className="mt-3 text-base text-slate-600">
            CareerMatch preserves technical syntax like C++, C#, .NET, Node.js, and CI/CD while
            eliminating duplicate alias inflation.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
