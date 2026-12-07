/**
 * Central portfolio content & configuration for Dhruv Navadiya.
 * All details are sourced strictly from dhruv_portfolio_content_brief(1).md
 * and Dhruv Navadiya Resume.pdf.
 */

export const PROFILE = {
  name: 'Dhruv Navadiya',
  wordmark: 'Dhruv Navadiya',
  role: 'AI Engineer · Machine Learning & Generative AI',
  headline: 'Building intelligent systems.\nEngineering them to work.',
  heroSubline: 'Machine Learning & Generative AI Engineer.',
  heroSublineSecondary: 'B.Tech AI & Data Science · Class of 2027.',
  intro:
    "I'm Dhruv Navadiya, an Artificial Intelligence and Data Science student interested in building practical machine-learning and generative-AI applications. My work spans retrieval-augmented generation, NLP, computer vision, AI agents, backend engineering, and data pipelines. I enjoy taking ideas beyond demos by focusing on architecture, reliability, evaluation, and usable interfaces.",
  about:
    'I approach AI development as an engineering discipline, not just a matter of connecting an API to a UI. I am interested in how models, retrieval systems, backend services, databases, and interfaces fit together to solve real problems. My projects explore both applied AI and the software infrastructure required to make intelligent applications useful.',
  email: 'navadiyadhruv65@gmail.com',
  github: 'https://github.com/dhruvnavadiya0',
  linkedin: 'https://www.linkedin.com/in/dhruv-navadiya/',
  resumePath: '/Dhruv-Navadiya-Resume.pdf',
  location: 'Mumbai, Maharashtra, India',
};

