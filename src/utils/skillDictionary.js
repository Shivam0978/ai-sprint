/**
 * Comprehensive, extensible predefined skill dictionary grouped by domain category.
 */

export const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frontend',
  'Backend',
  'Databases',
  'Tools & Platforms',
  'Data & AI',
  'Testing',
  'Core CS',
  'Other',
];

/**
 * Each entry defines:
 * - name: Canonical display name
 * - category: Primary category from SKILL_CATEGORIES
 * - aliases: Case-insensitive alternate spellings/abbreviations
 * - caseSensitiveAliases: Aliases that require exact uppercase matching in prose (to prevent false positives like 'c', 'r', 'go', 'os')
 */
export const DEFAULT_SKILL_DICTIONARY = [
  // 1. Programming Languages
  {
    name: 'JavaScript',
    category: 'Programming Languages',
    aliases: ['javascript', 'js', 'ecmascript', 'es6', 'es6+', 'es2015', 'vanilla js', 'vanilla javascript'],
  },
  {
    name: 'Python',
    category: 'Programming Languages',
    aliases: ['python', 'python3', 'python 3', 'py'],
  },
  {
    name: 'Java',
    category: 'Programming Languages',
    aliases: ['java', 'core java', 'java se', 'java ee', 'jdk'],
  },
  {
    name: 'C',
    category: 'Programming Languages',
    aliases: ['c language', 'c programming', 'ansi c'],
    caseSensitiveAliases: ['C'],
  },
  {
    name: 'C++',
    category: 'Programming Languages',
    aliases: ['c++', 'cpp', 'cplusplus', 'c plus plus'],
  },
  {
    name: 'C#',
    category: 'Programming Languages',
    aliases: ['c#', 'csharp', 'c-sharp', 'c sharp'],
  },
  {
    name: 'TypeScript',
    category: 'Programming Languages',
    aliases: ['typescript', 'ts'],
  },
  {
    name: 'PHP',
    category: 'Programming Languages',
    aliases: ['php', 'php7', 'php8'],
  },
  {
    name: 'Go',
    category: 'Programming Languages',
    aliases: ['golang', 'go lang', 'go programming'],
    caseSensitiveAliases: ['Go'],
  },
  {
    name: 'Rust',
    category: 'Programming Languages',
    aliases: ['rust', 'rustlang', 'rust lang'],
  },
  {
    name: 'Ruby',
    category: 'Programming Languages',
    aliases: ['ruby'],
  },
  {
    name: 'Swift',
    category: 'Programming Languages',
    aliases: ['swift'],
  },
  {
    name: 'Kotlin',
    category: 'Programming Languages',
    aliases: ['kotlin'],
  },
  {
    name: 'Scala',
    category: 'Programming Languages',
    aliases: ['scala'],
  },
  {
    name: 'R',
    category: 'Programming Languages',
    aliases: ['r language', 'r programming', 'rstudio'],
    caseSensitiveAliases: ['R'],
  },
  {
    name: 'SQL',
    category: 'Programming Languages',
    aliases: ['sql', 't-sql', 'pl/sql', 'structured query language'],
  },
  {
    name: 'Bash',
    category: 'Programming Languages',
    aliases: ['bash', 'shell scripting', 'shell script', 'zsh'],
  },

  // 2. Frontend
  {
    name: 'HTML',
    category: 'Frontend',
    aliases: ['html', 'html5', 'html 5'],
  },
  {
    name: 'CSS',
    category: 'Frontend',
    aliases: ['css', 'css3', 'css 3'],
  },
  {
    name: 'React',
    category: 'Frontend',
    aliases: ['react', 'reactjs', 'react.js', 'react js'],
  },
  {
    name: 'Angular',
    category: 'Frontend',
    aliases: ['angular', 'angularjs', 'angular.js', 'angular js'],
  },
  {
    name: 'Vue',
    category: 'Frontend',
    aliases: ['vue', 'vuejs', 'vue.js', 'vue js', 'vue3'],
  },
  {
    name: 'Next.js',
    category: 'Frontend',
    aliases: ['next.js', 'nextjs', 'next js'],
  },
  {
    name: 'Tailwind CSS',
    category: 'Frontend',
    aliases: ['tailwind css', 'tailwindcss', 'tailwind'],
  },
  {
    name: 'Bootstrap',
    category: 'Frontend',
    aliases: ['bootstrap', 'bootstrap5', 'bootstrap 5'],
  },
  {
    name: 'Redux',
    category: 'Frontend',
    aliases: ['redux', 'redux toolkit', 'rtk'],
  },
  {
    name: 'Sass',
    category: 'Frontend',
    aliases: ['sass', 'scss'],
  },
  {
    name: 'Svelte',
    category: 'Frontend',
    aliases: ['svelte', 'sveltekit'],
  },
  {
    name: 'Material UI',
    category: 'Frontend',
    aliases: ['material ui', 'mui', 'material-ui'],
  },
  {
    name: 'Vite',
    category: 'Frontend',
    aliases: ['vite', 'vitejs'],
  },
  {
    name: 'Webpack',
    category: 'Frontend',
    aliases: ['webpack'],
  },

  // 3. Backend
  {
    name: 'Node.js',
    category: 'Backend',
    aliases: ['node.js', 'nodejs', 'node js'],
  },
  {
    name: 'Express.js',
    category: 'Backend',
    aliases: ['express.js', 'expressjs', 'express js'],
    caseSensitiveAliases: ['Express'],
  },
  {
    name: 'Django',
    category: 'Backend',
    aliases: ['django', 'django rest framework', 'drf'],
  },
  {
    name: 'Flask',
    category: 'Backend',
    aliases: ['flask'],
  },
  {
    name: 'FastAPI',
    category: 'Backend',
    aliases: ['fastapi', 'fast api'],
  },
  {
    name: 'Spring Boot',
    category: 'Backend',
    aliases: ['spring boot', 'springboot', 'spring-boot', 'spring framework', 'spring mvc'],
  },
  {
    name: 'REST API',
    category: 'Backend',
    aliases: ['rest api', 'rest apis', 'restful api', 'restful apis', 'restful'],
    caseSensitiveAliases: ['REST'],
  },
  {
    name: 'GraphQL',
    category: 'Backend',
    aliases: ['graphql', 'graph ql', 'apollo graphql'],
  },
  {
    name: '.NET',
    category: 'Backend',
    aliases: ['.net', 'dotnet', 'dot net', '.net core', 'asp.net', 'asp.net core'],
  },
  {
    name: 'NestJS',
    category: 'Backend',
    aliases: ['nestjs', 'nest.js', 'nest js'],
  },
  {
    name: 'Ruby on Rails',
    category: 'Backend',
    aliases: ['ruby on rails', 'rails', 'ror'],
  },
  {
    name: 'Laravel',
    category: 'Backend',
    aliases: ['laravel'],
  },
  {
    name: 'Microservices',
    category: 'Backend',
    aliases: ['microservices', 'microservice', 'microservice architecture', 'microservices architecture'],
  },

  // 4. Databases
  {
    name: 'MongoDB',
    category: 'Databases',
    aliases: ['mongodb', 'mongo db', 'mongo', 'mongoose'],
  },
  {
    name: 'MySQL',
    category: 'Databases',
    aliases: ['mysql', 'my sql'],
  },
  {
    name: 'PostgreSQL',
    category: 'Databases',
    aliases: ['postgresql', 'postgres', 'psql', 'postgre sql'],
  },
  {
    name: 'Redis',
    category: 'Databases',
    aliases: ['redis'],
  },
  {
    name: 'Firebase',
    category: 'Databases',
    aliases: ['firebase', 'firestore'],
  },
  {
    name: 'SQLite',
    category: 'Databases',
    aliases: ['sqlite', 'sqlite3'],
  },
  {
    name: 'DynamoDB',
    category: 'Databases',
    aliases: ['dynamodb', 'dynamo db'],
  },
  {
    name: 'Elasticsearch',
    category: 'Databases',
    aliases: ['elasticsearch', 'elastic search'],
  },
  {
    name: 'Oracle',
    category: 'Databases',
    aliases: ['oracle db', 'oracle database', 'oracle sql'],
  },
  {
    name: 'Prisma',
    category: 'Databases',
    aliases: ['prisma', 'prisma orm'],
  },
  {
    name: 'Supabase',
    category: 'Databases',
    aliases: ['supabase'],
  },

  // 5. Tools & Platforms
  {
    name: 'Git',
    category: 'Tools & Platforms',
    aliases: ['git', 'git scm'],
  },
  {
    name: 'GitHub',
    category: 'Tools & Platforms',
    aliases: ['github', 'git hub', 'github actions'],
  },
  {
    name: 'GitLab',
    category: 'Tools & Platforms',
    aliases: ['gitlab', 'git lab', 'gitlab ci'],
  },
  {
    name: 'Docker',
    category: 'Tools & Platforms',
    aliases: ['docker', 'docker compose', 'docker-compose', 'containerization'],
  },
  {
    name: 'Kubernetes',
    category: 'Tools & Platforms',
    aliases: ['kubernetes', 'k8s'],
  },
  {
    name: 'AWS',
    category: 'Tools & Platforms',
    aliases: ['aws', 'amazon web services', 'ec2', 's3', 'aws lambda'],
  },
  {
    name: 'Azure',
    category: 'Tools & Platforms',
    aliases: ['azure', 'microsoft azure', 'ms azure'],
  },
  {
    name: 'Google Cloud',
    category: 'Tools & Platforms',
    aliases: ['google cloud', 'google cloud platform', 'gcp'],
  },
  {
    name: 'Linux',
    category: 'Tools & Platforms',
    aliases: ['linux', 'ubuntu', 'centos', 'debian', 'unix'],
  },
  {
    name: 'Postman',
    category: 'Tools & Platforms',
    aliases: ['postman'],
  },
  {
    name: 'Jira',
    category: 'Tools & Platforms',
    aliases: ['jira'],
  },
  {
    name: 'Jenkins',
    category: 'Tools & Platforms',
    aliases: ['jenkins'],
  },
  {
    name: 'Terraform',
    category: 'Tools & Platforms',
    aliases: ['terraform'],
  },
  {
    name: 'Nginx',
    category: 'Tools & Platforms',
    aliases: ['nginx'],
  },

  // 6. Data & AI
  {
    name: 'Machine Learning',
    category: 'Data & AI',
    aliases: ['machine learning', 'ml'],
  },
  {
    name: 'Deep Learning',
    category: 'Data & AI',
    aliases: ['deep learning', 'neural networks', 'dl'],
  },
  {
    name: 'NLP',
    category: 'Data & AI',
    aliases: ['nlp', 'natural language processing'],
  },
  {
    name: 'TensorFlow',
    category: 'Data & AI',
    aliases: ['tensorflow', 'tensor flow'],
  },
  {
    name: 'PyTorch',
    category: 'Data & AI',
    aliases: ['pytorch', 'py torch'],
  },
  {
    name: 'Pandas',
    category: 'Data & AI',
    aliases: ['pandas'],
  },
  {
    name: 'NumPy',
    category: 'Data & AI',
    aliases: ['numpy', 'num py'],
  },
  {
    name: 'Scikit-learn',
    category: 'Data & AI',
    aliases: ['scikit-learn', 'scikit learn', 'scikitlearn', 'sklearn'],
  },
  {
    name: 'Data Analysis',
    category: 'Data & AI',
    aliases: ['data analysis', 'data analytics'],
  },
  {
    name: 'Power BI',
    category: 'Data & AI',
    aliases: ['power bi', 'powerbi'],
  },
  {
    name: 'Tableau',
    category: 'Data & AI',
    aliases: ['tableau'],
  },
  {
    name: 'Apache Spark',
    category: 'Data & AI',
    aliases: ['apache spark', 'pyspark'],
    caseSensitiveAliases: ['Spark'],
  },

  // 7. Testing
  {
    name: 'Jest',
    category: 'Testing',
    aliases: ['jest'],
  },
  {
    name: 'Selenium',
    category: 'Testing',
    aliases: ['selenium', 'selenium webdriver'],
  },
  {
    name: 'Cypress',
    category: 'Testing',
    aliases: ['cypress'],
  },
  {
    name: 'Playwright',
    category: 'Testing',
    aliases: ['playwright'],
  },
  {
    name: 'Vitest',
    category: 'Testing',
    aliases: ['vitest'],
  },
  {
    name: 'JUnit',
    category: 'Testing',
    aliases: ['junit'],
  },
  {
    name: 'PyTest',
    category: 'Testing',
    aliases: ['pytest', 'py.test'],
  },
  {
    name: 'Unit Testing',
    category: 'Testing',
    aliases: ['unit testing', 'unit test', 'unit tests', 'tdd', 'test driven development', 'test-driven development'],
  },
  {
    name: 'Integration Testing',
    category: 'Testing',
    aliases: ['integration testing', 'integration test', 'integration tests', 'e2e testing', 'end-to-end testing'],
  },

  // 8. Core CS
  {
    name: 'Data Structures',
    category: 'Core CS',
    aliases: ['data structures', 'data structure'],
  },
  {
    name: 'Algorithms',
    category: 'Core CS',
    aliases: ['algorithms', 'algorithm', 'algorithmic problem solving'],
  },
  {
    name: 'OOP',
    category: 'Core CS',
    aliases: ['oop', 'oops', 'object oriented programming', 'object-oriented programming', 'object oriented design'],
  },
  {
    name: 'DBMS',
    category: 'Core CS',
    aliases: ['dbms', 'database management system', 'database management systems', 'rdbms'],
  },
  {
    name: 'Operating Systems',
    category: 'Core CS',
    aliases: ['operating systems', 'operating system'],
    caseSensitiveAliases: ['OS'],
  },
  {
    name: 'Computer Networks',
    category: 'Core CS',
    aliases: ['computer networks', 'computer networking', 'networking', 'tcp/ip'],
  },
  {
    name: 'System Design',
    category: 'Core CS',
    aliases: ['system design', 'systems design', 'distributed systems'],
  },

  // 9. Other
  {
    name: 'Cybersecurity',
    category: 'Other',
    aliases: ['cybersecurity', 'cyber security', 'information security', 'infosec', 'application security', 'owasp'],
  },
  {
    name: 'CI/CD',
    category: 'Other',
    aliases: ['ci/cd', 'cicd', 'ci cd', 'ci-cd', 'continuous integration', 'continuous deployment', 'continuous delivery'],
  },
  {
    name: 'Agile',
    category: 'Other',
    aliases: ['agile', 'agile methodology', 'scrum', 'kanban'],
  },
  {
    name: 'DevOps',
    category: 'Other',
    aliases: ['devops', 'dev ops'],
  },
  {
    name: 'UI/UX',
    category: 'Other',
    aliases: ['ui/ux', 'ux/ui', 'ui ux', 'user experience', 'user interface design', 'figma'],
  },
  {
    name: 'WebSockets',
    category: 'Other',
    aliases: ['websockets', 'websocket', 'socket.io'],
  },
  {
    name: 'OAuth / JWT',
    category: 'Other',
    aliases: ['oauth', 'oauth2', 'oauth 2.0', 'jwt', 'json web token', 'json web tokens'],
  },
];

