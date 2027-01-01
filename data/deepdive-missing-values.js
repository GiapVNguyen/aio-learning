// ============================================================================
// Deep Dives · Core Lesson: Handling Missing Values (Pandas, SQL, ML & Multiple Imputation)
// Synthesized from AIO 2026 + Clinical Biostatistics Workflow (KALC-R Lung Cancer):
//   - Warm-up (6.3 Data Cleaning: Pandas & SQL Slides v3 + Scripts)
//   - Module 1 (2.6 Tabular & Time-series Data Slides v2)
//   - Module 2 (20.7 Kaggle Competition 2 — Clinical Missingness as Information)
//   - Module 3 (8.19 Random Forest Proximity Imputation + 8.30 GB/XGB/LGBM Pipelines)
//   - Clinical Biostatistics / SAS Workflow (KALC-R Lung Cancer: PROC MI FCS + PROC MIANALYZE)
// Language: Academic English with Vietnamese technical terms in quotes ("...")
// ============================================================================

window.AIO_REGISTER_LESSON("deepdive", {
  id: "dd-missing-values",
  date: "Core",
  moduleLabel: "Data Cleaning, ML Imputation & Biostatistics MI",
  title: "Handling Missing Values: SQL/Pandas, ML Pipelines & Multiple Imputation",
  subtitleVi: "Xử lý dữ liệu khuyết: SQL/Pandas, ML Imputation & Multiple Imputation (Rubin's Rules / SAS)",
  summary:
    'A complete cross-module synthesis bridging **Machine Learning** and **Clinical Biostatistics** for handling **missing values ("giá trị bị khuyết")**: SQL/Pandas cleaning, **informative missingness ("khuyết dữ liệu mang thông tin")**, Random Forest **Proximity Matrices ("ma trận độ gần")**, leakage-free Scikit-learn Pipelines, and gold-standard **Multiple Imputation ("điền khuyết bội")** using **FCS**, **Rubin\'s Rules ("quy tắc Rubin")**, and SAS `PROC MI` / `PROC MIANALYZE`.',
  sources: [
    "Warm-up 6.3 (Data Cleaning SQL & Pandas)",
    "Module 1 · 2.6 (Tabular & Time-series)",
    "Module 2 · 20.7 (Kaggle Clinical EDA)",
    "Module 3 · 8.19 & 8.30 (RF Proximity & Sklearn Pipelines)",
    "KALC-R Biostatistics SAS (PROC MI FCS & PROC MIANALYZE)"
  ],

  // ==========================================================================
  // TAB 1: CORE LECTURE (7 Sections + 3 Custom SVG Diagrams)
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
            ["`IterativeImputer` (Single MICE) / RF Proximity", "Yes (multivariate)", "ML prediction on tabular/clinical cohorts with MAR correlations.", "Outputs only 1 imputed dataset (Single Imputation)—fine for predictive ML, but **underestimates Standard Errors** for statistical inference!"],
            ["**Multiple Imputation (`PROC MI` + `PROC MIANALYZE` / R `mice`)**", "Yes (stochastic FCS)", "**Clinical epidemiology & hypothesis testing** (valid aOR, HR, 95% CI, p-values under MAR).", "Must include **outcome + covariates + auxiliary variables** in imputation model; pool via **Rubin's Rules** on log scale!"],
            ["Native Tree Splits (`XGBoost`, `LightGBM`, `CatBoost`)", "Yes (automatic!)", "Tabular ML competitions & production tree models.", "**Sparsity-aware split finding** learns whether `NaN` goes Left or Right at each node—test BOTH native `NaN` and explicit imputation on CV!"],
            ["Time-Series `ffill()` / `interpolate(method='time')`", "Temporal continuity", "Daily sales, ICU vitals, sensor streams (Module 1 · 2.6).", "**NEVER** use backward-fill (`bfill`) or global mean on forecasting sets—they leak future information (**look-ahead bias**, \"thiên kiến nhìn trước\")!"]
          ]
        }
      ]
    },
    {
      icon: "🧬",
      title: "7. Multiple Imputation (MI), FCS & Rubin's Rules — Clinical Biostatistics Standard (SAS)",
      blocks: [
        {
          type: "p",
          text: 'All methods in Sections 4–6 perform **Single Imputation ("điền khuyết đơn")**: they fill each missing cell with **one single value**. While single imputation works well for pure ML prediction (maximizing AUC/F1 on a test set), it is **statistically invalid for clinical inference** (estimating Adjusted Odds Ratios, Hazard Ratios, 95% Confidence Intervals, and $p$-values) because treating guessed values as 100% certain **artificially shrinks Standard Errors (SE)** and inflates false-positive findings!'
        },
        {
          type: "callout",
          variant: "success",
          title: 'The Gold Standard in Medical Research: Multiple Imputation ("Điền khuyết bội")',
          text: 'Instead of filling each missing cell once, **Multiple Imputation (Rubin, 1987)** generates **$m$ complete datasets** (e.g., $m = 20$) via stochastic posterior draws, fits the exact same statistical model on each dataset independently, and pools all $m$ results using **Rubin\'s Rules ("quy tắc Rubin")** to properly incorporate both **within-imputation** ($W$) and **between-imputation** ($B$) uncertainty!'
        },
        {
          type: "svg",
          caption: "3-Phase Multiple Imputation Workflow: Impute (PROC MI FCS) → Analyze (PROC LOGISTIC) → Pool (PROC MIANALYZE)",
          svg: `<svg viewBox="0 0 780 235" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Three-phase Multiple Imputation workflow: Impute, Analyze, Pool">
            <defs>
              <marker id="miArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
              </marker>
            </defs>
            <rect x="8" y="8" width="764" height="219" rx="14" fill="#0f172a"/>
            <!-- Input Box -->
            <rect x="22" y="64" width="128" height="104" rx="11" fill="#1e293b" stroke="#f87171" stroke-width="2"/>
            <text x="86" y="92" text-anchor="middle" fill="#fecaca" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">Incomplete Data</text>
            <text x="86" y="112" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="10.5">KALC-R Cohort</text>
            <text x="86" y="130" text-anchor="middle" fill="#fca5a5" font-family="system-ui,sans-serif" font-size="10">e.g. ECOG missing</text>
            <text x="86" y="148" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="9.5">+ Outcome + Aux vars</text>

            <!-- Arrow 1 -->
            <path d="M 150 116 L 182 116" fill="none" stroke="#38bdf8" stroke-width="2.2" marker-end="url(#miArr)"/>

            <!-- Phase 1: Impute -->
            <rect x="186" y="26" width="176" height="180" rx="12" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2"/>
            <text x="274" y="50" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">1. IMPUTE (PROC MI)</text>
            <text x="274" y="68" text-anchor="middle" fill="#bfdbfe" font-family="system-ui,sans-serif" font-size="10">FCS Logistic · m = 20 draws</text>
            <rect x="204" y="80" width="140" height="28" rx="6" fill="#0f172a" stroke="#93c5fd" stroke-width="1.2"/>
            <text x="274" y="98" text-anchor="middle" fill="#e0f2fe" font-family="ui-monospace,monospace" font-size="10.5">Dataset _Imp_ = 1</text>
            <rect x="204" y="114" width="140" height="28" rx="6" fill="#0f172a" stroke="#93c5fd" stroke-width="1.2"/>
            <text x="274" y="132" text-anchor="middle" fill="#e0f2fe" font-family="ui-monospace,monospace" font-size="10.5">Dataset _Imp_ = 2</text>
            <text x="274" y="158" text-anchor="middle" fill="#93c5fd" font-family="system-ui,sans-serif" font-weight="700" font-size="12">⋮</text>
            <rect x="204" y="166" width="140" height="28" rx="6" fill="#0f172a" stroke="#93c5fd" stroke-width="1.2"/>
            <text x="274" y="184" text-anchor="middle" fill="#e0f2fe" font-family="ui-monospace,monospace" font-size="10.5">Dataset _Imp_ = 20</text>

            <!-- Arrow 2 -->
            <path d="M 362 116 L 394 116" fill="none" stroke="#38bdf8" stroke-width="2.2" marker-end="url(#miArr)"/>

            <!-- Phase 2: Analyze -->
            <rect x="398" y="26" width="166" height="180" rx="12" fill="#4c1d95" stroke="#c084fc" stroke-width="2"/>
            <text x="481" y="50" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">2. ANALYZE (× 20)</text>
            <text x="481" y="68" text-anchor="middle" fill="#e9d5ff" font-family="system-ui,sans-serif" font-size="10">PROC LOGISTIC by _Imp_</text>
            <rect x="414" y="80" width="134" height="28" rx="6" fill="#0f172a" stroke="#d8b4fe" stroke-width="1.2"/>
            <text x="481" y="98" text-anchor="middle" fill="#f3e8ff" font-family="ui-monospace,monospace" font-size="10.5">β̂₁ , SE₁</text>
            <rect x="414" y="114" width="134" height="28" rx="6" fill="#0f172a" stroke="#d8b4fe" stroke-width="1.2"/>
            <text x="481" y="132" text-anchor="middle" fill="#f3e8ff" font-family="ui-monospace,monospace" font-size="10.5">β̂₂ , SE₂</text>
            <text x="481" y="158" text-anchor="middle" fill="#d8b4fe" font-family="system-ui,sans-serif" font-weight="700" font-size="12">⋮</text>
            <rect x="414" y="166" width="134" height="28" rx="6" fill="#0f172a" stroke="#d8b4fe" stroke-width="1.2"/>
            <text x="481" y="184" text-anchor="middle" fill="#f3e8ff" font-family="ui-monospace,monospace" font-size="10.5">β̂₂₀ , SE₂₀</text>

            <!-- Arrow 3 -->
            <path d="M 564 116 L 596 116" fill="none" stroke="#38bdf8" stroke-width="2.2" marker-end="url(#miArr)"/>

            <!-- Phase 3: Pool -->
            <rect x="600" y="42" width="156" height="148" rx="12" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
            <text x="678" y="68" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="12.5">3. POOL (Rubin's)</text>
            <text x="678" y="86" text-anchor="middle" fill="#a7f3d0" font-family="system-ui,sans-serif" font-size="10">PROC MIANALYZE</text>
            <text x="678" y="110" text-anchor="middle" fill="#ecfdf5" font-family="ui-monospace,monospace" font-size="10.5">β̄ = mean(β̂ₖ)</text>
            <text x="678" y="130" text-anchor="middle" fill="#ecfdf5" font-family="ui-monospace,monospace" font-size="10.5">T = W + (1+1/m)B</text>
            <text x="678" y="154" text-anchor="middle" fill="#6ee7b7" font-family="system-ui,sans-serif" font-weight="700" font-size="10.5">Valid aOR = exp(β̄)</text>
            <text x="678" y="172" text-anchor="middle" fill="#a7f3d0" font-family="system-ui,sans-serif" font-size="10">&amp; Honest 95% CI!</text>
          </svg>`
        },
        {
          type: "h3",
          text: "Four Essential Rules from Real Clinical Research (KALC-R Lung Cancer Cohort)"
        },
        {
          type: "list",
          ordered: true,
          items: [
            '**Use FCS ("Fully Conditional Specification"):** In SAS `PROC MI`, `fcs logistic(...)` specifies a tailored regression model per incomplete variable (logistic for binary `ECOG`, discriminant/multinomial for categorical, PMM/linear regression for continuous)—handling arbitrary non-monotone missingness flexibly.',
            '**ALWAYS include the Outcome (`pn_group`) in the Imputation Model:** Unlike ML predictive pipelines, statistical inference MI MUST include the study outcome in `PROC MI`. Omitting the outcome assumes zero correlation between `ECOG` and `pn_group` for imputed cases, **biasing effect estimates toward the null (aOR → 1.0)**!',
            '**Add Rich Auxiliary Variables ("biến phụ trợ"):** Include observed clinical predictors outside the primary regression—such as diagnosis year (`dbyear`), adjuvant therapy (`has_chemo`, `has_rt`), surgical approach (`open_surg`), granular symptoms (`cough`, `sputum`, `dyspnea`, `hemoptysis`), and histology—to make the **MAR assumption ("giả định MAR")** far more plausible!',
            '**Triangulate with a Sensitivity Analysis Suite:** Journal reviewers expect you to prove your primary findings are not an artifact of how missingness was handled. Always report an **SMD balance audit** (recorded vs. missing) plus parallel sensitivity models!'
          ]
        },
        {
          type: "table",
          caption: "Clinical Missingness Sensitivity Analysis Suite (KALC-R ECOG Example)",
          headers: ["Sensitivity Strategy", "Cohort N", "Strength", "Limitation / Bias Risk"],
          rows: [
            ["1. Complete-Case Analysis (CCA)", "Smallest (drops missing ECOG)", "Simple, transparent primary anchor; unbiased if missingness depends only on covariates (not outcome).", "Loses statistical power & can introduce **selection bias** if excluded patients differ systematically."],
            ["2. Missing-Indicator (`ECOG='9'`)", "Expanded $N$", "Retains all patients; tests directly whether `Missing ECOG` itself predicts outcome (MNAR check).", "Can bias **other** regression coefficients in non-randomized observational studies (even under MCAR!)."],
            ["3. Excluding the Variable", "Expanded $N$", "Checks stability of all remaining predictors (e.g., `cT stage`, `lobe`, `age`) without ECOG.", "Risk of **unmeasured confounding** if ECOG is a true confounder."],
            ["4. Multiple Imputation (`FCS, m=20` + Rubin's Rules)", "Expanded $N$", "**Gold standard under MAR**: preserves full sample size AND propagates imputation uncertainty into valid 95% CIs.", "Requires well-specified imputation model (including outcome + auxiliary variables) & careful verification of MAR."]
          ]
        }
      ]
    },
    {
      icon: "🫁",
      title: "8. Case Study KALC-R (Ung thư phổi): 3 Cơ chế Khuyết ECOG & Cách tính SMD",
      blocks: [
        {
          type: "callout",
          variant: "warn",
          title: "Kết luận cốt lõi cho bài KALC-R (N = 3,960; Khuyết ECOG: 682 ca = 17.2%)",
          text: 'Dữ liệu khuyết `ECOG` trong bài ung thư phổi này **CHẮC CHẮN KHÔNG PHẢI MCAR**. Cơ chế chính nghiêng mạnh về **MAR ("khuyết ngẫu nhiên có điều kiện")** — phụ thuộc mạnh vào các biến đã quan sát được (nhất là năm chẩn đoán `dbyear`), **NHƯNG không thể loại trừ hoàn toàn một phần MNAR ("khuyết không ngẫu nhiên")**.'
        },
        {
          type: "h3",
          text: "A. Phân tích 3 cơ chế khuyết dữ liệu gắn trực tiếp với bằng chứng KALC-R"
        },
        {
          type: "list",
          ordered: true,
          items: [
            '**MCAR — Bác bỏ hoàn toàn:** Nếu khuyết ngẫu nhiên hoàn toàn, nhóm có ghi ECOG (n = 3,278) và nhóm khuyết ECOG (n = 682) phải giống nhau ở mọi đặc điểm (SMD < 0.10). Thực tế có rất nhiều biến chênh lệch rõ: năm chẩn đoán `dbyear` (**SMD = 0.419**), hóa trị bổ trợ (**SMD = 0.167**), di căn hạch `pN2–pN3` (**SMD = 0.159**), nhóm `cT` (**SMD = 0.149**), nhóm tuổi (**SMD = 0.132**), xạ trị bổ trợ (**SMD = 0.126**), hút thuốc (**SMD = 0.125**) và mổ mở (**SMD = 0.116**).',
            '**MAR — Cơ chế chính (giải thích phần lớn việc khuyết):** Tín hiệu mạnh nhất giải thích việc khuyết ECOG là **năm chẩn đoán (`dbyear`, SMD = 0.419)** — tập trung dồn mạnh vào năm 2020 (181/682 ca) và 2019 (114 ca), phản ánh yếu tố hành chính/biểu mẫu thu thập registry theo thời gian. Hơn nữa, toàn bộ mẫu là bệnh nhân giai đoạn sớm **đã phẫu thuật** (đủ thể trạng chịu mổ, đa số ECOG 0–1) nên ít bị khuyết do quá nặng. Đưa các **biến phụ trợ ("auxiliary variables")** như `yr_cat`, `has_chemo`, `has_rt`, `open_surg`, triệu chứng hô hấp, mô bệnh học và kết cục `pn_group` vào `PROC MI` giúp giả định MAR trở nên hợp lý hơn nhiều.',
            '**MNAR — Không thể loại trừ tuyệt đối:** Về nguyên tắc thống kê, không có phép kiểm định nào chứng minh 100% MAR vs. MNAR từ dữ liệu quan sát được. Trong mô hình Missing-Indicator đa thức, ngay cả khi đã hiệu chỉnh tuổi, giới, hút thuốc, lý do phát hiện, thùy phổi và `cT`, nhóm khuyết ECOG (`ecog_grp3 = 9`) vẫn có nguy cơ `pN2–pN3` thấp hơn rõ rệt (**aOR = 0.48**, 95% CI: 0.30–0.79, p = 0.0038). Điều này gợi ý 2 khả năng mang yếu tố MNAR nhẹ: (1) bác sĩ dễ bỏ sót ghi ECOG ở ca rất khỏe (**thực chất là ECOG 0**) mổ nội soi đơn giản; hoặc (2) khác biệt thực hành ghi chép/vét hạch giữa các **bệnh viện** chưa có biến định danh trung tâm trong dataset.'
          ]
        },
        {
          type: "table",
          caption: "Bảng Audit Cân bằng KALC-R: Có ghi ECOG (n=3,278) vs. Khuyết ECOG (n=682)",
          headers: ["Biến đặc điểm", "Có ghi ECOG (n=3,278)", "Khuyết ECOG (n=682)", "SMD", "Diễn giải nhanh"],
          rows: [
            ["**Diagnosis year (`dbyear`)**", "2018: 589; 2017: 529; 2019: 513", "2020: 181; 2019: 114; 2018: 98", "**0.419**", "Lệch **rất mạnh** → bác bỏ MCAR, gợi ý yếu tố hành chính/năm (MAR)."],
            ["**Adjuvant systemic therapy**", "890 (27.2%)", "137 (20.1%)", "**0.167**", "Nhóm khuyết ít hóa trị bổ trợ hơn."],
            ["**Occult pN2–pN3**", "212 (6.5%)", "21 (3.1%)", "**0.159**", "Nhóm khuyết ít pN2–pN3 hơn một nửa (gợi ý một phần MNAR)."],
            ["**Clinical T group (`ct_grp`)**", "T1a/b: 1131; T2: 910; T1c: 794", "T1a/b: 231; T2: 186; T1c: 149", "**0.149**", "Mất cân bằng nhẹ."],
            ["**Age group (`<65 / 65-74 / >=75`)**", "1621 / 1194 / 463", "296 / 266 / 120", "**0.132**", "Nhóm khuyết có tỷ lệ `>=75` tuổi cao hơn (17.6% vs. 14.1%)."],
            ["**Age, mean (SD)** *(biến liên tục)*", "64.2 (9.6)", "65.1 (9.7)", "**0.096**", "Lệch ~0.9 tuổi (~1/10 SD), ngay dưới ngưỡng cân bằng 0.10."],
            ["**Male sex (`gender`)** *(biến nhị phân)*", "1,811 (55.2%)", "379 (55.6%)", "**0.007**", "Chỉ lệch 0.33 điểm % → **gần như giống hệt nhau**."]
          ]
        },
        {
          type: "callout",
          variant: "success",
          title: "Kiểm chứng độ vững (Sensitivity Triangulation) trong bài KALC-R",
          text: 'Dù không loại trừ tuyệt đối MNAR nhẹ, ước lượng hiệu ứng `ECOG ≥ 1` trên nhánh **pN1** gần như trùng khớp trên mọi phương pháp: **Complete-Case** (`aOR = 1.49`, 95% CI 1.09–2.03, p = 0.011), **Missing-Indicator** (`aOR = 1.41`, 95% CI 1.04–1.92, p = 0.028), và **Multiple Imputation m=20** (`aOR = 1.48`, 95% CI 1.07–2.05, p = 0.018). Nhánh **pN2–pN3** cũng đồng nhất không có ý nghĩa (`aOR = 1.22 / 1.19 / 1.24`, tất cả p > 0.20) → kết luận nghiên cứu rất vững!'
        },
        {
          type: "h3",
          text: "B. SMD (Standardized Mean Difference) là gì & Vì sao Age = 0.096 còn Gender = 0.007?"
        },
        {
          type: "p",
          text: '**SMD ("Chênh lệch trung bình chuẩn hóa")** đo khoảng cách giữa 2 nhóm theo đơn vị **"bao nhiêu lần độ lệch chuẩn"**. Khác với $p$-value (dễ nhỏ giả tạo khi cỡ mẫu lớn như N ≈ 4,000), SMD **không phụ thuộc cỡ mẫu**: **SMD < 0.10** = cân bằng tốt; **0.10 – < 0.20** = lệch nhẹ; **≥ 0.20** = lệch rõ.'
        },
        {
          type: "list",
          items: [
            '**Biến liên tục — `Age` (SMD = 0.096):** Lấy hiệu trung bình (~0.93 tuổi) chia cho độ lệch chuẩn gộp ($\\sqrt{(9.6^2 + 9.7^2)/2} \\approx 9.65$ tuổi) ra `0.096` (~1/10 độ lệch chuẩn). Khi chia thành 3 nhóm tuổi (`<65`, `65–74`, `>=75`), dùng **Multivariate Mahalanobis SMD** gom cả 3 mức nên tăng lên `0.132`.',
            '**Biến nhị phân — `Male sex` (SMD = 0.007):** Tỷ lệ nam là `0.55247` (55.2%) vs. `0.55572` (55.6%), hiệu chỉ `0.00325`. Chia cho độ lệch chuẩn gộp nhị phân ($\\sqrt{[p_1(1-p_1) + p_2(1-p_2)]/2} \\approx 0.497$) ra `0.00654 ≈ 0.007` — gần như bằng 0.',
            '**So sánh trực tiếp:** `Age` (0.096) lệch lớn gấp ~14 lần `Gender` (0.007) vì nhóm khuyết ECOG có hơi lớn tuổi hơn một chút (~0.9 tuổi), trong khi giới tính giữa hai nhóm gần như giống hệt nhau.'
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
    },
    {
      title: "Rubin's Rules: Pooled Estimate & Total Variance in Multiple Imputation",
      category: "Biostatistics · Multiple Imputation",
      latex: String.raw`$$\bar{Q} = \frac{1}{m}\sum_{k=1}^{m}\hat{Q}_k, \qquad W = \frac{1}{m}\sum_{k=1}^{m} U_k, \qquad B = \frac{1}{m-1}\sum_{k=1}^{m}(\hat{Q}_k - \bar{Q})^2, \qquad T = W + \left(1 + \frac{1}{m}\right)B$$`,
      intuition:
        'Combines parameter estimates $\\hat{Q}_k$ (e.g., log-odds $\\hat{\\beta}_k$) and their squared standard errors $U_k = \\text{SE}_k^2$ across $m$ imputed datasets. **Total variance $T$** adds the average **within-imputation variance ($W$)** plus the **between-imputation variance ($B$)** scaled by $(1 + 1/m)$ for using finite $m$.',
      symbols: [
        '$m$: Number of imputed datasets (e.g., $m = 20$ in KALC-R `PROC MI`; rule of thumb: $m \\ge$ percentage of incomplete cases).',
        '$W$: Average **Within-Imputation Variance ("phương sai nội bộ")** — sampling uncertainty if data were complete.',
        '$B$: **Between-Imputation Variance ("phương sai giữa các lần điền khuyết")** — extra uncertainty caused purely by missing data! (Single imputation wrongly sets $B = 0$!)'
      ],
      workedExample: {
        title: "Why Single Imputation Underestimates SE vs. Rubin's Rules (m = 20)",
        steps: [
          'Suppose across $m = 20$ imputed datasets, the average log-odds for `ECOG ≥ 1` is $\\bar{\\beta} = 0.40$, average within-imputation variance is $W = 0.0100$ (so naive Single Imputation SE $= \\sqrt{0.0100} = 0.100$), and between-imputation variance across the 20 draws is $B = 0.0040$.',
          'Compute **Total Variance** by Rubin\'s Rules: $T = W + (1 + \\frac{1}{20})B = 0.0100 + 1.05 \\times 0.0040 = 0.0100 + 0.0042 = \\mathbf{0.0142}$.',
          'Honest **Pooled SE**: $\\text{SE}_{\\text{MI}} = \\sqrt{0.0142} \\approx \\mathbf{0.119}$ (19% wider than the overly optimistic $0.100$ from Single Imputation!).',
          'Relative increase in variance due to missingness: $r = (1 + 1/m)B / W = 0.0042 / 0.0100 = 0.42$ ($42\\%$ extra variance from missing ECOG—properly reflected in your 95% CI and $p$-value!).'
        ]
      }
    },
    {
      title: "Pooling Logistic Regression Estimates: Log-Odds Scale to Adjusted Odds Ratio (aOR)",
      category: "Biostatistics · SAS PROC MIANALYZE",
      latex: String.raw`$$\text{aOR} = \exp(\bar{\beta}), \qquad 95\%\text{ CI} = \Bigl[\exp\!\bigl(\bar{\beta} - t_{\nu,\,0.975}\sqrt{T}\bigr),\; \exp\!\bigl(\bar{\beta} + t_{\nu,\,0.975}\sqrt{T}\bigr)\Bigr]$$`,
      intuition:
        'Never average raw Odds Ratios across imputations (ORs are right-skewed!). `PROC MIANALYZE` pools the symmetric **log-odds (`Estimate`)** and `StdErr` using Rubin\'s Rules (with Barnard-Rubin degrees of freedom $\\nu$), then you exponentiate `exp(Estimate)`, `exp(LCLMean)`, and `exp(UCLMean)` once at the very end.'
    },
    {
      title: "Standardized Mean Difference (SMD) for Continuous, Binary & Categorical Balance Audits",
      category: "Biostatistics · Missingness & Balance Audit",
      latex: String.raw`$$\text{SMD}_{\text{cont}} = \frac{|\bar{x}_1 - \bar{x}_2|}{\sqrt{\frac{s_1^2 + s_2^2}{2}}}, \qquad \text{SMD}_{\text{bin}} = \frac{|p_1 - p_2|}{\sqrt{\frac{p_1(1 - p_1) + p_2(1 - p_2)}{2}}}$$`,
      intuition:
        'Measures the standardized distance between two groups (e.g., ECOG-recorded vs. ECOG-missing) independent of sample size $N$. Rule of thumb: **SMD < 0.10** = well-balanced; **0.10–0.20** = mild imbalance; **≥ 0.20** = substantial imbalance. For categorical variables with $\\ge 3$ levels (e.g., `dbyear`, `Age group`), **Multivariate Mahalanobis SMD** (Yang & Dalton 2012) combines all level differences into one scalar.',
      symbols: [
        '$\\bar{x}_1, \\bar{x}_2$ and $s_1, s_2$: Means and standard deviations of a continuous variable in Group 1 vs. Group 2.',
        '$p_1, p_2$: Proportions ($\\in [0, 1]$) of a binary variable in Group 1 vs. Group 2; $p(1-p)$ is the Bernoulli variance.'
      ],
      workedExample: {
        title: "KALC-R Audit Exact Verification: Age (SMD = 0.096) vs. Male Sex (SMD = 0.007)",
        steps: [
          '**1) Continuous Variable — `Age`:** Group 1 (ECOG recorded, $n_1=3{,}278$): $\\bar{x}_1 = 64.2, s_1 = 9.6$; Group 2 (ECOG missing, $n_2=682$): $\\bar{x}_2 = 65.1, s_2 = 9.7$.',
          'Pooled SD $= \\sqrt{(9.6^2 + 9.7^2)/2} = \\sqrt{(92.16 + 94.09)/2} = \\sqrt{93.125} \\approx 9.65$ years. Using unrounded mean difference ($\\approx 0.93$ years): $\\text{SMD}_{\\text{Age}} = 0.93 / 9.65 \\approx \\mathbf{0.096}$ (just under the 0.10 balance threshold).',
          '**2) Binary Variable — `Male sex`:** $p_1 = 1811/3278 = 0.55247$ ($55.2\\%$), $p_2 = 379/682 = 0.55572$ ($55.6\\%$). Difference $= |0.55247 - 0.55572| = 0.00325$.',
          'Pooled binary SD $= \\sqrt{[0.55247(0.44753) + 0.55572(0.44428)]/2} = \\sqrt{0.24707} \\approx 0.49706$. Therefore $\\text{SMD}_{\\text{Sex}} = 0.00325 / 0.49706 = 0.00654 \\approx \\mathbf{0.007}$ (virtually identical across groups!).'
        ]
      }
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
    },
    {
      term: "Multiple Imputation (MI)",
      vi: "Điền khuyết bội / đa lần",
      category: "Biostatistics",
      definition: "Gold-standard statistical framework that generates m complete datasets (e.g., m=20) via stochastic draws, analyzes each separately, and pools estimates via Rubin's Rules to preserve valid 95% CIs and p-values.",
      example: "PROC MI (nimpute=20) → PROC LOGISTIC (by _Imputation_) → PROC MIANALYZE in SAS."
    },
    {
      term: "Rubin's Rules",
      vi: "Quy tắc Rubin (gộp ước lượng MI)",
      category: "Biostatistics",
      definition: "Mathematical rules combining m imputed model estimates into one pooled estimate (mean) and total variance T = W + (1 + 1/m)B capturing both sampling error and missing-data uncertainty.",
      example: "Implemented automatically by SAS PROC MIANALYZE or R mice::pool()."
    },
    {
      term: "FCS (Fully Conditional Specification)",
      vi: "Đặc tả có điều kiện đầy đủ (chuỗi phương trình)",
      category: "Biostatistics",
      definition: "Flexible iterative Multiple Imputation algorithm (also known as MICE) that specifies a separate conditional regression model for each incomplete variable (e.g., logistic for binary ECOG, PMM for continuous).",
      example: "fcs logistic(ecog_num = pn_group age_grp ... has_chemo has_rt);"
    },
    {
      term: "Auxiliary Variables (in MI)",
      vi: "Biến phụ trợ trong điền khuyết bội",
      category: "Biostatistics",
      definition: "Observed variables excluded from the primary analysis model but included in the MI imputation model because they correlate with the incomplete variable or its missingness—strengthening the MAR assumption.",
      example: "Diagnosis year (dbyear), adjuvant chemo/RT, surgical approach, and respiratory symptoms when imputing ECOG."
    },
    {
      term: "Within- & Between-Imputation Variance (W, B)",
      vi: "Phương sai nội bộ (W) & giữa các lần điền (B)",
      category: "Biostatistics",
      definition: "The two variance components in Rubin's Rules: W is the mean squared SE within each imputed dataset, while B measures how much estimates fluctuate across the m imputed datasets.",
      example: "Single imputation ignores B (treating B=0), leading to artificially narrow confidence intervals."
    },
    {
      term: "Standardized Mean Difference (SMD)",
      vi: "Chênh lệch trung bình chuẩn hóa (kiểm tra cân bằng)",
      category: "Biostatistics",
      definition: "Sample-size-independent measure of covariate balance between two groups in SD units (< 0.10 balanced; 0.10–0.20 mild imbalance; >= 0.20 substantial imbalance). Uses pooled SD for continuous/binary variables and Mahalanobis distance for >= 3-level categoricals.",
      example: "KALC-R ECOG audit: Male sex SMD = 0.007 (identical), Age SMD = 0.096 (slight shift), dbyear SMD = 0.419 (strong imbalance → rules out MCAR)."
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
    },
    {
      title: "6. SAS Multiple Imputation (PROC MI FCS + PROC LOGISTIC + PROC MIANALYZE — KALC-R)",
      lang: "sas",
      code: `/* =========================================================================
   Multiple Imputation (m=20, FCS Logistic) & Rubin's Rules Pooling in SAS
   Modeled on KALC-R Lung Cancer ECOG Sensitivity Workflow
   ========================================================================= */

/* --- PHASE 1: IMPUTE — Create m=20 stochastic datasets via FCS Logistic --- */
proc mi data=work.mi_input nimpute=20 seed=20261230 out=work.mi_out noprint; /* Generate 20 completed datasets */
  class ecog_num pn_group age_grp sex_model smoke_model reason_model
        lobe ct_grp hist_model yr_cat;                                       /* Declare categorical variables */
  fcs logistic(                                                              /* Binary logistic FCS for ECOG */
    ecog_num = pn_group age_grp sex_model smoke_model reason_model           /* MUST include outcome (pn_group) + covariates! */
               lobe ct_grp hist_model                                        /* Clinical tumor & histology predictors */
               yr_cat has_chemo has_rt open_surg                             /* Auxiliary variables strengthen MAR! */
               symp_cough symp_sputum symp_dyspnea symp_hemopt / details     /* Granular symptom auxiliaries */
  );
  var pn_group age_grp sex_model smoke_model reason_model lobe ct_grp
      hist_model yr_cat has_chemo has_rt open_surg
      symp_cough symp_sputum symp_dyspnea symp_hemopt ecog_num;              /* Order vars; target variable last */
run;

/* --- PHASE 2: ANALYZE — Fit Multinomial Logistic independently on all 20 datasets --- */
ods exclude all;                                                             /* Suppress 20 bulky individual logs */
ods output ParameterEstimates=work.mi_multi_est;                             /* Save beta & StdErr across _Imputation_=1..20 */
proc logistic data=work.mi_out;
  by _Imputation_;                                                           /* Critical: run separate model per dataset! */
  class age_grp(ref='1') sex_model(ref='2') smoke_model(ref='1')
        ecog_num(ref='0') reason_model(ref='2') lobe(ref='1')
        ct_grp(ref='1') / param=ref;                                         /* Reference cell coding (param=ref) */
  model pn_group(ref='pN0') = age_grp sex_model smoke_model ecog_num
                              reason_model lobe ct_grp / link=glogit;        /* Generalized logit (multinomial) */
run;
ods exclude none;

/* --- Prepare unique parameter ID & sort before pooling (required for multinomial!) --- */
data work.mi_pool_in;
  set work.mi_multi_est;
  length param_id $40;
  param_id = strip(Variable) || '_' || strip(ClassVal0);                     /* Unique key per predictor level */
  if strip(Variable)='Intercept' then param_id='Intercept';
run;
proc sort data=work.mi_pool_in; by Response param_id _Imputation_; run;      /* Sort by outcome level + param + imp */

/* --- PHASE 3: POOL — Combine 20 estimates using Rubin's Rules (PROC MIANALYZE) --- */
ods output ParameterEstimates=work.mi_pooled;
proc mianalyze data=work.mi_pool_in;
  by Response param_id;                                                      /* Pool separately for pN1 vs pN0 & pN2/3 vs pN0 */
  modeleffects Estimate;                                                     /* Log-odds coefficient (beta_hat) */
  stderr StdErr;                                                             /* Within-imputation standard error */
run;

/* --- Back-transform pooled log-odds to Adjusted Odds Ratios (aOR & 95% CI) --- */
data work.mi_final_aor;
  set work.mi_pooled;
  aOR = exp(Estimate);                                                       /* Exponentiate ONLY AFTER pooling! */
  LCL = exp(LCLMean);                                                        /* Lower 95% CI incorporating W + (1+1/m)B */
  UCL = exp(UCLMean);                                                        /* Upper 95% CI incorporating W + (1+1/m)B */
run;`,
      explanation:
        'Notice the 3 critical biostatistics safeguards in this SAS template: (1) **`pn_group` (outcome) + auxiliary variables** are inside `fcs logistic(...)`, (2) `by _Imputation_;` fits 20 independent models, and (3) `PROC MIANALYZE` pools **log-odds** via Rubin\'s Rules *before* computing `aOR = exp(Estimate)`!'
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
        },
        {
          question: "Why MUST we include the outcome variable (`pn_group`) in SAS `PROC MI` — doesn't that cause Data Leakage?",
          answerBlocks: [
            {
              type: "p",
              text: 'This is the single biggest conceptual bridge between **ML Prediction** and **Statistical Inference (Biostatistics)**!'
            },
            {
              type: "list",
              items: [
                '**In Statistical Inference (Epidemiology / Clinical Studies):** Your goal is to estimate unbiased population associations (aOR, HR, 95% CI) on an observed cohort where outcome $Y$ is known. If you omit $Y$ from the `PROC MI` imputation model, you implicitly force the imputed `ECOG` values to have **zero correlation with $Y$**, severely **attenuating (biasing toward 1.0)** the true Odds Ratio!',
                '**In Predictive Machine Learning:** At test/deployment time, outcome $Y_{\\text{test}}$ does **not** exist yet! Using $Y$ to impute $X$ in a predictive pipeline would be fatal target leakage. Therefore: **include $Y$ for causal/epidemiological MI inference; NEVER use $Y$ for ML test-set imputation!**'
              ]
            }
          ]
        },
        {
          question: "How is Scikit-learn's `IterativeImputer` (MICE) different from true Multiple Imputation (`PROC MI` + `PROC MIANALYZE` or R `mice`)?",
          answerBlocks: [
            {
              type: "list",
              items: [
                '**`sklearn.impute.IterativeImputer` (by default):** Runs chained equations to produce **ONE deterministic imputed dataset** (`sample_posterior=False`). It is designed for **ML prediction pipelines** and does NOT pool variance across multiple draws—so using its output for `p`-values and 95% CIs underestimates Standard Errors!',
                '**SAS `PROC MI` + `PROC MIANALYZE` (True MI):** Draws **$m$ stochastic realizations** (e.g., $m = 20$) from the posterior predictive distribution, fits the regression $m$ times, and pools via **Rubin\'s Rules** ($T = W + (1 + 1/m)B$) so 95% CIs and $p$-values remain statistically valid.'
              ]
            }
          ]
        },
        {
          question: "How many imputations ($m$) should I run in `PROC MI`, and why pair MI with a Sensitivity Analysis Suite?",
          answerBlocks: [
            {
              type: "list",
              items: [
                '**Choosing $m$:** White, Royston & Wood (2011) recommend **$m \\ge$ percentage of incomplete cases** (e.g., if 15–20% of patients are missing `ECOG`, set `nimpute=20`; for high-stakes journals or high FMI, `m = 20` to `50` stabilizes Monte Carlo error cleanly).',
                '**Why run a Sensitivity Suite (Complete-Case + Missing-Indicator + Excluding Variable + MI + SMD Audit):** No statistical test can prove MAR vs. MNAR from observed data alone. Showing that your primary clinical finding (e.g., `cT stage` or `ECOG` predicting nodal upstaging) remains consistent across **all four strategies** gives peer reviewers high confidence that results are not driven by missing-data assumptions!'
              ]
            }
          ]
        },
        {
          question: "Trong nghiên cứu ung thư phổi KALC-R, khuyết ECOG (17.2%) thuộc dạng MCAR, MAR hay MNAR — và đọc bảng SMD thế nào cho đúng?",
          answerBlocks: [
            {
              type: "p",
              text: 'Dựa trên bảng SMD so sánh nhóm Có ghi ECOG (n=3,278) vs. Khuyết ECOG (n=682), **MCAR bị bác bỏ hoàn toàn**, cơ chế chính là **MAR** nhưng **không loại trừ hoàn toàn một phần MNAR nhẹ**:'
            },
            {
              type: "list",
              items: [
                '**Bằng chứng nghiêng mạnh về MAR:** `dbyear` có **SMD = 0.419** (khuyết dồn mạnh ở năm 2020–2019 do yếu tố hành chính/biểu mẫu registry) cùng chênh lệch ở hóa/xạ trị bổ trợ (SMD 0.167 / 0.126) và mổ mở (0.116) — các biến đã quan sát được và đã đưa vào làm biến phụ trợ trong `PROC MI`.',
                '**Bằng chứng không loại trừ được MNAR nhẹ:** Nhóm khuyết ECOG có tỷ lệ `pN2–pN3` thấp hơn một nửa (3.1% vs. 6.5%, SMD = 0.159; `aOR = 0.48`, p = 0.0038 trong mô hình Missing-Indicator), gợi ý khả năng bác sĩ ít ghi ECOG hơn ở ca rất khỏe (`ECOG = 0`) hoặc do yếu tố trung tâm bệnh viện chưa đo được.',
                '**Cách đọc nhanh SMD:** `Male sex` (55.2% vs. 55.6%) có **SMD = 0.007** (gần như giống hệt nhau); `Age` (64.2 vs. 65.1) có **SMD = 0.096** (lệch ~0.9 tuổi, ngay dưới ngưỡng 0.10); `dbyear` có **SMD = 0.419** (lệch rất rõ, vượt xa ngưỡng 0.20).'
              ]
            }
          ]
        }
      ]
    }
  ],

  // ==========================================================================
  // TAB 6: INTERACTIVE QUIZ PRACTICE (16 Verified Questions)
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
    },
    {
      id: "mv-q13",
      number: 13,
      source: "extra",
      topic: "Single vs. Multiple Imputation for Clinical Inference",
      question: "Why is **Single Imputation** (filling each missing cell once) problematic when reporting 95% Confidence Intervals and $p$-values in a clinical epidemiology paper?",
      options: [
        "Single imputation cannot fill numeric variables.",
        "It treats imputed values as 100% observed facts (ignoring between-imputation variance $B$), which **artificially underestimates Standard Errors** and produces overly narrow 95% CIs & inflated false positives.",
        "It always makes 95% Confidence Intervals infinitely wide.",
        "SAS does not support logistic regression after single imputation."
      ],
      answer: 1,
      explanation: [
        'Single imputation ignores the uncertainty of guessing missing values ($B = 0$), artificially shrinking SEs and making $p$-values appear more significant than justified—**Multiple Imputation + Rubin\'s Rules** fixes this (**Option B**).'
      ]
    },
    {
      id: "mv-q14",
      number: 14,
      source: "extra",
      topic: "SAS PROC MI Imputation Model Specification (KALC-R)",
      question: "In SAS `PROC MI` (`fcs logistic`) for imputing missing `ECOG` in a lung cancer cohort, why should you include **both the outcome (`pn_group`) and auxiliary variables (`dbyear`, `has_chemo`, symptoms)**?",
      options: [
        "Because SAS throws a syntax error if fewer than 15 variables are listed.",
        "Omitting the outcome biases estimated Odds Ratios toward the null (`aOR → 1.0`), while auxiliary variables predict missingness/ECOG and strengthen the **MAR** assumption.",
        "To drop patients who received chemotherapy from the cohort.",
        "To convert multinomial regression into linear regression."
      ],
      answer: 1,
      explanation: [
        'In statistical inference MI, excluding the outcome attenuates exposure–outcome associations toward the null, whereas rich auxiliary variables make **MAR** far more plausible (**Option B**).'
      ]
    },
    {
      id: "mv-q15",
      number: 15,
      source: "extra",
      topic: "Rubin's Rules Total Variance Formula",
      question: "Across $m = 20$ imputed datasets, you obtain average within-imputation variance $W = 0.0100$ and between-imputation variance $B = 0.0040$. Using **Rubin's Rules** $T = W + (1 + \\frac{1}{m})B$, what is the total pooled variance $T$?",
      options: [
        "$0.0100$",
        "$0.0140$",
        "$0.0142$",
        "$0.0200$"
      ],
      answer: 2,
      explanation: [
        'Compute $1 + \\frac{1}{20} = 1.05$. Then $T = 0.0100 + 1.05 \\times 0.0040 = 0.0100 + 0.0042 = \\mathbf{0.0142}$ (**Option C**).'
      ]
    },
    {
      id: "mv-q16",
      number: 16,
      source: "extra",
      topic: "Pooling Odds Ratios in PROC MIANALYZE",
      question: "When combining logistic regression results across $m = 20$ imputations in `PROC MIANALYZE`, on which scale must you pool estimates before computing Adjusted Odds Ratios (aOR) and 95% CIs?",
      options: [
        "Average the raw Odds Ratios ($\\text{OR}_1, \\dots, \\text{OR}_{20}$) directly.",
        "Pool the **log-odds coefficients (`Estimate`, $\\hat{\\beta}$)** and their `StdErr` via `PROC MIANALYZE`, then exponentiate `exp(Estimate)`, `exp(LCLMean)`, and `exp(UCLMean)` once at the end.",
        "Average the 20 $p$-values and take the square root.",
        "Take the maximum aOR across the 20 imputations."
      ],
      answer: 1,
      explanation: [
        'Rubin\'s Rules assume approximate normality, which holds on the symmetric **log-odds ($\\hat{\\beta}$)** scale—not the skewed Odds Ratio scale. Always pool $\\hat{\\beta}$ first, then exponentiate (**Option B**).'
      ]
    },
    {
      id: "mv-q17",
      number: 17,
      source: "extra",
      topic: "KALC-R ECOG Missingness Mechanism & SMD Audit",
      question: "In the KALC-R lung cancer audit comparing ECOG-recorded vs. ECOG-missing patients, `Diagnosis year` has **SMD = 0.419** (concentrated in 2019–2020) and `Occult pN2–pN3` has **SMD = 0.159** (`aOR = 0.48` for missing indicator). What is the most rigorous conclusion about the missingness mechanism?",
      options: [
        "It is strictly MCAR because `Male sex` has SMD = 0.007.",
        "**MCAR is ruled out**; missingness is largely explained by observed administrative/clinical factors (**MAR**, handled via MI with auxiliary variables), though a **residual MNAR component** (e.g., healthier `ECOG=0` or unmeasured hospital effects) cannot be completely ruled out.",
        "We can mathematically prove 100% MAR using a chi-square test.",
        "Multiple Imputation cannot be used whenever `dbyear` has SMD > 0.20."
      ],
      answer: 1,
      explanation: [
        'Large SMDs on `dbyear` (0.419) and `pN2–pN3` (0.159) rule out MCAR. No statistical test can definitively distinguish MAR from MNAR from observed data alone, so the best practice is MI under MAR (with rich auxiliary variables like `dbyear`) paired with sensitivity analyses (**Option B**).'
      ]
    },
    {
      id: "mv-q18",
      number: 18,
      source: "extra",
      topic: "Computing Binary & Continuous SMD (Austin 2009)",
      question: "In the ECOG audit, `Male sex` is `55.2%` (`p1 = 0.5525`) in the recorded group vs. `55.6%` (`p2 = 0.5557`) in the missing group, while `Age` is `64.2 (SD 9.6)` vs. `65.1 (SD 9.7)`. Why is `Age` SMD (`0.096`) ~14 times larger than `Male sex` SMD (`0.007`), and what do both values indicate?",
      options: [
        "Both exceed 0.20, indicating severe imbalance on age and sex.",
        "Continuous SMD divides mean difference (~0.93 yr) by pooled SD (~9.65 yr) → `0.096`; binary SMD divides proportion difference (`0.00325`) by $\\sqrt{[p_1(1-p_1)+p_2(1-p_2)]/2} \\approx 0.497$ → `0.007`. Both are `< 0.10`, indicating good balance (sex virtually identical; missing group slightly older).",
        "SMD is simply the $p$-value of a two-sample t-test.",
        "Binary variables always have SMD = 0."
      ],
      answer: 1,
      explanation: [
        'SMD expresses group differences in pooled SD units independent of $N$: `Age` differs by ~0.096 SD (just under 0.10) whereas `Male sex` differs by only 0.007 SD (nearly identical) (**Option B**).'
      ]
    }
  ]
});
