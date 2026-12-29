/* ==========================================================================
   Portfolio Data — Populated from Resume
   Edit this file directly OR use the in-app "Customize" studio to update
   appearance, profile info, links, projects, experience, skills, and certs.
   ========================================================================== */

window.DEFAULT_PORTFOLIO = {
  appearance: {
    accentPreset: "red",
    customAccent: "#dc2626",
    typography: "editorial", // "editorial" | "modern" | "technical"
    radiusStyle: "rounded", // "rounded" | "sharp" | "soft"
    projectLayout: "grid", // "grid" | "list"
    ambientEffects: true,
    showAvailability: true,
    showPhoto: true,
    showCertifications: true,
  },
  profile: {
    name: "Adrian Calvin K A",
    initials: "AC",
    role: "Data Science Graduate & Data Analyst",
    availability: "Open to Data Analyst & AI opportunities",
    summary:
      "Artificial Intelligence and Data Science graduate (CGPA 7.9) with a strong foundation in Python, machine learning, deep learning, and data analytics. Experienced in AI-based research covering computer vision, CNNs, predictive modelling, and reinforcement learning, alongside PostgreSQL, Power BI, and Java.",
    location: "Dubai, UAE",
    focus: "SQL · Power BI · Python · AI",
    years: "B.Tech AI & DS · 7.9",
    email: "adriancalvin2004@gmail.com",
    photo: "assets/photo.jpg",
    focusChips: [
      "SQL & PostgreSQL",
      "Power BI Dashboards",
      "Python & ML",
      "Computer Vision & CNNs",
    ],
    socials: [
      {
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/adrian-calvin-ac2004/",
      },
      { label: "GitHub", url: "https://github.com/Adrian-Calvin" },
    ],
  },
  projects: [
    {
      id: "geo-sensor-quant",
      title: "Geospatial & Sensor Signal Pipeline",
      category: "Data Engineering & Quant",
      year: "2026",
      role: "Data & Quant Developer",
      outcome: "DuckDB ETL + Hypothesis Test",
      summary:
        "Built an end-to-end ETL and quantitative research pipeline ingesting USGS earthquake events and Open-Meteo hourly air-quality/weather feeds across 10 global stations into DuckDB SQL marts, with anomaly detection and an interactive Streamlit map.",
      tags: ["Python", "DuckDB", "SQL", "Streamlit"],
      theme: "cobalt",
      image: "assets/projects/geo-sensor-quant.svg",
      problem:
        "Testing whether seismic events correlate with atmospheric sensor anomalies requires unifying asynchronous geospatial catalogs and hourly time-series feeds with strict data quality and statistical rigor.",
      approach:
        "Engineered a bronze/silver/gold DuckDB warehouse with range validation, deduplication, and gap interpolation, applied rolling median/MAD robust z-score anomaly detection, and ran Haversine 500 km spatial-temporal joins with Fisher exact and permutation tests.",
      result:
        "Deployed a live Streamlit geospatial dashboard reporting an honest null result (Fisher p=1.0, permutation p=0.14 over a 60-day window) backed by modular SQL marts and pytest validation.",
      liveUrl: "https://geo-sensor-quant-2cbhnsdtydr2bpgrmx5teh.streamlit.app/",
      sourceUrl: "",
    },
    {
      id: "hybrid-rag-eval",
      title: "Self-Evaluating Hybrid RAG Engine",
      category: "LLM & Applied AI",
      year: "2026",
      role: "AI Systems Developer",
      outcome: "Claim-verified RAG + RRF",
      summary:
        "Built a production-hardened, cost-free Retrieval-Augmented Generation engine combining BM25 and dense vector search via Reciprocal Rank Fusion (RRF), with inline citations, claim-level faithfulness verification, and an automated evaluation benchmark.",
      tags: ["Python", "FastAPI", "Streamlit", "RAG & LLMs"],
      theme: "rose",
      image: "assets/projects/hybrid-rag-eval.svg",
      problem:
        "Standard RAG chatbots often miss exact keyword matches, hallucinate unsupported facts, and lack automated evaluation or deployment security controls.",
      approach:
        "Combined BM25 and dense vector search using Reciprocal Rank Fusion (k=60), enforced [chunk_id] inline citations, built a post-generation claim verifier and evaluation harness, and added prompt-injection delimiter isolation, rate limiting, and pickle-free JSON/NumPy persistence.",
      result:
        "Delivered an end-to-end FastAPI + Streamlit RAG system supporting Gemini, local Ollama, and offline mode, verified with a 10-test pytest suite covering security, retrieval, and claim faithfulness.",
      liveUrl: "",
      sourceUrl: "",
    },
    {
      id: "diabetic-retinopathy-densenet",
      title: "Diabetic Retinopathy Detection using DenseNet-121",
      category: "Deep Learning",
      year: "2026",
      role: "Deep Learning Developer",
      outcome: "Multi-stage DR classification",
      summary:
        "Built a DenseNet-121 deep learning pipeline to detect and classify diabetic retinopathy severity stages from retinal and cross-sectional eye imaging, supporting earlier clinical screening.",
      tags: ["Python", "TensorFlow", "DenseNet-121", "Computer Vision"],
      theme: "rose",
      image: "assets/projects/diabetic-retinopathy-densenet.svg",
      problem:
        "Early-stage diabetic retinopathy causes subtle retinal lesions and vascular changes across cross-sectional eye scans that are time-consuming to screen manually.",
      approach:
        "Trained a DenseNet-121 convolutional architecture in Python and TensorFlow, leveraging dense feature reuse and medical image preprocessing to distinguish multiple severity stages.",
      result:
        "Delivered an automated multi-stage classification model capable of flagging diabetic retinopathy progression from eye imaging for faster clinical review.",
      liveUrl: "",
      sourceUrl: "",
    },
    {
      id: "global-superstore-bi",
      title: "Global Superstore Power BI Dashboard",
      category: "Data Analytics",
      year: "SQL & Power BI",
      role: "Data Analyst",
      outcome: "Database-to-BI workflow",
      summary:
        "Interactive Power BI dashboards built on the Global Superstore dataset, stored and queried in PostgreSQL to visualise sales and profit performance across products, regions, and customer segments.",
      tags: ["Power BI", "PostgreSQL", "SQL", "Data Visualisation"],
      theme: "cobalt",
      image: "assets/projects/global-superstore-bi.svg",
      problem:
        "Exploring sales and profitability across multiple products, regions, and customer segments required a clean, interactive reporting workflow rather than manual spreadsheet checks.",
      approach:
        "Stored the Global Superstore dataset in PostgreSQL, used SQL to extract and prepare analysis-ready tables, and designed interactive Power BI dashboards with filters and visuals for trend discovery.",
      result:
        "Delivered a full end-to-end analytics pipeline from database querying to business-ready reporting, helping users explore trends and spot underperforming areas quickly.",
      liveUrl: "",
      sourceUrl: "",
    },
    {
      id: "inter-sign-language-cnn",
      title: "Inter-Sign Language Conversion (CNNs)",
      category: "AI & Research",
      year: "ISSN 2395-3470",
      role: "Research Contributor",
      outcome: "92% translation accuracy",
      summary:
        "Contributed to the ISSN: 2395-3470 research article on 'Inter-Sign Language Conversion Using Convolutional Neural Networks (CNNs),' achieving a 92% accuracy rate in sign language translation.",
      tags: ["CNNs", "Computer Vision", "Deep Learning", "Python"],
      theme: "emerald",
      image: "assets/projects/inter-sign-language-cnn.svg",
      problem:
        "Translating visual sign language accurately demands strong feature extraction across nuanced hand gestures and motion patterns.",
      approach:
        "Applied Convolutional Neural Networks (CNNs) and computer vision techniques to classify and convert sign language inputs as part of a peer-reviewed academic study.",
      result:
        "Achieved a 92% accuracy rate in sign language translation, documented in research article ISSN: 2395-3470.",
      liveUrl: "",
      sourceUrl: "",
    },
    {
      id: "road-anomaly-detection",
      title: "Intelligent Road Anomaly Detection & Driver Assistance",
      category: "Computer Vision",
      year: "IP India",
      role: "Project Developer",
      outcome: "Recognized by IP India",
      summary:
        "Developed an AI-driven road anomaly detection and driver assistance system recognized by the Intellectual Property of India.",
      tags: ["Computer Vision", "Deep Learning", "Python", "AI"],
      theme: "white",
      image: "assets/projects/road-anomaly-detection.svg",
      problem:
        "Undetected road anomalies increase safety risks for drivers and highlight the need for intelligent visual detection systems.",
      approach:
        "Designed an intelligent computer vision and driver assistance project focused on detecting road anomalies and assisting safer navigation.",
      result:
        "Formally recognized by the Intellectual Property of India for innovation and technical contribution.",
      liveUrl: "",
      sourceUrl: "",
    },
    {
      id: "osteoarthritis-detection",
      title: "Osteoarthritis Detection Research",
      category: "AI & Research",
      year: "Predictive AI",
      role: "ML Researcher",
      outcome: "+25% diagnostic accuracy",
      summary:
        "Conducted research on osteoarthritis detection using advanced machine learning techniques, achieving a 25% increase in diagnostic accuracy for improved patient care.",
      tags: [
        "Machine Learning",
        "Predictive Modelling",
        "Python",
        "Healthcare AI",
      ],
      theme: "slate",
      image: "assets/projects/osteoarthritis-detection.svg",
      problem:
        "Improving early diagnostic precision for osteoarthritis helps support more reliable clinical decision-making and patient care.",
      approach:
        "Explored and applied advanced machine learning and predictive modelling techniques to strengthen detection performance.",
      result:
        "Delivered a 25% increase in diagnostic accuracy to support improved patient care outcomes.",
      liveUrl: "",
      sourceUrl: "",
    },
  ],
  experience: [
    {
      id: "exp-tansam",
      period: "Mar 2024 — Apr 2024",
      role: "Data Analyst Intern",
      organization:
        "Tamilnadu Smart and Advanced Manufacturing Centre (TANSAM)",
      location: "Internship",
      points: [
        "Worked as a Data Analyst intern supporting analytics workflows at Tamilnadu Smart and Advanced Manufacturing Centre (TANSAM).",
      ],
    },
    {
      id: "exp-dlk",
      period: "Nov 2023 — Dec 2023",
      role: "Machine Learning Intern",
      organization: "DLK Career Development",
      location: "Internship",
      points: [
        "Completed a Machine Learning internship focused on foundational ML techniques and practical model development.",
      ],
    },
    {
      id: "edu-btech",
      period: "2021 — 2025",
      role: "Bachelor's Degree in Artificial Intelligence & Data Science",
      organization: "Panimalar Engineering College",
      location: "Nazarathpettai, Poonamallee, India",
      points: [
        "Graduated with a CGPA of 7.9.",
        "Completed academic and research projects spanning CNNs, computer vision, predictive modelling, reinforcement learning, PostgreSQL, and Power BI.",
      ],
    },
    {
      id: "edu-hsc",
      period: "2010 — 2021",
      role: "Higher-Secondary Education",
      organization: "St. Patrick’s Anglo-Indian Higher Secondary School",
      location: "Adyar, Chennai, India",
      points: ["Completed Higher-Secondary Education with 85%."],
    },
  ],
  capabilities: [
    {
      index: "01",
      title: "Programming & Software",
      items: [
        "Python (Intermediate)",
        "SQL",
        "Java",
        "Object-Oriented Programming",
        "Algorithm Development",
        "Code Optimisation & Reusability",
      ],
    },
    {
      index: "02",
      title: "Frameworks & Libraries",
      items: ["TensorFlow", "PyTorch", "Scikit-learn", "NumPy", "Pandas"],
    },
    {
      index: "03",
      title: "Data Analytics",
      items: [
        "Power BI",
        "PostgreSQL",
        "Data Processing",
        "Data Visualisation",
        "Query Optimisation",
      ],
    },
    {
      index: "04",
      title: "AI & Machine Learning",
      items: [
        "Machine Learning",
        "Deep Learning",
        "CNNs",
        "Computer Vision",
        "Predictive Modelling",
        "Reinforcement Learning",
      ],
    },
  ],
  certifications: [
    {
      title: "Data Science for Beginners",
      issuer: "NASSCOM",
      date: "01 Feb 2024",
    },
    {
      title: "Machine Learning",
      issuer: "Trios Technologies",
      date: "30 Jun 2023",
    },
    {
      title: "Data Science",
      issuer: "IIT Guwahati",
      date: "20 Dec 2022",
    },
  ],
};
