export interface TechStackOption {
  name: string;
  category: string;
  aliases?: readonly string[];
}

export const TECH_STACK_CATALOG: readonly TechStackOption[] = [
  // Language
  { name: "JavaScript", category: "Language", aliases: ["js", "ecmascript", "es6"] },
  { name: "TypeScript", category: "Language", aliases: ["ts"] },
  { name: "Python", category: "Language", aliases: ["py", "python3"] },
  { name: "Kotlin", category: "Language", aliases: ["kt"] },
  { name: "Java", category: "Language" },
  { name: "Dart", category: "Language" },
  { name: "PHP", category: "Language" },
  { name: "Go", category: "Language", aliases: ["golang"] },
  { name: "Rust", category: "Language" },
  { name: "C", category: "Language" },
  { name: "C++", category: "Language", aliases: ["cpp"] },
  { name: "C#", category: "Language", aliases: ["csharp"] },
  { name: "Swift", category: "Language" },
  { name: "Ruby", category: "Language" },
  { name: "SQL", category: "Language" },
  { name: "HTML5", category: "Language", aliases: ["html"] },
  { name: "CSS3", category: "Language", aliases: ["css", "css native"] },
  { name: "Bash", category: "Language", aliases: ["shell", "sh"] },
  { name: "R", category: "Language" },

  // Frontend
  { name: "React", category: "Frontend", aliases: ["react.js", "reactjs", "react js"] },
  { name: "Next.js", category: "Frontend", aliases: ["next", "nextjs", "next js"] },
  { name: "Vue.js", category: "Frontend", aliases: ["vue", "vuejs", "vue js"] },
  { name: "Nuxt.js", category: "Frontend", aliases: ["nuxt", "nuxtjs"] },
  { name: "Angular", category: "Frontend", aliases: ["angularjs"] },
  { name: "Svelte", category: "Frontend" },
  { name: "SvelteKit", category: "Frontend", aliases: ["svelte kit"] },
  { name: "Astro", category: "Frontend" },
  { name: "Vite", category: "Frontend", aliases: ["vitejs"] },
  {
    name: "React Router",
    category: "Frontend",
    aliases: ["react router dom", "react-router", "react-router-dom"],
  },
  { name: "Redux", category: "Frontend", aliases: ["redux toolkit", "rtk"] },
  { name: "Zustand", category: "Frontend" },
  { name: "TanStack Query", category: "Frontend", aliases: ["react query", "react-query"] },
  { name: "Tailwind CSS", category: "Frontend", aliases: ["tailwind", "tailwindcss"] },
  { name: "Bootstrap", category: "Frontend" },
  { name: "Sass", category: "Frontend", aliases: ["scss"] },
  { name: "Material UI", category: "Frontend", aliases: ["mui", "material-ui"] },
  { name: "Chakra UI", category: "Frontend", aliases: ["chakra"] },
  { name: "shadcn/ui", category: "Frontend", aliases: ["shadcn", "shadcn ui"] },
  { name: "Framer Motion", category: "Frontend", aliases: ["framer"] },
  { name: "Three.js", category: "Frontend", aliases: ["three", "threejs"] },
  { name: "WebGL", category: "Frontend" },
  { name: "Chart.js", category: "Frontend", aliases: ["chartjs"] },
  { name: "Recharts", category: "Frontend" },
  { name: "D3.js", category: "Frontend", aliases: ["d3"] },
  { name: "Axios", category: "Frontend" },
  { name: "PWA", category: "Frontend", aliases: ["progressive web app"] },
  { name: "SVG", category: "Frontend", aliases: ["svg assets"] },

  // Backend
  { name: "Node.js", category: "Backend", aliases: ["node", "nodejs", "node js"] },
  { name: "Express.js", category: "Backend", aliases: ["express", "expressjs"] },
  { name: "NestJS", category: "Backend", aliases: ["nest", "nest.js"] },
  { name: "Fastify", category: "Backend" },
  { name: "Hono", category: "Backend" },
  { name: "FastAPI", category: "Backend", aliases: ["fast api"] },
  { name: "Django", category: "Backend" },
  { name: "Flask", category: "Backend" },
  { name: "Pyramid", category: "Backend", aliases: ["pyramid framework"] },
  { name: "Waitress", category: "Backend" },
  { name: "Spring Boot", category: "Backend", aliases: ["spring"] },
  { name: "Laravel", category: "Backend" },
  { name: "CodeIgniter", category: "Backend", aliases: ["ci4", "ci3"] },
  { name: "Ruby on Rails", category: "Backend", aliases: ["rails", "ror"] },
  { name: "ASP.NET Core", category: "Backend", aliases: ["aspnet", ".net", "dotnet"] },
  { name: "Gin", category: "Backend", aliases: ["gin gonic"] },
  { name: "Echo", category: "Backend", aliases: ["labstack echo"] },
  { name: "Fiber", category: "Backend", aliases: ["gofiber"] },
  { name: "Actix Web", category: "Backend", aliases: ["actix"] },
  { name: "Axum", category: "Backend" },
  { name: "GraphQL", category: "Backend" },
  { name: "REST API", category: "Backend", aliases: ["rest", "restful api"] },
  { name: "tRPC", category: "Backend" },
  { name: "WebSocket", category: "Backend", aliases: ["websockets", "ws"] },
  { name: "Socket.IO", category: "Backend", aliases: ["socketio"] },
  { name: "gRPC", category: "Backend" },
  { name: "RabbitMQ", category: "Backend" },
  { name: "Apache Kafka", category: "Backend", aliases: ["kafka"] },
  { name: "Celery", category: "Backend" },
  { name: "BullMQ", category: "Backend" },

  // Database & ORM
  { name: "PostgreSQL", category: "Database & ORM", aliases: ["postgres", "postgre", "psql"] },
  { name: "MySQL", category: "Database & ORM" },
  { name: "MariaDB", category: "Database & ORM" },
  { name: "SQLite", category: "Database & ORM" },
  { name: "SQL Server", category: "Database & ORM", aliases: ["mssql", "microsoft sql server"] },
  { name: "Oracle DB", category: "Database & ORM", aliases: ["oracle", "oracle database"] },
  { name: "MongoDB", category: "Database & ORM", aliases: ["mongo"] },
  { name: "Redis", category: "Database & ORM" },
  { name: "Firebase", category: "Database & ORM", aliases: ["firestore"] },
  { name: "Supabase", category: "Database & ORM" },
  { name: "Neon", category: "Database & ORM", aliases: ["neondb", "neon db", "neon postgres"] },
  { name: "Neon Object Storage", category: "Database & ORM", aliases: ["files sdk", "files-sdk"] },
  { name: "PlanetScale", category: "Database & ORM" },
  { name: "Turso", category: "Database & ORM", aliases: ["libsql"] },
  { name: "Upstash", category: "Database & ORM" },
  { name: "DynamoDB", category: "Database & ORM" },
  { name: "Cassandra", category: "Database & ORM" },
  { name: "ClickHouse", category: "Database & ORM" },
  { name: "Elasticsearch", category: "Database & ORM", aliases: ["elastic"] },
  { name: "Prisma", category: "Database & ORM", aliases: ["prisma orm"] },
  { name: "Drizzle ORM", category: "Database & ORM", aliases: ["drizzle"] },
  { name: "SQLAlchemy", category: "Database & ORM", aliases: ["sql alchemy"] },
  { name: "GeoAlchemy2", category: "GIS & Maps" },
  { name: "Alembic", category: "Database & ORM" },
  { name: "TypeORM", category: "Database & ORM" },
  { name: "Knex.js", category: "Database & ORM", aliases: ["knex"] },
  { name: "Mongoose", category: "Database & ORM" },
  { name: "Sequelize", category: "Database & ORM" },
  { name: "Eloquent ORM", category: "Database & ORM", aliases: ["eloquent"] },
  { name: "GORM", category: "Database & ORM" },
  { name: "Hibernate", category: "Database & ORM" },

  // Mobile
  { name: "Jetpack Compose", category: "Mobile", aliases: ["compose"] },
  { name: "Android SDK", category: "Mobile", aliases: ["android"] },
  { name: "Ktor", category: "Mobile", aliases: ["ktor client"] },
  { name: "Flutter", category: "Mobile" },
  { name: "React Native", category: "Mobile", aliases: ["rn"] },
  { name: "Expo", category: "Mobile" },
  { name: "SwiftUI", category: "Mobile" },
  { name: "Ionic", category: "Mobile" },
  { name: "Capacitor", category: "Mobile" },
  { name: "Room", category: "Mobile", aliases: ["room db", "room database"] },
  { name: "SQLDelight", category: "Mobile" },
  { name: "Retrofit", category: "Mobile" },
  { name: "Hilt", category: "Mobile", aliases: ["dagger hilt"] },
  { name: "Koin", category: "Mobile" },
  { name: "Coroutines", category: "Mobile", aliases: ["kotlin coroutines"] },

  // GIS & Maps
  {
    name: "Leaflet",
    category: "GIS & Maps",
    aliases: ["leaflet.js", "leafletjs", "map library"],
  },
  { name: "Mapbox", category: "GIS & Maps", aliases: ["mapbox gl", "mapbox-gl"] },
  { name: "OpenLayers", category: "GIS & Maps" },
  { name: "Google Maps API", category: "GIS & Maps", aliases: ["google maps", "gmaps"] },
  { name: "PostGIS", category: "GIS & Maps" },
  { name: "GeoJSON", category: "GIS & Maps" },
  { name: "Turf.js", category: "GIS & Maps", aliases: ["turf"] },
  { name: "QGIS", category: "GIS & Maps" },

  // Auth & Cloud / DevOps
  { name: "NextAuth.js", category: "Auth & Cloud", aliases: ["nextauth", "next-auth", "auth.js"] },
  { name: "bcryptjs", category: "Auth & Cloud", aliases: ["bcrypt", "bcrypt.js"] },
  { name: "Auth0", category: "Auth & Cloud" },
  { name: "Clerk", category: "Auth & Cloud" },
  { name: "JWT", category: "Auth & Cloud", aliases: ["json web token"] },
  { name: "OAuth2", category: "Auth & Cloud", aliases: ["oauth", "oauth 2.0"] },
  { name: "Docker", category: "Auth & Cloud" },
  { name: "Kubernetes", category: "Auth & Cloud", aliases: ["k8s"] },
  { name: "Vercel", category: "Auth & Cloud" },
  { name: "Netlify", category: "Auth & Cloud" },
  { name: "AWS", category: "Auth & Cloud", aliases: ["amazon web services"] },
  { name: "AWS S3", category: "Auth & Cloud", aliases: ["s3"] },
  { name: "Google Cloud", category: "Auth & Cloud", aliases: ["gcp"] },
  { name: "Azure", category: "Auth & Cloud", aliases: ["microsoft azure"] },
  { name: "Cloudflare", category: "Auth & Cloud", aliases: ["cloudflare workers", "cloudflare r2"] },
  { name: "Nginx", category: "Auth & Cloud" },
  { name: "Linux", category: "Auth & Cloud" },
  { name: "Git", category: "Auth & Cloud" },
  { name: "GitHub Actions", category: "Auth & Cloud" },
  { name: "CI/CD", category: "Auth & Cloud", aliases: ["cicd"] },
  { name: "Terraform", category: "Auth & Cloud" },

  // AI / ML & Data
  { name: "TensorFlow", category: "AI & Data", aliases: ["tf"] },
  { name: "PyTorch", category: "AI & Data", aliases: ["torch"] },
  { name: "Scikit-learn", category: "AI & Data", aliases: ["sklearn", "scikit learn"] },
  { name: "Pandas", category: "AI & Data" },
  { name: "NumPy", category: "AI & Data" },
  { name: "OpenCV", category: "AI & Data" },
  { name: "LangChain", category: "AI & Data" },
  { name: "OpenAI API", category: "AI & Data", aliases: ["openai"] },
  { name: "Gemini API", category: "AI & Data", aliases: ["gemini", "google gemini"] },
  { name: "Hugging Face", category: "AI & Data", aliases: ["huggingface", "hugging face api"] },
  { name: "Pygame", category: "Language" },
  { name: "Jupyter", category: "AI & Data", aliases: ["jupyter notebook"] },
  { name: "Streamlit", category: "AI & Data" },

  // Testing & Tools
  { name: "Jest", category: "Testing & Tools" },
  { name: "Vitest", category: "Testing & Tools" },
  { name: "Playwright", category: "Testing & Tools" },
  { name: "Cypress", category: "Testing & Tools" },
  { name: "Postman", category: "Testing & Tools" },
  { name: "Swagger", category: "Testing & Tools", aliases: ["openapi"] },
  { name: "Storybook", category: "Testing & Tools" },
  { name: "ESLint", category: "Testing & Tools" },
  { name: "Prettier", category: "Testing & Tools" },
  { name: "Figma", category: "Testing & Tools" },
] as const;