/**
 * Compound shorthand tokens that expand to multiple canonical skills.
 */
export const COMPOUND_SKILL_EXPANSIONS = {
  dsa: ['Data Structures', 'Algorithms'],
  mern: ['MongoDB', 'Express.js', 'React', 'Node.js'],
  mean: ['MongoDB', 'Express.js', 'Angular', 'Node.js'],
  lamp: ['Linux', 'MySQL', 'PHP'],
};

/**
 * Build an extensible skill dictionary merging defaults with any custom skills.
 *
 * @param {Array<{name: string, category?: string, aliases?: string[]}>} customSkills
 * @returns {Array}
 */
export function buildSkillDictionary(customSkills = []) {
  const map = new Map();

  for (const entry of DEFAULT_SKILL_DICTIONARY) {
    map.set(entry.name.toLowerCase(), {
      ...entry,
      aliases: [...entry.aliases],
      caseSensitiveAliases: [...(entry.caseSensitiveAliases || [])],
    });
  }

  for (const custom of customSkills) {
    if (!custom || !custom.name || !custom.name.trim()) continue;
    const cleanName = custom.name.trim();
    const key = cleanName.toLowerCase();
    if (map.has(key)) {
      const existing = map.get(key);
      const mergedAliases = new Set([
        ...existing.aliases,
        ...(custom.aliases || []).map((a) => a.toLowerCase().trim()),
      ]);
      existing.aliases = Array.from(mergedAliases);
    } else {
      map.set(key, {
        name: cleanName,
        category: SKILL_CATEGORIES.includes(custom.category) ? custom.category : 'Other',
        aliases: Array.from(
          new Set([key, ...(custom.aliases || []).map((a) => a.toLowerCase().trim()).filter(Boolean)])
        ),
        caseSensitiveAliases: [],
      });
    }
  }

  return Array.from(map.values());
}
