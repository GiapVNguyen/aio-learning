// ============================================================================
// Deep Dives · Core Lesson: Handling Missing Values (Pandas, SQL, EDA & ML Imputation)
// Synthesized from AIO 2026:
//   - Warm-up (6.3 Data Cleaning: Pandas & SQL Slides v3 + Scripts)
//   - Module 1 (2.6 Tabular & Time-series Data Slides v2)
//   - Module 2 (20.7 Kaggle Competition 2 — Clinical Missingness as Information)
//   - Module 3 (8.19 Random Forest Proximity Imputation + 8.30 GB/XGB/LGBM Pipelines)
// Language: Academic English with Vietnamese technical terms in quotes ("...")
// ============================================================================

window.AIO_REGISTER_LESSON("deepdive", {
  id: "dd-missing-values",
  date: "Core",
  moduleLabel: "Data Cleaning, Clinical EDA & ML Imputation",
  title: "Handling Missing Values: From Pandas & SQL to ML Imputation",
  subtitleVi: "Xử lý dữ liệu bị khuyết từ SQL/Pandas đến Imputation bằng Machine Learning",
  summary:
    'A complete cross-module synthesis of how to diagnose, recover, flag, and impute **missing values ("giá trị bị khuyết")** across SQL, Pandas, Scikit-learn Pipelines, Time-Series, Random Forest **Proximity Matrices ("ma trận độ gần")**, and Gradient Boosted Trees—with special emphasis on **informative missingness ("khuyết dữ liệu mang thông tin")** and **data leakage prevention ("chống rò rỉ dữ liệu")** in clinical & tabular ML.',
  sources: [
    "Warm-up 6.3 (Data Cleaning SQL & Pandas)",
    "Module 1 · 2.6 (Tabular & Time-series)",
    "Module 2 · 20.7 (Kaggle Clinical EDA)",
    "Module 3 · 8.19 & 8.30 (RF Proximity & Sklearn Pipelines)"
  ],

  // ==========================================================================
  // TAB 1: CORE LECTURE (7 Sections + 2 Custom SVG Diagrams)
  // ==========================================================================
  lectureSections: [
    {
      icon: "🔍",
      title: "1. Missing Values vs. Invalid Values & Why Context Comes First",
      blocks: [
        {
          type: "p",
          text: 'Before writing a single `.dropna()` or `.fillna()`, you must distinguish **Missing Values ("dữ liệu bị khuyết")** (`NULL`, `NaN`, `None`) from **Invalid Values ("giá trị không hợp lệ")** (e.g., `Age = -3`, `Date = 2024-99-99`, `Cancel_Date < Order_Date`). As emphasized in Warm-up 6.3: **Missing values crash code, but invalid values silently corrupt analytics and ML models!**'
        },
        {
          type: "callout",
          variant: "warn",
          title: 'Golden Principle: "Not Just Deleting" (Repair → Standardize → Flag → Drop Last)',
          text: 'Never treat Data Cleaning as blind row deletion! Always understand **why** a cell is `NULL` first, because the root cause dictates whether you should keep it, recover it deterministically, flag it, impute it, or drop it.'
        },
        {
          type: "table",
          caption: "Four Real-World Missing Data Contexts (Warm-up 6.3 Data Cleaning)",
          headers: ["Missing Context", "Meaning", "Concrete Example", "Best Initial Strategy"],
          rows: [
            ["1. Unknown", 'Value exists in reality, but was not captured ("chưa thu thập được").', "Patient left smoking history blank on intake form.", "Impute (statistics/ML) + add missingness flag if informative."],
            ["2. Not Applicable", 'Value does not logically exist for this entity ("không áp dụng").', "`Divorce_Date` for a Single person; `Pregnancy_Weeks` for a male patient.", "**Keep as NULL** or fill explicit category `'N/A'` — do NOT impute mean!"],
            ["3. Pending", 'Event has not happened yet ("chưa phát sinh").', "`Delivery_Date` is NULL because order is still packing; survival follow-up ongoing.", "Keep NULL or handle via survival / censored-data modeling."],
            ["4. Data Loss", 'Value existed but broke during ETL / API / Join ("lỗi mất mát dữ liệu").', "`price_per_unit` dropped during API sync while `total_spent` & `quantity` survived.", "**Recover from source or deterministic math** (`total / qty`)!"]
          ]
        }
      ]
    },
    {
      icon: "🧭",
      title: "2. Statistical Mechanisms (MCAR, MAR, MNAR) & Decision Flowchart",
      blocks: [
        {
          type: "p",
          text: 'In biostatistics and machine learning, missingness falls into three formal mechanisms that determine whether simple imputation introduces **selection bias ("sai lệch chọn mẫu")**:'
        },
        {
          type: "list",
          items: [
            '**MCAR — Missing Completely At Random ("khuyết hoàn toàn ngẫu nhiên"):** Missingness has zero relationship with any observed or unobserved variable (e.g., random sensor packet drop). Dropping small percentages or mean/median imputation stays unbiased.',
            '**MAR — Missing At Random ("khuyết ngẫu nhiên có điều kiện"):** Missingness depends on *other observed variables* (e.g., older patients are less likely to fill out an online questionnaire, where `Age` is observed). Multivariate imputation (**KNN**, **MICE**, **Random Forest**) recovers values accurately using the observed covariates!',
            '**MNAR — Missing Not At Random ("khuyết không ngẫu nhiên"):** Missingness depends on the *missing value itself* or clinical status (e.g., heavy drinkers skip alcohol intake questions; doctors only order expensive `Cholesterol` / `Triglyceride` panels for suspected high-risk patients). **Missingness itself is predictive!**'
          ]
        },
        {
          type: "svg",
          caption: "End-to-End Decision Flowchart for Handling Missing Values in Tabular & Clinical ML",
          svg: `<svg viewBox="0 0 780 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Decision flowchart for handling missing values">
            <defs>
              <marker id="mvArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#94a3b8"/>
              </marker>
            </defs>
            <rect x="8" y="8" width="764" height="284" rx="14" fill="#0f172a"/>
            <!-- Step 1: Profile -->
            <rect x="24" y="112" width="136" height="72" rx="12" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2"/>
            <text x="92" y="140" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="13">1. Profile &amp; Audit</text>
            <text x="92" y="159" text-anchor="middle" fill="#bfdbfe" font-family="system-ui,sans-serif" font-size="10.5">df.isna().sum()</text>
            <text x="92" y="174" text-anchor="middle" fill="#93c5fd" font-family="system-ui,sans-serif" font-size="10">Check % &amp; by target</text>

            <!-- Branch arrows from Profile -->
            <path d="M 160 130 C 190 130, 190 56, 222 56" fill="none" stroke="#34d399" stroke-width="2" marker-end="url(#mvArr)"/>
            <path d="M 160 148 L 222 148" fill="none" stroke="#fbbf24" stroke-width="2" marker-end="url(#mvArr)"/>
            <path d="M 160 168 C 190 168, 190 242, 222 242" fill="none" stroke="#f87171" stroke-width="2" marker-end="url(#mvArr)"/>

            <!-- Row 1: Recoverable / N/A -->
            <rect x="226" y="24" width="234" height="64" rx="11" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
            <text x="343" y="48" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">Business Rule / Math / N/A</text>
            <text x="343" y="66" text-anchor="middle" fill="#a7f3d0" font-family="system-ui,sans-serif" font-size="10.5">price = total / qty · COALESCE(flag, False)</text>
            <text x="343" y="80" text-anchor="middle" fill="#6ee7b7" font-family="system-ui,sans-serif" font-size="10">Zero guessing — exact deterministic fix!</text>

            <!-- Row 2: Modeling Imputation -->
            <rect x="226" y="112" width="234" height="72" rx="11" fill="#78350f" stroke="#fbbf24" stroke-width="2"/>
            <text x="343" y="136" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">Impute Inside Train Split ONLY</text>
            <text x="343" y="155" text-anchor="middle" fill="#fde68a" font-family="system-ui,sans-serif" font-size="10.5">Median/Mode · KNN · MICE · RF Proximity</text>
            <text x="343" y="172" text-anchor="middle" fill="#fef3c7" font-family="system-ui,sans-serif" font-size="10">Time-series: ffill / causal interpolation</text>

            <!-- Row 3: Extreme / Unrecoverable -->
            <rect x="226" y="210" width="234" height="64" rx="11" fill="#7f1d1d" stroke="#f87171" stroke-width="2"/>
            <text x="343" y="234" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">Drop (Last Resort)</text>
            <text x="343" y="252" text-anchor="middle" fill="#fecaca" font-family="system-ui,sans-serif" font-size="10.5">Missing target label OR &gt;80% empty column</text>
            <text x="343" y="266" text-anchor="middle" fill="#fca5a5" font-family="system-ui,sans-serif" font-size="10">Corrupt rows missing all key columns</text>

            <!-- Right column: Informative Missingness & Tree Native -->
            <path d="M 460 138 L 502 92" fill="none" stroke="#c084fc" stroke-width="2" marker-end="url(#mvArr)"/>
            <path d="M 460 158 L 502 206" fill="none" stroke="#38bdf8" stroke-width="2" marker-end="url(#mvArr)"/>

            <rect x="506" y="42" width="248" height="90" rx="12" fill="#4c1d95" stroke="#c084fc" stroke-width="2"/>
            <text x="630" y="68" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">MNAR / Informative Missingness?</text>
            <text x="630" y="88" text-anchor="middle" fill="#e9d5ff" font-family="system-ui,sans-serif" font-size="10.5">+ Add Binary Indicator Column</text>
            <text x="630" y="106" text-anchor="middle" fill="#d8b4fe" font-family="ui-monospace,monospace" font-size="10">SimpleImputer(add_indicator=True)</text>
            <text x="630" y="122" text-anchor="middle" fill="#f3e8ff" font-family="system-ui,sans-serif" font-size="9.5">Preserves clinical "test not ordered" signal!</text>

            <rect x="506" y="162" width="248" height="90" rx="12" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2"/>
            <text x="630" y="188" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">Using XGBoost / LightGBM / CatBoost?</text>
            <text x="630" y="208" text-anchor="middle" fill="#bae6fd" font-family="system-ui,sans-serif" font-size="10.5">Can Keep NaN Natively!</text>
            <text x="630" y="226" text-anchor="middle" fill="#7dd3fc" font-family="system-ui,sans-serif" font-size="10">Sparsity-aware splits learn optimal</text>
            <text x="630" y="241" text-anchor="middle" fill="#e0f2fe" font-family="system-ui,sans-serif" font-size="10">default branch (Left vs Right) per node.</text>
          </svg>`
        }
      ]
    },
    {
      icon: "🩺",
      title: "3. Clinical & Kaggle Insight: Missingness May Be Information! (Module 2 · 20.7)",
      blocks: [
        {
          type: "p",
          text: 'A pivotal lesson from **Module 2 (Kaggle Competition 2 — Hepatic/Clinical Tabular Data, pp. 16–17)** is to stop blindly dropping columns with >50% missingness (such as `Cholesterol_Level` or `Triglyceride_Level`) before asking: **Does the missingness rate differ across target classes (`Status`)?**'
        },
        {
          type: "callout",
          variant: "success",
          title: "Why Missing Lab Values Carry Predictive Power in Medicine",
          text: 'In hospital EHR data, a lab test is often missing because: (1) the clinician did not suspect a condition and never ordered the test, (2) the patient was too acute/critical for an elective measurement, or (3) different patient cohorts follow different protocols. Filling with the column median erases this distinction—**adding a binary Missingness Indicator (`col_was_missing = 1/0`)** lets the model use BOTH the imputed number AND the fact that it was unmeasured!'
        }
      ]
    },
    {
      icon: "🧹",
      title: "4. Core SQL & Pandas Cleaning Workflow (Warm-up 6.3)",
      blocks: [
        {
          type: "p",
          text: 'Every reliable data pipeline follows four software engineering principles (**Immutable Raw Source**, **Idempotent Scripts**, **Know Your Grain**, and **Post-Cleaning Data Assertions**) and executes missing-value handling in a disciplined 4-step order:'
        },
        {
          type: "list",
          ordered: true,
          items: [
            '**Profile first:** Count missing rows per column (`df.isna().sum()` in Pandas; `COUNT(CASE WHEN col IS NULL THEN 1 END)` in SQL) and inspect `% missing` per target class.',
            '**Deterministic math & cross-column recovery:** Recover exact values whenever business equations exist (e.g., `price_per_unit = total_spent / quantity` rescued 76 rows in Warm-up Practice 3!).',
            '**Business-logic default fill:** If an unrecorded flag means `False` or `0` (e.g., `COALESCE(discount_applied, \'False\')`), fill explicitly.',
            '**Drop only unrecoverable records:** Use `df.dropna(subset=[\'item\', \'quantity\'])` (or `WHERE item IS NOT NULL`) when rows lose all key fields or missing targets cannot be supervised.'
          ]
        }
      ]
    },
    {
      icon: "🌲",
      title: "5. Random Forest Proximity Matrix Imputation (Module 3 · 8.19, pp. 48–62)",
      blocks: [
        {
          type: "p",
          text: 'Simple mean/median imputation ignores correlations between features (e.g., a tall patient with chest pain shouldn\'t get the same imputed weight as a small healthy patient!). **Module 3 (Random Forest Slides pp. 48–62)** teaches Breiman\'s iterative **Random Forest Proximity Imputation ("điền khuyết bằng ma trận độ gần của Rừng Ngẫu Nhiên")** on a 4-patient Heart Disease dataset:'
        },
        {
          type: "svg",
          caption: "Iterative Random Forest Proximity Matrix Imputation Loop (Module 3 · 8.19 Slides 51–62)",
          svg: `<svg viewBox="0 0 760 215" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Random Forest proximity matrix iterative imputation loop">
            <defs>
              <marker id="rfArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399"/>
              </marker>
            </defs>
            <rect x="8" y="8" width="744" height="199" rx="14" fill="#0f172a"/>
            <!-- Node 1 -->
            <rect x="24" y="42" width="152" height="90" rx="11" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
            <text x="100" y="68" text-anchor="middle" fill="#fde68a" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">1. Initial Guess</text>
            <text x="100" y="88" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="10.5">Numeric: Mean/Median</text>
            <text x="100" y="105" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="10.5">Cat: Mode (Most freq)</text>
            <text x="100" y="122" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="9.5">e.g. Weight = 167.5</text>

            <path d="M 176 87 L 208 87" fill="none" stroke="#34d399" stroke-width="2.2" marker-end="url(#rfArr)"/>

            <!-- Node 2 -->
            <rect x="212" y="42" width="156" height="90" rx="11" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
            <text x="290" y="68" text-anchor="middle" fill="#bae6fd" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">2. Build N Trees</text>
            <text x="290" y="88" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="10.5">Train Random Forest</text>
            <text x="290" y="105" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="10.5">Run all samples down</text>
            <text x="290" y="122" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="9.5">every tree to leaf nodes</text>

            <path d="M 368 87 L 400 87" fill="none" stroke="#34d399" stroke-width="2.2" marker-end="url(#rfArr)"/>

            <!-- Node 3 -->
            <rect x="404" y="42" width="158" height="90" rx="11" fill="#1e293b" stroke="#c084fc" stroke-width="2"/>
            <text x="483" y="68" text-anchor="middle" fill="#e9d5ff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">3. Proximity Matrix</text>
            <text x="483" y="88" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="10.5">Pᵢⱼ = (# trees where i, j</text>
            <text x="483" y="105" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="10.5">share a leaf) / N</text>
            <text x="483" y="122" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="9.5">Row 4: [0.1, 0.1, 0.8, 1]</text>

            <path d="M 562 87 L 594 87" fill="none" stroke="#34d399" stroke-width="2.2" marker-end="url(#rfArr)"/>

            <!-- Node 4 -->
            <rect x="598" y="42" width="140" height="90" rx="11" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
            <text x="668" y="68" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">4. Refine Values</text>
            <text x="668" y="88" text-anchor="middle" fill="#a7f3d0" font-family="system-ui,sans-serif" font-size="10.5">Numeric: Weighted Avg</text>
            <text x="668" y="105" text-anchor="middle" fill="#a7f3d0" font-family="system-ui,sans-serif" font-size="10.5">Cat: Highest Avg Prox</text>
            <text x="668" y="122" text-anchor="middle" fill="#6ee7b7" font-family="system-ui,sans-serif" font-size="9.5">Weight → 198.5</text>

            <!-- Feedback loop arrow -->
            <path d="M 668 132 L 668 174 L 290 174 L 290 136" fill="none" stroke="#34d399" stroke-width="2" stroke-dasharray="6,4" marker-end="url(#rfArr)"/>
            <text x="479" y="191" text-anchor="middle" fill="#6ee7b7" font-family="system-ui,sans-serif" font-weight="700" font-size="11">Repeat Steps 2–4 (typically 5–7 iterations) until imputed values converge</text>
          </svg>`
        },
        {
          type: "p",
          text: 'Two samples that repeatedly land in the **same leaf node ("cùng nút lá")** across many trees share similar feature profiles—so weighting imputed values by proximity $P_{ij}$ captures complex **non-linear interactions ("tương tác phi tuyến")** without assuming linearity!'
        }
      ]
    },
    {
      icon: "⚙️",
      title: "6. Leakage-Free ML Pipelines, Native Tree Handling & Time-Series Rules",
      blocks: [
        {
          type: "p",
          text: 'In **Module 3 (8.30 TA Exercise: Gradient Boosting, XGBoost, LightGBM)**, every imputer is wrapped inside a `scikit-learn` **`Pipeline` + `ColumnTransformer`**, fitted strictly on `X_train` after `train_test_split`. Computing the median on the entire dataset *before* splitting leaks test-set statistics into training (**Data Leakage**, "rò rỉ dữ liệu")!'
        },
        {
          type: "table",
          caption: "Comparison of Imputation & Missing-Value Strategies Across Model Families",
          headers: ["Method", "Handles Non-Linearity?", "Best For", "Key Pitfall / Watch-out"],
          rows: [
            ["Mean / Median / Mode (`SimpleImputer`)", "No (univariate)", "Fast baselines, MCAR data, linear/neural models (+ `add_indicator=True`).", "Underestimates variance & ignores correlations across columns; Mean is sensitive to outliers (prefer **Median** for skewed data)."],
            ["`KNNImputer`", "Yes (local distance)", "Small-to-medium numeric datasets with MAR correlations.", "Requires feature scaling (`StandardScaler`) first; slow $O(N^2)$ on large datasets."],
            ["`IterativeImputer` (MICE) / RF Proximity", "Yes (multivariate)", "Clinical/biomedical cohorts with MAR missingness across correlated labs.", "Higher compute; must fit strictly inside CV folds to avoid leakage!"],
            ["Native Tree Splits (`XGBoost`, `LightGBM`, `CatBoost`)", "Yes (automatic!)", "Tabular ML competitions & production tree models.", "**Sparsity-aware split finding** learns whether `NaN` goes Left or Right at each node—test BOTH native `NaN` and explicit imputation on CV!"],
            ["Time-Series `ffill()` / `interpolate(method='time')`", "Temporal continuity", "Daily sales, ICU vitals, sensor streams (Module 1 · 2.6).", "**NEVER** use backward-fill (`bfill`) or global mean on forecasting sets—they leak future information (**look-ahead bias**, \"thiên kiến nhìn trước\")!"]
          ]
        }
      ]
    }
  ],

  // ==========================================================================
  // TAB 2: MATH & FORMULAS (All Verified!)
  // ==========================================================================
  formulas: [
    {
      title: "Mean vs. Median Imputation & Missingness Indicator Feature",
      category: "Univariate Statistics",
      latex: String.raw`$$\hat{x}_{ij}^{\text{mean}} = \frac{1}{|O_j|}\sum_{k \in O_j} x_{kj}, \qquad I_{ij} = \mathbb{1}\!\left[x_{ij} \text{ is missing}\right] \in \{0, 1\}$$`,
      intuition:
        'When column $j$ is right-skewed or has outliers (e.g., income, hospital cost, PSA/biomarker levels), **Median** is far safer than **Mean**. Appending the binary indicator column $I_{ij}$ preserves MNAR signal.',
      symbols: [
        '$O_j$: Set of row indices where feature $j$ is observed (computed on **training fold only**!).',
        '$I_{ij}$: Binary missingness indicator (`1` if missing, `0` if observed), generated automatically in Scikit-learn via `SimpleImputer(add_indicator=True)`.'
      ]
    },
    {
      title: "Random Forest Proximity Matrix Definition (Module 3 · 8.19)",
      category: "Multivariate Similarity",
      latex: String.raw`$$P_{ij} = \frac{1}{N_{\text{trees}}} \sum_{t=1}^{N_{\text{trees}}} \mathbb{1}\!\left[\text{leaf}_t(x_i) = \text{leaf}_t(x_j)\right], \qquad P_{ii} = 1, \quad P_{ij} = P_{ji} \in [0, 1]$$`,
      intuition:
        'Measures empirical non-linear similarity between patient $i$ and patient $j$: if they land in the exact same leaf node in 8 out of 10 trees, their proximity is $P_{ij} = 8/10 = 0.8$.'
    },
    {
      title: "Random Forest Weighted Refinement for Categorical & Numerical Missing Values",
      category: "Iterative RF Imputation",
      latex: String.raw`$$\text{Categorical: } \hat{c}_i = \arg\max_{c} \left(\frac{1}{|S_c|}\sum_{j \in S_c} P_{ij}\right), \qquad \text{Numerical: } \hat{x}_i = \frac{\sum_{j \neq i} P_{ij}\, x_j}{\sum_{j \neq i} P_{ij}}$$`,
      intuition:
        'Categorical features pick the category $c$ with the highest **average proximity** to sample $i$; numerical features take a **proximity-weighted average** of observed samples.',
      workedExample: {
        title: "Module 3 · 8.19 Slides 57–62 — Heart Disease Patient #4 Exact Calculation",
        steps: [
          'Observed patients: Sample 1 (`Blocked=No, Weight=125`), Sample 2 (`Blocked=Yes, Weight=180`), Sample 3 (`Blocked=No, Weight=210`). Sample 4 is missing both `Blocked` and `Weight`.',
          'After 10 trees, Sample 4\'s normalized proximity row to Samples 1, 2, 3 is $P_{4,1} = 0.1$, $P_{4,2} = 0.1$, $P_{4,3} = 0.8$ (sum $= 0.1 + 0.1 + 0.8 = 1.0$).',
          '**1) Impute Categorical (`Blocked Arteries`):** Avg proximity to `No` (Samples 1 & 3) $= (0.1 + 0.8)/2 = \\mathbf{0.45}$; Avg proximity to `Yes` (Sample 2) $= 0.1/1 = \\mathbf{0.10}$. Since $0.45 > 0.10 \\implies$ impute **`No`**!',
          '**2) Impute Numerical (`Weight`):** Normalized weights are $w_1 = 0.1, w_2 = 0.1, w_3 = 0.8$. Refined weight: $\\hat{x}_4 = 125(0.1) + 180(0.1) + 210(0.8) = 12.5 + 18.0 + 168.0 = \\mathbf{198.5}$ (refined up from initial guess $167.5$ because Sample 4 closely resembles Sample 3!).'
        ]
      }
    },
    {
      title: "Weighted KNN Imputation Formula",
      category: "Distance-Based Imputation",
      latex: String.raw`$$\hat{x}_{ij} = \frac{\sum_{k \in \mathcal{N}_K(i)} w_{ik}\, x_{kj}}{\sum_{k \in \mathcal{N}_K(i)} w_{ik}}, \qquad w_{ik} = \frac{1}{d(x_i, x_k) + \epsilon}$$`,
      intuition:
        'Finds the $K$ closest samples $\\mathcal{N}_K(i)$ computed using only the mutually observed coordinates (masked Euclidean distance) and averages their values for missing column $j$. Always standardize features before KNN!'
    },
    {
      title: "Time-Series Linear Interpolation (Between Observed Timestamps)",
      category: "Temporal Imputation",
      latex: String.raw`$$\hat{x}(t) = x(t_1) + \frac{t - t_1}{t_2 - t_1}\bigl(x(t_2) - x(t_1)\bigr), \qquad t_1 < t < t_2$$`,
      intuition:
        'Draws a straight line between the nearest known past value $x(t_1)$ and next value $x(t_2)$. Great for historical EDA/sensor cleaning, **but in real-time forecasting use `ffill()` (Last Observation Carried Forward)** so future data $t_2$ never leaks backward!'
    }
  ],

  // ==========================================================================
  // TAB 3: BILINGUAL GLOSSARY & 3D FLASHCARDS (15 Terms)
  // ==========================================================================
  glossary: [
    {
      term: "Missing Values (NaN / NULL)",
      vi: "Giá trị bị khuyết / trống",
      category: "Core",
      definition: "Absent data cells stored as NULL (SQL), NaN (NumPy/Pandas), or None (Python) because no value was recorded.",
      example: "df.isna().sum() profiles missing counts across every column."
    },
    {
      term: "Invalid Values",
      vi: "Giá trị không hợp lệ (sai logic)",
      category: "Core",
      definition: "Non-empty cells that violate mathematical, temporal, or domain rules—dangerous because code runs without crashing while silently skewing KPIs.",
      example: "Age = -3 or cancel_date < order_date."
    },
    {
      term: "MCAR (Missing Completely At Random)",
      vi: "Khuyết hoàn toàn ngẫu nhiên",
      category: "Mechanism",
      definition: "Missingness probability is completely independent of both observed and unobserved variables.",
      example: "A random 2% server packet drop unrelated to patient health or demographics."
    },
    {
      term: "MAR (Missing At Random)",
      vi: "Khuyết ngẫu nhiên có điều kiện",
      category: "Mechanism",
      definition: "Missingness depends systematically on other OBSERVED features, not on the missing value itself.",
      example: "Older participants skip an app survey field more often, and Age is observed in the table."
    },
    {
      term: "MNAR (Missing Not At Random)",
      vi: "Khuyết không ngẫu nhiên (mang thông tin)",
      category: "Mechanism",
      definition: "Missingness depends on the unobserved value itself or target outcome, making missingness predictive.",
      example: "Clinicians skip ordering a lipid panel for healthier low-risk patients."
    },
    {
      term: "Missingness Indicator",
      vi: "Biến chỉ thị khuyết dữ liệu",
      category: "Feature Eng",
      definition: "An extra binary column (1 if originally missing, 0 if observed) added alongside an imputed feature to preserve MNAR predictive signal.",
      example: "SimpleImputer(strategy='median', add_indicator=True)"
    },
    {
      term: "Deterministic Recovery",
      vi: "Khôi phục tất định (theo công thức nghiệp vụ)",
      category: "Cleaning",
      definition: "Recovering exact missing values from other columns via domain equations rather than statistical guessing.",
      example: "df['price'].fillna(df['total_spent'] / df['quantity'])"
    },
    {
      term: "SQL COALESCE",
      vi: "Hàm COALESCE thay thế NULL trong SQL",
      category: "SQL",
      definition: "Returns the first non-NULL expression from a list of arguments, ideal for filling defaults or math formulas in SQL.",
      example: "SELECT COALESCE(price_per_unit, total_spent / quantity) FROM retail_sales;"
    },
    {
      term: "Data Leakage in Imputation",
      vi: "Rò rỉ dữ liệu khi điền khuyết",
      category: "Pitfall",
      definition: "Fitting an imputer (mean/median/KNN/MICE) on the combined train+test dataset before splitting, leaking test distribution into training.",
      example: "Always wrap SimpleImputer inside a scikit-learn Pipeline fitted only on X_train."
    },
    {
      term: "SimpleImputer",
      vi: "Bộ điền khuyết đơn biến (Scikit-learn)",
      category: "Scikit-learn",
      definition: "Replaces missing values column-by-column using mean, median, most_frequent, or a constant value, safely inside Pipelines.",
      example: "SimpleImputer(strategy='median') for numeric; strategy='most_frequent' for categorical."
    },
    {
      term: "Proximity Matrix",
      vi: "Ma trận độ gần (Random Forest)",
      category: "ML Imputation",
      definition: "An N×N symmetric matrix recording the fraction of Random Forest trees in which samples i and j fall into the exact same leaf node.",
      example: "Used iteratively to weight categorical and numerical imputations (Module 3 · 8.19)."
    },
    {
      term: "KNNImputer",
      vi: "Điền khuyết theo K láng giềng gần nhất",
      category: "ML Imputation",
      definition: "Imputes missing numeric values using the distance-weighted average of the K nearest neighbors based on observed features.",
      example: "Requires StandardScaler first so large-scale columns don't dominate Euclidean distance."
    },
    {
      term: "MICE / IterativeImputer",
      vi: "Điền khuyết lặp đa biến (MICE)",
      category: "ML Imputation",
      definition: "Multiple Imputation by Chained Equations: iteratively models each column with missing values as a regression/classification target predicted from all other columns.",
      example: "from sklearn.experimental import enable_iterative_imputer; from sklearn.impute import IterativeImputer"
    },
    {
      term: "Sparsity-Aware Split Finding",
      vi: "Tìm nhánh chia tối ưu cho dữ liệu khuyết/thưa",
      category: "Tree Models",
      definition: "Built-in XGBoost/LightGBM algorithm that learns the optimal default branch (Left or Right) for NaN values at every tree node during training.",
      example: "Allows passing raw NaN directly to XGBClassifier / LGBMClassifier without dropping rows."
    },
    {
      term: "Forward Fill (ffill / LOCF)",
      vi: "Điền tiến từ quá khứ (Last Observation Carried Forward)",
      category: "Time-Series",
      definition: "Carries the most recent past observed value forward into subsequent missing timestamps without leaking future observations.",
      example: "df['heart_rate'] = df['heart_rate'].ffill()"
    }
  ],

  // ==========================================================================
  // TAB 4: CODE & IMPLEMENTATIONS (Line-by-Line # Comments!)
  // ==========================================================================
  codeExamples: [
    {
      title: "1. Pandas Profiling, Deterministic Math Recovery & Safe Drop (Warm-up 6.3)",
      lang: "python",
      code: `import pandas as pd                                             # Core tabular data library

def clean_retail_missing(df):                                   # Idempotent cleaning function (never mutates raw file!)
    df = df.copy()                                              # Rule 1: Immutable Source — work on a clean copy

    # --- Step 1: Profile missing counts & percentages per column ---
    missing_cnt = df.isna().sum()                               # Count NaN in every column
    missing_pct = (df.isna().mean() * 100).round(2)             # Compute % missing per column
    print(pd.DataFrame({"nulls": missing_cnt, "pct": missing_pct})[missing_cnt > 0]) # Show only affected cols

    # --- Step 2: Business-logic default fill ---
    df["discount_clean"] = df["discount_applied"].fillna(False) # Unrecorded discount means customer did not apply one

    # --- Step 3: Deterministic math recovery (saves 76 rows in Warm-up Practice 3!) ---
    df["price_clean"] = df["price_per_unit"].fillna(            # Fill missing unit price using exact business formula
        df["total_spent"] / df["quantity"]                      # price = total_spent / quantity (zero statistical guessing!)
    )

    # --- Step 4: Drop ONLY unrecoverable rows missing essential columns ---
    df_clean = df.dropna(subset=["item", "quantity"])           # Remove rows where both item & quantity are lost

    # --- Step 5: Post-cleaning Data Assertions ("kiểm định sau làm sạch") ---
    assert df_clean["item"].isna().sum() == 0, "Unexpected NULL in item!"         # Guarantee clean key column
    assert (df_clean["quantity"] > 0).all(),   "Invalid non-positive quantity!"   # Catch invalid business values too
    return df_clean                                             # Return trusted clean DataFrame`,
      explanation:
        'Follows the exact Warm-up 6.3 workflow: **Profile → Default Fill → Deterministic Math Recovery → Drop Last → Assert**. Never overwrite raw CSV files in place!'
    },
    {
      title: "2. SQL Missing-Value Profiling, COALESCE Default & Math Recovery (Warm-up 6.3)",
      lang: "sql",
      code: `-- Step 1: Profile NULL counts across all columns in one query
SELECT
    COUNT(*)                                       AS total_rows,    -- Total records in raw table
    COUNT(CASE WHEN item IS NULL THEN 1 END)       AS missing_item,  -- Count rows with NULL item
    COUNT(CASE WHEN price_per_unit IS NULL THEN 1 END) AS missing_price, -- Count NULL unit price
    COUNT(CASE WHEN quantity IS NULL THEN 1 END)   AS missing_qty    -- Count NULL quantity
FROM retail_sales;

-- Step 2: Recover unit price with math + default discount + filter unrecoverable rows
SELECT
    transaction_id,
    item,
    quantity,
    total_spent,
    COALESCE(discount_applied, 'False')            AS discount_clean, -- Business default when NULL
    COALESCE(price_per_unit, total_spent / NULLIF(quantity, 0)) AS price_clean -- NULLIF prevents divide-by-zero!
FROM retail_sales
WHERE item IS NOT NULL                             -- Drop unrecoverable rows missing core item
  AND quantity IS NOT NULL;                        -- Drop rows with missing quantity`,
      explanation:
        '`COALESCE(a, b)` returns `a` if non-NULL, else `b`. Wrapping `NULLIF(quantity, 0)` in SQL is a great safety habit to prevent division-by-zero crashes!'
    },
    {
      title: "3. Leakage-Free Scikit-learn Pipeline + Missingness Indicators (Module 2 & Module 3)",
      lang: "python",
      code: `import pandas as pd                                             # Tabular data handling
from sklearn.model_selection import train_test_split            # Split data BEFORE any imputation!
from sklearn.compose import ColumnTransformer                   # Apply separate pipes to numeric vs categorical cols
from sklearn.pipeline import Pipeline                           # Chains preprocessing + model with zero data leakage
from sklearn.impute import SimpleImputer                        # Univariate imputer with optional missingness flags
from sklearn.preprocessing import OneHotEncoder, StandardScaler # Encoding & scaling inside pipeline
from sklearn.ensemble import GradientBoostingClassifier         # Example supervised classifier

def build_leakage_free_pipeline(X, y):                          # Complete safe tabular ML template
    X_train, X_test, y_train, y_test = train_test_split(        # Step 1: Split FIRST so test stats NEVER leak into train!
        X, y, test_size=0.2, stratify=y, random_state=42        # stratify=y keeps class balance across splits
    )

    cat_cols = X_train.select_dtypes(include=["object", "category", "bool"]).columns.tolist() # Categorical columns
    num_cols = [c for c in X_train.columns if c not in cat_cols]                              # Numerical columns

    # --- Numeric pipeline: Median (robust to outliers) + Binary Missingness Indicators! ---
    num_pipe = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="median", add_indicator=True)), # Adds 0/1 flag per col with NaN (MNAR!)
        ("scaler",  StandardScaler())                                      # Optional for linear/KNN/NN models
    ])

    # --- Categorical pipeline: Explicit 'Missing' category (or most_frequent) + One-Hot ---
    cat_pipe = Pipeline(steps=[
        ("imputer", SimpleImputer(strategy="constant", fill_value="Missing")), # Keeps missingness as its own group!
        ("encoder", OneHotEncoder(handle_unknown="ignore"))                    # Safe against unseen categories in test
    ])

    preprocessor = ColumnTransformer(transformers=[             # Combine numeric & categorical transformers cleanly
        ("num", num_pipe, num_cols),                            # Applies num_pipe only to num_cols
        ("cat", cat_pipe, cat_cols)                             # Applies cat_pipe only to cat_cols
    ])

    clf = Pipeline(steps=[                                      # End-to-end Pipeline guarantees fit on X_train ONLY
        ("preprocess", preprocessor),                           # Learns medians/modes exclusively from X_train
        ("model", GradientBoostingClassifier(random_state=42))  # Trains classifier on clean imputed features
    ])
    clf.fit(X_train, y_train)                                   # Fit both imputer & model strictly on training fold
    return clf, X_test, y_test                                  # clf.predict(X_test) reuses X_train medians automatically!`,
      explanation:
        'Using `SimpleImputer(strategy="median", add_indicator=True)` for skewed numeric labs and `fill_value="Missing"` for categoricals inside a `Pipeline` prevents **data leakage** while preserving **informative missingness (MNAR)**!'
    },
    {
      title: "4. Advanced ML Imputation: KNNImputer, MICE (IterativeImputer) & Native XGBoost",
      lang: "python",
      code: `from sklearn.experimental import enable_iterative_imputer       # Required opt-in import to unlock IterativeImputer (MICE)
from sklearn.impute import KNNImputer, IterativeImputer         # Multivariate ML imputers ("điền khuyết đa biến")
from sklearn.ensemble import RandomForestRegressor              # Non-linear estimator for MICE (similar to MissForest!)
from sklearn.pipeline import Pipeline                           # Leakage-free chaining
from sklearn.preprocessing import StandardScaler                # Mandatory before distance-based KNNImputer!
from xgboost import XGBClassifier                               # Native sparsity-aware tree model

# --- Option A: KNN Imputer (always scale features first!) ---
knn_pipe = Pipeline(steps=[
    ("scaler",  StandardScaler()),                              # Equalizes feature units before Euclidean distance
    ("imputer", KNNImputer(n_neighbors=5, weights="distance"))  # Closer neighbors get higher imputation weight
])

# --- Option B: MICE / MissForest-style IterativeImputer (great for correlated clinical labs!) ---
mice_rf_imputer = IterativeImputer(                             # Predicts each missing column using all other columns
    estimator=RandomForestRegressor(n_estimators=50, random_state=42, n_jobs=-1), # Captures non-linear relationships
    max_iter=10,                                                # Iterative refinement rounds
    add_indicator=True,                                         # Keep binary missing flags alongside imputed labs
    random_state=42                                             # Reproducible results
)

# --- Option C: Native Missing Handling in XGBoost (NO imputation needed!) ---
xgb_native = XGBClassifier(                                     # Learns optimal default Left/Right branch for NaN
    n_estimators=200,                                           # Number of boosting trees
    learning_rate=0.05,                                         # Shrinkage step size
    max_depth=5,                                                # Tree depth
    random_state=42                                             # Pass X_train containing raw np.nan directly to .fit()!
)`,
      explanation:
        'For correlated clinical/biomedical tabular data, compare **Median + Indicator**, **MICE (`IterativeImputer`)**, and **Native XGBoost/LightGBM `NaN`** via Stratified K-Fold CV—let validation Log Loss / AUC decide!'
    },
    {
      title: "5. Time-Series Missing Values: Causal ffill() vs. Look-Ahead Pitfall (Module 1 · 2.6)",
      lang: "python",
      code: `import pandas as pd                                             # Time-series DataFrame tools

def clean_timeseries_missing(df, time_col="Date", val_col="Revenue"): # Safe chronological handling
    df = df.copy()                                              # Preserve raw data
    df[time_col] = pd.to_datetime(df[time_col])                 # Parse timestamps cleanly
    df = df.sort_values(time_col).set_index(time_col)           # Always sort chronologically before filling!

    # --- 1) Forecasting-safe (Causal): Forward Fill ("điền tiến từ quá khứ") ---
    df["val_ffill"] = df[val_col].ffill(limit=3)                # Carries last known past value forward (max 3 steps)

    # --- 2) Historical EDA / Offline Sensor Cleaning: Time-aware Linear Interpolation ---
    df["val_interp"] = df[val_col].interpolate(method="time")   # Uses exact timestamp gaps (ONLY for offline EDA!)

    # --- NEVER DO THIS in Forecasting: ---
    # df[val_col].bfill()        # WRONG: Backward-fill leaks FUTURE timestamps into the past!
    # df[val_col].fillna(df[val_col].mean()) # WRONG: Global mean leaks future trend & flattens seasonality!
    return df                                                   # Ready for lag / rolling feature creation`,
      explanation:
        'In time-series forecasting, **forward-fill (`ffill`)** respects causality (uses only past observations), whereas **backward-fill (`bfill`)** or **global mean** causes **look-ahead bias ("thiên kiến nhìn trước")**!'
    }
  ],

  // ==========================================================================
  // TAB 5: STUDY WITH AI & DEEP Q&A (Clinical + ML Best Practices)
  // ==========================================================================
  qaGroups: [
    {
      icon: "🧠",
      title: "Deep Conceptual & Biomedical ML Q&A on Missing Values",
      description: "High-impact questions for clinical/epidemiological research and tabular ML interviews.",
      items: [
        {
          defaultOpen: true,
          question: "In a medical/cancer screening dataset, a lab column (`Cholesterol` or `CA-125`) is 60% missing. Should I drop the column immediately?",
          answerBlocks: [
            {
              type: "p",
              text: '**Not automatically!** First check **missingness stratified by outcome (`df.groupby("target")["lab"].apply(lambda s: s.isna().mean())`)** (Module 2 · Kaggle 2 Slide 17).'
            },
            {
              type: "list",
              items: [
                'If the column is missing equally across healthy and diseased groups (**MCAR**) and lacks signal even when observed, dropping >70–80% missing columns reduces noise.',
                'If missingness differs strongly between positive and negative patients (**MNAR** — e.g., doctors selectively ordered the biomarker for symptomatic patients), keeping the column + adding a **Missingness Indicator (`lab_is_missing`)** can significantly improve AUC/Log Loss! *(Note: carefully check whether that ordering pattern also exists at deployment time—otherwise it is a **proxy leakage / shortcut feature**!)*'
              ]
            }
          ]
        },
        {
          question: "Why does fitting `SimpleImputer` or `KNNImputer` BEFORE `train_test_split` or outside Cross-Validation cause Data Leakage?",
          answerBlocks: [
            {
              type: "p",
              text: 'If you compute the column median or KNN neighbors on the entire dataset before splitting, **test-set values directly influence the imputed training values** (and vice versa). This subtly inflates cross-validation / test scores.'
            },
            {
              type: "p",
              text: 'Always wrap your imputer inside a `sklearn.pipeline.Pipeline` and pass that pipeline into `cross_val_score` or `.fit(X_train, y_train)`. Scikit-learn automatically re-fits the imputer from scratch on each training fold only!'
            }
          ]
        },
        {
          question: "When should I let XGBoost / LightGBM handle `NaN` natively vs. imputing explicitly?",
          answerBlocks: [
            {
              type: "list",
              items: [
                '**Let XGBoost / LightGBM handle `NaN` natively** when your features have informative missingness (MNAR) or non-linear tree interactions—at every split, the tree evaluates sending all `NaN` rows Left vs. Right and picks whichever maximizes Gain!',
                "**Impute explicitly** when: (1) you use models that crash on `NaN` (**Logistic Regression**, **SVM**, **KNN**, **MLP / PyTorch Neural Networks**, scikit-learn's classic `GradientBoostingClassifier`), (2) you want an exact fair comparison across linear + tree + neural models on identical preprocessed features (like Module 3 · 8.30), or (3) you want deterministic domain-formula recovery first."
              ]
            }
          ]
        },
        {
          question: "What is the key difference between `SimpleImputer(strategy='mean')` and `SimpleImputer(strategy='median')`?",
          answerBlocks: [
            {
              type: "p",
              text: '**Mean** is pulled heavily by extreme outliers and right-skewed distributions (like hospital stay length, blood biomarker spikes, or house prices). **Median** is the 50th percentile—completely robust to extreme outliers—making `strategy="median"` the safer default for continuous tabular features.'
            }
          ]
        },
        {
          question: "In Random Forest Proximity Imputation (Module 3 · 8.19), why do we iterate Steps 2–4 multiple times instead of stopping after 1 pass?",
          answerBlocks: [
            {
              type: "p",
              text: 'On Iteration 1, the Random Forest is trained using rough initial guesses (e.g., `Weight = 167.5`), so leaf assignments and proximities are slightly noisy. After updating `Weight` to `198.5` via proximity weights, rebuilding the forest produces **cleaner tree splits and sharper proximities**. Repeating 5–7 times lets the imputed values stabilize consistently with the full feature structure.'
            }
          ]
        }
      ]
    }
  ],

  // ==========================================================================
  // TAB 6: INTERACTIVE QUIZ PRACTICE (12 Verified Questions)
  // ==========================================================================
  quizzes: [
    {
      id: "mv-q1",
      number: 1,
      source: "extra",
      topic: "Missing vs. Invalid Values (Warm-up 6.3)",
      question: "A patient record has `Age = -5` and `Phone = NULL`. How are these two data quality issues classified?",
      options: [
        "Both are Missing Values.",
        "`Age = -5` is an **Invalid Value** (violates numeric/business logic), while `Phone = NULL` is a **Missing Value**.",
        "`Age = -5` is a Missing Value, while `Phone = NULL` is a Duplicate.",
        "Both can be ignored safely because SQL `AVG()` handles them automatically."
      ],
      answer: 1,
      explanation: [
        '`Phone = NULL` is absent (**Missing Value**); `Age = -5` contains a value that violates domain rules (**Invalid Value**), which silently corrupts averages if not filtered (**Option B**).'
      ]
    },
    {
      id: "mv-q2",
      number: 2,
      source: "extra",
      topic: "Not Applicable Context (Warm-up 6.3)",
      question: "In a customer table, `Divorce_Date` is `NULL` for customers whose `Marital_Status = 'Single'`. What is the right way to handle these `NULL`s?",
      options: [
        "Drop all single customers from the dataset.",
        "Impute the median `Divorce_Date` of divorced customers.",
        "Recognize this as **Not Applicable**—keep as `NULL` (or encode explicitly as `'N/A'`), do NOT impute a fake date.",
        "Fill with today's date."
      ],
      answer: 2,
      explanation: [
        "Imputing a divorce date for single people injects false domain facts! Keep **Not Applicable** fields as `NULL` or a distinct `'N/A'` marker (**Option C**)."
      ]
    },
    {
      id: "mv-q3",
      number: 3,
      source: "extra",
      topic: "Deterministic Math Recovery (Warm-up 6.3)",
      question: "In `retail_sales`, 76 rows have `price_per_unit = NaN` while both `total_spent` and `quantity (> 0)` are known. What is the **best** Pandas line to recover `price_per_unit`?",
      options: [
        "`df.dropna()`",
        "`df['price_per_unit'].fillna(0)`",
        "`df['price_per_unit'].fillna(df['total_spent'] / df['quantity'])`",
        "`df['price_per_unit'].fillna(df['price_per_unit'].mean())`"
      ],
      answer: 2,
      explanation: [
        'Whenever an exact domain equation exists ($\\text{price} = \\text{total} / \\text{quantity}$), **deterministic recovery** restores the true value with zero error (**Option C**).'
      ]
    },
    {
      id: "mv-q4",
      number: 4,
      source: "extra",
      topic: "SQL COALESCE Syntax (Warm-up 6.3)",
      question: "Which SQL expression cleanly replaces `NULL` values in `discount_applied` with `'False'`?",
      options: [
        "`FILLNA(discount_applied, 'False')`",
        "`COALESCE(discount_applied, 'False')`",
        "`DROPNA(discount_applied, 'False')`",
        "`ISNULL_REPLACE(discount_applied)`"
      ],
      answer: 1,
      explanation: [
        'Standard SQL uses `COALESCE(col, default_val)` to return the first non-NULL value (**Option B**).'
      ]
    },
    {
      id: "mv-q5",
      number: 5,
      source: "extra",
      topic: "Missingness Mechanisms (MCAR / MAR / MNAR)",
      question: "In a clinical cohort, physicians routinely skip ordering `Triglyceride_Level` for healthier low-risk patients, so missingness is strongly correlated with patient disease status. Which missingness mechanism is this?",
      options: [
        "MCAR (Missing Completely At Random)",
        "MNAR (Missing Not At Random) — informative missingness!",
        "Duplicate record error",
        "Pure sensor Gaussian noise"
      ],
      answer: 1,
      explanation: [
        'Because the probability of being missing depends on the patient\'s underlying clinical status/unobserved level, this is **MNAR**—adding a **Missingness Indicator** can capture that signal (**Option B**).'
      ]
    },
    {
      id: "mv-q6",
      number: 6,
      source: "extra",
      topic: "Preserving Informative Missingness (Module 2 · 20.7)",
      question: "When missingness differs noticeably across target classes, why can plain median imputation hurt model performance, and how do you fix it?",
      options: [
        "Median imputation creates negative numbers; fix by squaring the column.",
        "Median imputation makes missing rows indistinguishable from normal median patients; fix by adding a **binary Missingness Indicator** (`SimpleImputer(add_indicator=True)`).",
        "Median imputation only works on text strings.",
        "Fix by filling with `9999999` in Linear Regression."
      ],
      answer: 1,
      explanation: [
        'Adding a `0/1` missingness indicator preserves the exact fact that a feature was absent while still giving the model a clean numeric value (**Option B**).'
      ]
    },
    {
      id: "mv-q7",
      number: 7,
      source: "extra",
      topic: "Random Forest Proximity Categorical Imputation (Module 3 · 8.19)",
      question: "In the Module 3 Heart Disease example, Sample 4 has normalized proximities $P_{4,1} = 0.1$ (`No`), $P_{4,2} = 0.1$ (`Yes`), and $P_{4,3} = 0.8$ (`No`) for `Blocked Arteries`. What are the average proximities for `No` vs. `Yes`, and what gets imputed?",
      options: [
        "`No`: `0.90`, `Yes`: `0.10` → impute `No`",
        "`No`: `0.45`, `Yes`: `0.10` → impute `No`",
        "`No`: `0.10`, `Yes`: `0.45` → impute `Yes`",
        "`No`: `0.30`, `Yes`: `0.30` → tie"
      ],
      answer: 1,
      explanation: [
        'There are 2 samples with `No` (Samples 1 & 3): $\\text{AvgProx}(\\text{No}) = (0.1 + 0.8)/2 = \\mathbf{0.45}$. There is 1 sample with `Yes` (Sample 2): $\\text{AvgProx}(\\text{Yes}) = 0.1/1 = \\mathbf{0.10}$. Since $0.45 > 0.10$, impute **`No`** (**Option B**).'
      ]
    },
    {
      id: "mv-q8",
      number: 8,
      source: "extra",
      topic: "Random Forest Proximity Numerical Imputation (Module 3 · 8.19)",
      question: "Using the same proximities ($P_{4,1} = 0.1, P_{4,2} = 0.1, P_{4,3} = 0.8$) and observed weights $W_1 = 125, W_2 = 180, W_3 = 210$, what is the refined proximity-weighted `Weight` for Sample 4?",
      options: ["`167.5`", "`171.7`", "`198.5`", "`210.0`"],
      answer: 2,
      explanation: [
        'Sum of proximities $= 0.1 + 0.1 + 0.8 = 1.0$. Weighted average $= 125(0.1) + 180(0.1) + 210(0.8) = 12.5 + 18.0 + 168.0 = \\mathbf{198.5}$ (**Option C**).'
      ]
    },
    {
      id: "mv-q9",
      number: 9,
      source: "extra",
      topic: "Preventing Data Leakage in Imputation (Module 3 · 8.30)",
      question: "Which workflow is **completely free of Data Leakage** when applying `SimpleImputer(strategy='median')`?",
      options: [
        "Run `df.fillna(df.median())` on the entire DataFrame, then call `train_test_split`.",
        "Split `X_train, X_test` first, fit `SimpleImputer` inside a `Pipeline` on `X_train` only, then call `.transform(X_test)` / `.predict(X_test)`.",
        "Fit one `SimpleImputer` on `X_train` and a second separate `SimpleImputer` on `X_test`.",
        "Compute the median on `X_test` and apply it to `X_train`."
      ],
      answer: 1,
      explanation: [
        'Imputation statistics must be learned strictly from `X_train` and applied unchanged to `X_test`—wrapping `SimpleImputer` inside a scikit-learn `Pipeline` guarantees this automatically (**Option B**).'
      ]
    },
    {
      id: "mv-q10",
      number: 10,
      source: "extra",
      topic: "KNNImputer Preprocessing Requirement",
      question: "Why should you apply `StandardScaler()` **before** `KNNImputer` on features like `Age` (`20–80`) and `Annual_Income` (`20,000–200,000`)?",
      options: [
        "`KNNImputer` only accepts integers.",
        "Without scaling, Euclidean distance is completely dominated by the large-scale `Annual_Income` column, making `Age` virtually ignored when choosing nearest neighbors.",
        "Scaling removes all missing values automatically.",
        "`StandardScaler` converts text into numbers."
      ],
      answer: 1,
      explanation: [
        'Distance-based algorithms (KNN, `KNNImputer`) rely on Euclidean distances; scaling puts all numeric features on comparable unit variance (**Option B**).'
      ]
    },
    {
      id: "mv-q11",
      number: 11,
      source: "extra",
      topic: "Native Missing Values in XGBoost / LightGBM",
      question: "How do **XGBoost** and **LightGBM** handle `np.nan` values natively without requiring prior imputation?",
      options: [
        "They automatically drop every row containing `np.nan`.",
        "They replace every `np.nan` with `0` before training.",
        "At each tree split, they test routing all `NaN` samples to the Left vs. Right child and learn whichever default direction maximizes split Gain.",
        "They raise a `ValueError` whenever `np.nan` appears."
      ],
      answer: 2,
      explanation: [
        'XGBoost and LightGBM use **sparsity-aware split finding** to learn an optimal default branch for missing values at every node (**Option C**).'
      ]
    },
    {
      id: "mv-q12",
      number: 12,
      source: "extra",
      topic: "Time-Series Look-Ahead Leakage (Module 1 · 2.6)",
      question: "You are building a real-time forecasting model on daily revenue time-series data where Tuesday's value is missing. Which imputation method causes **look-ahead data leakage** (using the future)?",
      options: [
        "Forward-fill (`ffill()`) using Monday's value",
        "Backward-fill (`bfill()`) using Wednesday's value or global dataset mean",
        "Using a trailing 7-day rolling mean from prior days",
        "Adding a binary `is_missing` flag alongside `ffill()`"
      ],
      answer: 1,
      explanation: [
        'At Tuesday, Wednesday has not happened yet! Both `bfill()` and global mean pull future observations backward into Tuesday, creating **look-ahead bias** (**Option B**).'
      ]
    }
  ]
});