export const TECH_STACK_CATEGORIES: readonly string[] = Array.from(
  new Set(TECH_STACK_CATALOG.map((opt) => opt.category))
);

function toLookupKey(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\.js$/i, "js");
}

const ALIAS_MAP = new Map<string, TechStackOption>();

for (const option of TECH_STACK_CATALOG) {
  const keys = [option.name, ...(option.aliases ?? [])];
  for (const rawKey of keys) {
    ALIAS_MAP.set(rawKey.trim().toLowerCase(), option);
    ALIAS_MAP.set(toLookupKey(rawKey), option);
  }
}

export function findCanonicalTechStack(raw: string): TechStackOption | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return (
    ALIAS_MAP.get(trimmed.toLowerCase()) ??
    ALIAS_MAP.get(toLookupKey(trimmed)) ??
    null
  );
}

export function normalizeTechStack(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  return findCanonicalTechStack(trimmed)?.name ?? trimmed;
}

export function normalizeTechStackList(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of items) {
    const normalized = normalizeTechStack(item);
    if (!normalized) continue;
    const dedupKey = normalized.toLowerCase();
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    result.push(normalized);
  }

  return result;
}

export function searchTechStacks(
  query: string,
  selected: readonly string[],
  category?: string
): TechStackOption[] {
  const selectedKeys = new Set(
    selected.map((item) => normalizeTechStack(item).toLowerCase())
  );
  const q = query.trim().toLowerCase();
  const activeCategory = category && category !== "Semua" ? category : null;

  const available = TECH_STACK_CATALOG.filter(
    (opt) =>
      !selectedKeys.has(opt.name.toLowerCase()) &&
      (!activeCategory || opt.category === activeCategory)
  );

  if (!q) {
    return available;
  }

  const exactMatches: TechStackOption[] = [];
  const prefixMatches: TechStackOption[] = [];
  const substringMatches: TechStackOption[] = [];

  for (const opt of available) {
    const nameLower = opt.name.toLowerCase();
    const categoryLower = opt.category.toLowerCase();
    const aliasesLower = (opt.aliases ?? []).map((a) => a.toLowerCase());

    if (nameLower === q || aliasesLower.includes(q)) {
      exactMatches.push(opt);
    } else if (
      nameLower.startsWith(q) ||
      aliasesLower.some((a) => a.startsWith(q))
    ) {
      prefixMatches.push(opt);
    } else if (
      nameLower.includes(q) ||
      categoryLower.includes(q) ||
      aliasesLower.some((a) => a.includes(q))
    ) {
      substringMatches.push(opt);
    }
  }

  return [...exactMatches, ...prefixMatches, ...substringMatches];
}