export const FEATURED_PROJECTS = [
  {
    id: 'security-signal-engine',
    number: '01',
    title: 'Security Signal Engine',
    category: 'Applied AI · Security Automation',
    repoUrl: 'https://github.com/dhruvnavadiya0/Security-Signal-Engine',
    summary:
      'An AI-assisted security analysis pipeline that orchestrates scanners, normalises and deduplicates findings, assigns context-aware risk scores, and generates structured explanations and reports.',
    problem:
      'Security scanners often produce noisy, overlapping alerts across tools, making triage slow and difficult to prioritise.',
    solution:
      'Built a multi-stage Python & FastAPI pipeline integrating Semgrep SAST and URL security checks with finding normalisation, deduplication, risk scoring, PDF reporting, and a local Llama 3.1 model via Ollama.',
    technicalDecisions: [
      'Validates LLM-generated explanations, remediation suggestions, and business-impact summaries against structured fields.',
      'Falls back to deterministic templates whenever local model inference fails or returns invalid structure.',
      'Supports CLI and API workflows with reproducible PDF report generation.',
    ],
    evaluation:
      'Reported research evaluation on 54 scan reports across 14 targets showed a 34.2% mean reduction in findings per scan through deduplication.',
    proof: { value: '34.2%', label: 'mean fewer findings after deduplication', context: '54 scan reports · 14 targets' },
    limitations:
      'Evaluated on a bounded set of scan reports; not presented as a general vulnerability detection-accuracy guarantee or production deployment.',
    tags: ['Python', 'FastAPI', 'Ollama', 'Llama 3.1', 'Semgrep', 'SAST', 'PDF Reporting'],
  },
  {
    id: 'campus-ai-chatbot',
    number: '02',
    title: 'Campus AI Chatbot',
    category: 'Generative AI · RAG · Information Retrieval',
    repoUrl: 'https://github.com/dhruvnavadiya0/machine-learning/tree/main/Custom_FAQ',
    summary:
      'A campus information assistant that retrieves relevant context from institutional web pages and PDF documents to answer questions with grounded citations.',
    problem:
      'Institutional information is scattered across web pages and PDF circulars, making specific answers hard to locate quickly.',
    solution:
      'Designed a hybrid retrieval-augmented generation pipeline combining FAISS dense vector search, BM25 lexical search, Reciprocal Rank Fusion, and cross-encoder reranking over SQLite-backed document chunks.',
    technicalDecisions: [
      'Combines dense semantic embeddings (FAISS) with exact-term matching (BM25) via Reciprocal Rank Fusion to handle both conceptual and keyword-heavy campus queries.',
      'Applies cross-encoder reranking before passing top context chunks to the generator.',
      'Structured ingestion and chunking pipeline supporting both crawled web pages and institutional PDFs.',
    ],
    evaluation:
      'Previously documented corpus covers 113 web pages, 26 PDFs, and 1,018 chunks (subject to re-verification against the latest branch).',
    limitations:
      'Grounded retrieval reduces unsupported claims but does not guarantee zero hallucinations; formal Recall@K and MRR test-set benchmarking is a planned improvement.',
    tags: ['Python', 'FAISS', 'BM25', 'RRF', 'Cross-Encoder', 'SQLite', 'RAG'],
  },
  {
    id: 'review-summarizer',
    number: '03',
    title: 'Review Summarizer',
    category: 'Machine Learning · NLP · Generative AI',
    repoUrl: 'https://github.com/dhruvnavadiya0/machine-learning/tree/main/Review%20Summarizer',
    summary:
      'A review-analysis workflow that processes multilingual customer feedback, identifies sentiment and recurring themes, redacts personal information, and drafts responses for human approval.',
    problem:
      'Teams reviewing high volumes of multilingual customer feedback need structured theme insights without exposing sensitive user data or auto-sending unverified replies.',
    solution:
      'Built an end-to-end NLP pipeline covering multilingual translation, sentiment classification, theme extraction/clustering, PII redaction, executive summaries, and human-in-the-loop response drafting.',
    technicalDecisions: [
      'Applies PII redaction prior to downstream summarisation and response drafting.',
      'Separates extracted sentiment and recurring themes from generated executive summaries.',
      'Enforces a human-approval step before any drafted customer response is used.',
    ],
    evaluation:
      'Structured around qualitative review of extracted themes, PII redaction test cases, and human-in-the-loop draft verification.',
    limitations:
      'Model-generated themes and summaries are assistive signals rather than ground-truth facts; formal quantitative accuracy benchmarks are not claimed.',
    tags: ['Python', 'NLP', 'Sentiment Analysis', 'PII Redaction', 'LLM Summarisation', 'Human-in-the-Loop'],
  },
  {
    id: 'social-pulse',
    number: '04',
    title: 'Social Pulse',
    category: 'Generative AI · Social Listening · Human-in-the-Loop',
    repoUrl: null,
    repoNote: 'Repository URL pending confirmation',
    summary:
      'An AI-powered social listening and intelligence platform focused on Tata STRIVE-related public conversations across multiple social and news sources.',
    problem:
      'Monitoring public conversations across fragmented platforms and surfacing actionable training-opportunity signals requires multi-source aggregation and careful review.',
    solution:
      'Built a Python, FastAPI, and SQLite platform collecting public conversations from Bluesky, YouTube, GNews, and search discovery sources, paired with locally hosted Phi-3 and Llama 3.1 models via Ollama.',
    technicalDecisions: [
      'Runs Phi-3 and Llama 3.1 locally through Ollama for content analysis and context-aware reply-draft generation.',
      'Pairs sentiment insights with keyword-based training-opportunity recommendations.',
      'Requires evidence review and explicit human approval before any generated reply draft is used — never auto-publishes.',
    ],
    evaluation:
      'Focuses on traceable source evidence per insight and human-reviewed draft quality.',
    limitations:
      'Does not auto-publish replies; scale, collection volume, and model evaluation metrics are not yet benchmarked.',
    tags: ['Python', 'FastAPI', 'SQLite', 'Ollama', 'Phi-3', 'Llama 3.1', 'Bluesky', 'YouTube'],
  },
  {
    id: 'taskflow',
    number: '05',
    title: 'TaskFlow',
    category: 'Backend Engineering · Distributed Systems',
    repoUrl: 'https://github.com/dhruvnavadiya0/Taskflow',
    summary:
      'A distributed job processing platform demonstrating priority-based task queues, worker reliability patterns, and full observability.',
    problem:
      'Asynchronous AI and backend workloads require reliable execution, crash recovery, and visibility when workers fail or tasks time out.',
    solution:
      'Engineered a FastAPI, PostgreSQL, and Redis job platform featuring priority queues, retries with exponential backoff, dead-letter queues, worker heartbeats, leases, and crash recovery.',
    technicalDecisions: [
      'Implemented worker heartbeats and lease-based ownership to detect stalled jobs and recover from worker crashes.',
      'Added JWT authentication, role-based access control (RBAC), and rate limiting at the API layer.',
      'Instrumented with Prometheus and Grafana observability and backed by 120+ automated tests in the repository.',
    ],
    evaluation:
      'Verified behaviour across 120+ automated tests covering queue lifecycle, retries, leases, and auth controls.',
    proof: { value: '120+', label: 'automated tests', context: 'queue · retries · leases · auth' },
    limitations:
      'Built as an engineering systems project; production throughput, latency, or SLA numbers are not claimed.',
    tags: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Docker', 'Prometheus', 'Grafana', 'pytest'],
  },
  {
    id: 'bankpulse',
    number: '06',
    title: 'BankPulse',
    category: 'Data Engineering · Streaming Pipelines',
    repoUrl: 'https://github.com/dhruvnavadiya0/BankPulse',
    summary:
      'A banking-data engineering platform processing synthetic transaction records across batch and streaming pipelines with layered Parquet storage and automated data-quality checks.',
    problem:
      'Reliable analytics and downstream ML pipelines depend on clean ingestion, schema validation, dead-letter handling, and structured Bronze/Silver/Gold data layers.',
    solution:
      'Built batch and streaming pipelines using Kafka, Spark, Airflow, and PostgreSQL for approximately 900K synthetic banking records, with Great Expectations quality checks, Kafka dead-letter routing, FastAPI endpoints, and a Streamlit dashboard.',
    technicalDecisions: [
      'Organised data into Bronze, Silver, and Gold Parquet layers for clear lineage from raw ingestion to warehouse analytics.',
      'Integrated Great Expectations validation and Kafka dead-letter routing to isolate malformed records.',
      'Exposed curated warehouse metrics via FastAPI and a Streamlit analytics dashboard.',
    ],
    evaluation:
      'Tested on approximately 900K synthetic banking records in local/demo execution.',
    proof: { value: '~900K', label: 'synthetic records processed', context: 'local / demo execution' },
    limitations:
      'Uses synthetic banking data in a local/demo environment rather than real financial data or a production distributed cluster.',
    tags: ['Python', 'Apache Kafka', 'Apache Spark', 'Apache Airflow', 'PostgreSQL', 'Great Expectations', 'Streamlit'],
  },
];

