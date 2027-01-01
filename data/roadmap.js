// ============================================================================
// AIO 2026 Study Hub — Master Course Roadmap & Lesson Registry
// Modular data loader: each lesson file calls window.AIO_REGISTER_LESSON(...)
// ============================================================================

window.AIO_COURSES = {
  warmup: {
    id: "warmup",
    code: "Warm-up",
    name: "Warm-up · Pandas & SQL Foundations",
    subtitle: "Data Cleaning, Preparation & Aggregation",
    accent: "#0d9488",
    roadmap: [
      { id: "wu-cleaning", date: "06.03", title: "Data Cleaning & Preparation (Pandas & SQL)", status: "planned" },
      { id: "wu-aggregation", date: "16.03", title: "Data Aggregation & Safe Joins", status: "planned" }
    ],
    lessons: {}
  },
  module1: {
    id: "module1",
    code: "Module 1",
    name: "Module 1 · Python, Git & AI Engineering",
    subtitle: "Python for AI, Version Control, Streamlit & LLM Workflows",
    accent: "#2563eb",
    roadmap: [
      { id: "m1-tabular", date: "02.06", title: "Tabular and Time-series Data", status: "planned" },
      { id: "m1-python-basic", date: "03.06", title: "Basic Python for AI (Branching & Functions)", status: "planned" },
      { id: "m1-text-prep", date: "05.06", title: "Basic Python: Strings, Loops & Text Preprocessing", status: "planned" },
      { id: "m1-github", date: "20.06", title: "Git & GitHub for Version Control", status: "planned" },
      { id: "m1-streamlit", date: "24.06", title: "Web & Streamlit for Simple Deployment", status: "planned" },
      { id: "m1-claude-cowork", date: "01.07", title: "Re-implementing Projects 1.1 & 1.2 with AI Agents", status: "planned" },
      { id: "m1-llm-tools", date: "03.07", title: "LLM Tools & Practical Use Cases", status: "planned" }
    ],
    lessons: {}
  },
  module2: {
    id: "module2",
    code: "Module 2",
    name: "Module 2 · Math, Statistics & Unsupervised ML",
    subtitle: "NumPy, Linear Algebra, Probability, Hypothesis Testing, K-Means & KNN",
    accent: "#7c3aed",
    roadmap: [
      { id: "m2-numpy-intro", date: "07.07", title: "NumPy Introduction & Vector/Matrix Programming", status: "planned" },
      { id: "m2-linalg", date: "10.07", title: "Linear Algebra & Applications in AI", status: "planned" },
      { id: "m2-desc-stat", date: "11.07", title: "Data Exploration Using Descriptive Statistics", status: "planned" },
      { id: "m2-kmeans-knn-intro", date: "14.07", title: "Introduction to K-Means & KNN", status: "planned" },
      { id: "m2-kmeans", date: "15.07", title: "K-Means Clustering & Customer Segmentation", status: "planned" },
      { id: "m2-knn", date: "17.07", title: "K-Nearest Neighbors (Regression & Classification)", status: "planned" },
      { id: "m2-ci", date: "18.07", title: "Confidence Intervals", status: "planned" },
      { id: "m2-prob", date: "22.07", title: "Probability Basics & Applications in AI", status: "planned" },
      { id: "m2-stat", date: "24.07", title: "Statistics Basics & Applications in AI", status: "planned" },
      { id: "m2-hypothesis", date: "25.07", title: "Hypothesis Testing", status: "planned" }
    ],
    lessons: {}
  },
  module3: {
    id: "module3",
    code: "Module 3",
    name: "Module 3 · Tree-Based Models & Ensembles",
    subtitle: "Decision Trees, Random Forest, AdaBoost, Gradient Boosting, XGBoost, LightGBM & SHAP",
    accent: "#d97706",
    roadmap: [
      { id: "m3-dt", date: "11.08", title: "Decision Trees", status: "planned" },
      { id: "m3-ts", date: "13.08", title: "Time-series Concepts & Medical Analysis", status: "planned" },
      { id: "m3-shap", date: "15.08", title: "SHAP & TreeSHAP Interpretability", status: "planned" },
      { id: "m3-rf", date: "18.08", title: "Random Forest", status: "planned" },
      { id: "m3-adaboost", date: "21.08", title: "AdaBoost", status: "planned" },
      { id: "m3-gb", date: "25.08", title: "Gradient Boosting", status: "planned" },
      { id: "m3-xgb-lgbm", date: "28.08", title: "XGBoost & LightGBM", status: "planned" },
      { id: "m3-optuna", date: "29.08", title: "Hyperparameter Optimization (Optuna) & Cross-Validation", status: "planned" }
    ],
    lessons: {}
  },
  module4: {
    id: "module4",
    code: "Module 4",
    name: "Module 4 · Optimization, Regression & Neural Networks",
    subtitle: "Linear/Logistic/Softmax Regression, PyTorch, Genetic Algorithms & Multilayer Perceptron",
    accent: "#dc2626",
    roadmap: [
      { id: "m4-linear", date: "16.09", title: "Linear Regression", status: "planned" },
      { id: "m4-pyspark", date: "17.09", title: "Data Ingestion & Processing with PySpark", status: "planned" },
      { id: "m4-logistic", date: "18.09", title: "Logistic Regression (Binary Classification)", status: "planned" },
      { id: "m4-pandas-viz", date: "22.09", title: "Pandas for Visualization", status: "planned" },
      { id: "m4-softmax", date: "23.09", title: "Softmax Regression (Multi-class Classification)", status: "planned" },
      { id: "m4-snowflake", date: "24.09", title: "Data Warehouse Using Snowflake", status: "planned" },
      { id: "m4-pytorch", date: "25.09", title: "PyTorch Framework for Regression & Classification", status: "planned" },
      { id: "m4-ga", date: "26.09", title: "Introduction to Genetic Algorithms", status: "planned" },
      { id: "m4-mlp", date: "30.09", title: "Multilayer Perceptron (MLP)", status: "planned" },
      { id: "m4-mlp-deep", date: "02.10", title: "Understanding Multilayer Perceptron", status: "planned" }
    ],
    lessons: {}
  },
  module5: {
    id: "module5",
    code: "Module 5",
    name: "Module 5 · Computer Vision & Deep Architectures",
    subtitle: "Convolutional Neural Networks (CNNs), Training Tricks, Losses/Metrics & Vision Transformers",
    accent: "#4f46e5",
    roadmap: [
      { id: "m5-mlp-to-cnn", date: "21.10", title: "From MLP to CNN", status: "ready" },
      { id: "m5-train-cnn", date: "23.10", title: "How to Train CNN Models", status: "planned" },
      { id: "m5-losses-metrics", date: "27.10", title: "Losses and Metrics for Classification", status: "planned" },
      { id: "m5-vit", date: "06.11", title: "Vision Transformer (ViT)", status: "planned" }
    ],
    lessons: {}
  },
  deepdive: {
    id: "deepdive",
    code: "⚡ Deep Dives",
    name: "Deep Dives · Core Algorithms & Visual Intuition",
    subtitle: "Standalone cross-module deep dives with interactive visualizations (Optimizers, Handling Missing Values, Regularization...)",
    accent: "#059669",
    roadmap: [
      { id: "dd-optimizers", date: "Core", title: "Optimizers: SGD, Momentum, AdaGrad, RMSProp, Adam & AdamW", status: "ready" },
      { id: "dd-missing-values", date: "Core", title: "Handling Missing Values: Pandas/SQL, ML & Multiple Imputation", status: "ready" }
    ],
    lessons: {}
  }
};

window.AIO_DEFAULT_COURSE = "module5";
window.AIO_DEFAULT_LESSON = "m5-mlp-to-cnn";

/**
 * Registers a lesson into a course and updates its roadmap status to "ready".
 */
window.AIO_REGISTER_LESSON = function (courseId, lesson) {
  const course = window.AIO_COURSES[courseId];
  if (!course) {
    console.warn(`[AIO Hub] Unknown courseId: ${courseId}`);
    return;
  }
  course.lessons[lesson.id] = lesson;
  const item = course.roadmap.find((r) => r.id === lesson.id);
  if (item) {
    item.status = "ready";
  } else {
    course.roadmap.push({
      id: lesson.id,
      date: lesson.date || "",
      title: lesson.title,
      status: "ready"
    });
  }
};