function extractCanonicalTokensFromEntry(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];

  const direct = findCanonicalTechStack(trimmed);
  if (direct) {
    return [direct.name];
  }

  const tokens: string[] = [];

  // Handle legacy compound strings such as "React + Vite" or "CSS3 & SVG Assets"
  const parts = trimmed.split(/[+&/,]/).map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    const partMatch = findCanonicalTechStack(part);
    if (partMatch) {
      tokens.push(partMatch.name);
      continue;
    }

    if (part.includes(" ")) {
      const words = part.split(/\s+/);
      const matchedWords = words
        .map((w) => findCanonicalTechStack(w)?.name)
        .filter((name): name is string => Boolean(name));
      if (matchedWords.length > 0) {
        tokens.push(...matchedWords);
        continue;
      }
    }

    tokens.push(part);
  }

  return tokens.length > 0 ? tokens : [trimmed];
}

export function extractSkillsFromProjects(
  projects: readonly { techStack: readonly string[] }[]
): string[] {
  const counts = new Map<string, { label: string; count: number }>();

  for (const project of projects) {
    const projectSkills = new Set<string>();

    for (const rawEntry of project.techStack) {
      for (const token of extractCanonicalTokensFromEntry(rawEntry)) {
        const normalized = normalizeTechStack(token);
        if (!normalized) continue;
        const key = normalized.toLowerCase();
        if (projectSkills.has(key)) continue;
        projectSkills.add(key);

        const existing = counts.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          counts.set(key, { label: normalized, count: 1 });
        }
      }
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map((entry) => entry.label);
}

export function matchesTechStackFilter(
  projectTechStack: readonly string[],
  filterSkill: string
): boolean {
  const target = normalizeTechStack(filterSkill).toLowerCase();
  if (!target) return true;

  for (const entry of projectTechStack) {
    const tokens = extractCanonicalTokensFromEntry(entry);
    for (const token of tokens) {
      if (normalizeTechStack(token).toLowerCase() === target) {
        return true;
      }
    }
  }

  return false;
}