export const MORE_PROJECTS = [
  {
    title: 'Research Brief Generator',
    category: 'Generative AI · Summarisation',
    repoUrl: 'https://github.com/dhruvnavadiya0/machine-learning/tree/main/Research_Brief_Generator',
    description:
      'Generates concise one-page briefs from research papers using section-based processing and map/reduce-style summarisation.',
  },
  {
    title: 'Workflow Automation Agent',
    category: 'AI Agents · Tool Calling',
    repoUrl: 'https://github.com/dhruvnavadiya0/machine-learning/tree/main/Workflow%20Automation%20Agent',
    description:
      'Agent-style workflow for spreadsheet processing, exception detection, status-note generation, tool use, and structured outputs.',
  },
  {
    title: 'Speech Recognition / Translator',
    category: 'Speech Processing · Application',
    repoUrl: 'https://github.com/dhruvnavadiya0/Speech_Recognition',
    description:
      'Application integrating speech recognition, translation, and text-to-speech components.',
  },
  {
    title: 'Movie Recommendations',
    category: 'Machine Learning · Recommendations',
    repoUrl: 'https://github.com/dhruvnavadiya0/Movie-Recommendations',
    description:
      'Recommendation-system project exploring content/collaborative filtering workflows.',
  },
  {
    title: 'VibeCheck (Reserve)',
    category: 'Computer Vision · Video Analytics',
    repoUrl: 'https://github.com/dhruvnavadiya0/SyntaxSorcerrers-VibeCheck',
    description:
      'Classroom video analytics prototype using object detection and proximity heuristics (held in reserve pending persistent multi-object tracking evaluation).',
  },
];

export const SKILL_GROUPS = [
  {
    group: 'Machine Learning & Generative AI',
    items: [
      'Machine Learning',
      'Natural Language Processing',
      'Computer Vision',
      'Speech Processing',
      'Sentiment Analysis',
      'Information Retrieval',
      'Generative AI',
      'Large Language Models',
      'Retrieval-Augmented Generation (RAG)',
      'AI Agents & Tool Calling',
      'TensorFlow',
      'OpenCV',
    ],
  },
  {
    group: 'AI Tooling & Retrieval Techniques',
    items: [
      'Ollama (Phi-3, Llama 3.1)',
      'Local Model Inference',
      'Embeddings & Vector Search',
      'FAISS',
      'BM25 & Hybrid Retrieval',
      'Cross-Encoder Reranking',
      'Prompt Engineering',
      'Structured-Output Validation',
      'LLM API Integration',
    ],
  },
  {
    group: 'Programming & Frameworks',
    items: [
      'Python',
      'Java',
      'SQL',
      'JavaScript',
      'TypeScript',
      'FastAPI',
      'Flask',
      'REST APIs',
      'React',
      'Next.js',
      'Node.js',
      'Streamlit',
    ],
  },
  {
    group: 'Data, Backend & Engineering',
    items: [
      'PostgreSQL',
      'Redis',
      'SQLite',
      'MongoDB',
      'Apache Kafka',
      'Apache Spark',
      'Apache Airflow',
      'Great Expectations',
      'Docker',
      'Git / GitHub',
      'pytest',
      'Prometheus & Grafana',
    ],
  },
];

export const EDUCATION = {
  degree: 'B.Tech — Artificial Intelligence & Data Science',
  institution: 'K. J. Somaiya Institute of Technology',
  graduation: 'Expected Graduation: 2027',
  cgpa: 'CGPA: 8.43 / 10 (through Semester VI)',
  coursework: [
    'Machine Learning',
    'Computer Vision',
    'Data Structures & Algorithms',
    'Database Management Systems (DBMS)',
    'Operating Systems',
  ],
};

export const EXPERIENCE = [
  {
    role: 'Freelance Web Developer',
    period: 'Jul 2023 – Oct 2023',
    summary:
      'Developed responsive websites and full-stack client solutions, translating requirements into frontend, backend, API, and deployment tasks.',
  },
];
