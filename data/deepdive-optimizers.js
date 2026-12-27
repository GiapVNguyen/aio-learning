// ============================================================================
// Deep Dives · Core Lesson: Optimizers (SGD, Momentum, AdaGrad, RMSProp, Adam & AdamW)
// Standalone cross-module topic with SVG visual diagrams & 2D interactive playground
// Language: Academic English with Vietnamese technical terms in quotes ("...")
// ============================================================================

window.AIO_REGISTER_LESSON("deepdive", {
  id: "dd-optimizers",
  date: "Core",
  moduleLabel: "Deep Optimization & Visual Intuition",
  title: "Optimizers: SGD, Momentum, RMSProp, Adam & AdamW",
  subtitleVi: "Các thuật toán tối ưu mạng nơ-ron sâu kèm minh họa tương tác",
  summary:
    'A visual, mathematical, and practical deep dive into how neural networks actually update their weights—tracing the evolution from **SGD** to **Momentum ("động lượng")**, **AdaGrad**, **RMSProp**, **Adam**, and **AdamW ("suy giảm trọng số tách rời")**, complete with an interactive 2D loss-ravine simulator.',
  sources: [
    "Deep Optimization Core Theory",
    "Interactive 2D Ravine Simulator",
    "PyTorch torch.optim Reference",
    "12 Conceptual & Numerical Quizzes"
  ],

  // ==========================================================================
  // TAB 1: CORE LECTURE (With SVG Diagrams & Interactive 2D Playground!)
  // ==========================================================================
  lectureSections: [
    {
      icon: "🌳",
      title: "1. The Optimizer Family Tree: Two Ideas That Built Modern Deep Learning",
      blocks: [
        {
          type: "p",
          text: 'Every neural network optimizer answers one question at step $t$: **given the current gradient ("đạo hàm") $g_t = \\nabla_\\theta \\mathcal{L}(\\theta_{t-1})$, how should we move the weights $\\theta$ to reach a low, generalizable loss valley?**'
        },
        {
          type: "p",
          text: 'Almost all modern optimizers combine just **two core engineering ideas**: (1) **Velocity / Momentum ("vận tốc / quán tính")** to smooth noisy directions and accelerate along consistent slopes, and (2) **Per-Parameter Adaptive Scaling ("điều chỉnh bước nhảy thích nghi theo từng tham số")** so steep and flat coordinates take balanced steps.'
        },
        {
          type: "svg",
          caption: 'Evolution of Deep Learning Optimizers: Combining Momentum (1st Moment) + Adaptive Scaling (2nd Moment) → Adam → AdamW',
          svg: `<svg viewBox="0 0 780 310" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Optimizer evolution tree from SGD to Momentum, RMSProp, Adam, and AdamW">
            <defs>
              <marker id="optArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b"/>
              </marker>
            </defs>
            <!-- Background soft lanes -->
            <rect x="12" y="14" width="756" height="282" rx="14" fill="#0f172a"/>
            <!-- SGD Root -->
            <rect x="28" y="118" width="132" height="68" rx="12" fill="#7f1d1d" stroke="#f87171" stroke-width="2"/>
            <text x="94" y="147" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="14">SGD</text>
            <text x="94" y="168" text-anchor="middle" fill="#fecaca" font-family="system-ui,sans-serif" font-size="11">Raw gradient step</text>

            <!-- Upper branch: Momentum -->
            <path d="M 160 138 C 200 138, 200 72, 236 72" fill="none" stroke="#fbbf24" stroke-width="2.2" marker-end="url(#optArr)"/>
            <rect x="240" y="34" width="190" height="74" rx="12" fill="#78350f" stroke="#fbbf24" stroke-width="2"/>
            <text x="335" y="61" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="13">SGD + Momentum</text>
            <text x="335" y="80" text-anchor="middle" fill="#fde68a" font-family="system-ui,sans-serif" font-size="11">1st Moment mₜ (Velocity)</text>
            <text x="335" y="96" text-anchor="middle" fill="#fef3c7" font-family="system-ui,sans-serif" font-size="10">Smooths zig-zag ravines</text>

            <!-- Lower branch: AdaGrad -> RMSProp -->
            <path d="M 160 166 C 195 166, 195 224, 220 224" fill="none" stroke="#c084fc" stroke-width="2.2" marker-end="url(#optArr)"/>
            <rect x="224" y="188" width="112" height="72" rx="12" fill="#4c1d95" stroke="#c084fc" stroke-width="2"/>
            <text x="280" y="216" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="13">AdaGrad</text>
            <text x="280" y="234" text-anchor="middle" fill="#e9d5ff" font-family="system-ui,sans-serif" font-size="10.5">Cumulative Σg²</text>
            <text x="280" y="249" text-anchor="middle" fill="#fca5a5" font-family="system-ui,sans-serif" font-size="9.5">LR decays to 0</text>

            <path d="M 336 224 L 368 224" fill="none" stroke="#38bdf8" stroke-width="2.2" marker-end="url(#optArr)"/>
            <rect x="372" y="188" width="128" height="72" rx="12" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2"/>
            <text x="436" y="216" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="13">RMSProp</text>
            <text x="436" y="234" text-anchor="middle" fill="#bae6fd" font-family="system-ui,sans-serif" font-size="10.5">2nd Moment vₜ (EMA)</text>
            <text x="436" y="249" text-anchor="middle" fill="#e0f2fe" font-family="system-ui,sans-serif" font-size="9.5">Adaptive step per param</text>

            <!-- Merge into Adam -->
            <path d="M 430 72 C 495 72, 495 136, 526 136" fill="none" stroke="#34d399" stroke-width="2.2" marker-end="url(#optArr)"/>
            <path d="M 500 224 C 516 224, 514 166, 526 166" fill="none" stroke="#34d399" stroke-width="2.2" marker-end="url(#optArr)"/>
            <rect x="530" y="110" width="104" height="84" rx="12" fill="#064e3b" stroke="#34d399" stroke-width="2.4"/>
            <text x="582" y="139" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="15">Adam</text>
            <text x="582" y="158" text-anchor="middle" fill="#a7f3d0" font-family="system-ui,sans-serif" font-size="10.5">mₜ + vₜ</text>
            <text x="582" y="175" text-anchor="middle" fill="#6ee7b7" font-family="system-ui,sans-serif" font-size="10">+ Bias Corr.</text>

            <!-- Adam -> AdamW -->
            <path d="M 634 152 L 660 152" fill="none" stroke="#818cf8" stroke-width="2.4" marker-end="url(#optArr)"/>
            <rect x="664" y="110" width="90" height="84" rx="12" fill="#312e81" stroke="#818cf8" stroke-width="2.4"/>
            <text x="709" y="139" text-anchor="middle" fill="#ffffff" font-family="system-ui,sans-serif" font-weight="800" font-size="15">AdamW</text>
            <text x="709" y="158" text-anchor="middle" fill="#c7d2fe" font-family="system-ui,sans-serif" font-size="10">Decoupled</text>
            <text x="709" y="175" text-anchor="middle" fill="#e0e7ff" font-family="system-ui,sans-serif" font-size="10">Weight Decay</text>
          </svg>`
        }
      ]
    },
    {
      icon: "🎮",
      title: "2. Interactive Simulation: Watching Optimizers Race Through a Narrow Ravine",
      blocks: [
        {
          type: "p",
          text: 'Real neural network loss landscapes are **ill-conditioned ravines ("thung lũng điều kiện xấu")**: very steep along some weight directions ($y$) and very flat along others ($x$). Press **▶ Animate** or drag the **Learning Rate $\\eta$** slider below to see how each optimizer behaves on $L(x, y) = 0.06x^2 + 1.2y^2$:'
        },
        {
          type: "optimizer-playground"
        },
        {
          type: "list",
          items: [
            '**SGD (Red):** Bounces back and forth across the steep vertical walls ($y$) while crawling painfully slowly along the flat valley floor ($x$). Try raising $\\eta \\ge 0.55$ to watch SGD bounce even harder!',
            '**SGD + Momentum (Amber):** Vertical oscillations cancel out (`+y` and `-y` average toward 0) while consistent horizontal gradients build velocity ("tích lũy quán tính") and rush toward `(0, 0)`.',
            '**AdaGrad (Purple):** Takes smart early steps by normalizing steep vs. flat axes, but stalls before reaching `(0, 0)` because its cumulative sum of squared gradients grows forever.',
            '**RMSProp (Cyan) & Adam (Emerald):** Adapt per-axis step sizes without ever freezing, gliding smoothly straight to the minimum with near-zero loss!'
          ]
        }
      ]
    },
    {
      icon: "🎳",
      title: "3. Vanilla SGD vs. SGD + Momentum (Heavy Ball Intuition)",
      blocks: [
        {
          type: "p",
          text: '**Stochastic Gradient Descent (SGD)** estimates the gradient from a mini-batch and steps strictly opposite to the instantaneous slope: $\\theta_t = \\theta_{t-1} - \\eta g_t$. Because it has zero memory of previous steps, it suffers from three classic bottlenecks: (1) zig-zagging in narrow valleys, (2) noisy mini-batch jitter, and (3) slowing down near flat **saddle points ("điểm yên ngựa")**.'
        },
        {
          type: "p",
          text: '**Momentum ("động lượng")** adds a velocity vector $v_t = \\beta v_{t-1} + g_t$ (typically $\\beta = 0.9$). Think of a **heavy bowling ball rolling down a hill**: small opposing bumps cancel out, while persistent downward slopes accelerate the ball right across flat plateaus and saddle points!'
        },
        {
          type: "callout",
          title: "Nesterov Accelerated Gradient (NAG)",
          text: 'Standard Momentum computes the gradient at the current position, then jumps. **Nesterov Momentum (`nesterov=True` in PyTorch)** looks ahead to the approximate next position first, evaluates the gradient there, and brakes earlier if the valley wall curves upward—reducing overshoot.'
        }
      ]
    },
    {
      icon: "⚖️",
      title: "4. Adaptive Learning Rates: AdaGrad → RMSProp",
      blocks: [
        {
          type: "p",
          text: 'Different weights in a deep network experience vastly different gradient scales (e.g., rare features vs. frequent edges, or deep vs. shallow layers). A single global learning rate $\\eta$ is simultaneously **too large** for steep directions and **too small** for flat directions.'
        },
        {
          type: "list",
          items: [
            '**AdaGrad (2011):** Accumulates the sum of all past squared gradients $G_t = G_{t-1} + g_t^2$ and divides the step by $\\sqrt{G_t + \\epsilon}$. Great for sparse tabular/NLP features, but in deep learning $G_t$ grows monotonically until the effective learning rate shrinks to $0$ and training dies prematurely.',
            '**RMSProp (2012, Hinton):** Fixes AdaGrad by replacing the infinite sum with an **Exponential Moving Average ("trung bình trượt hàm mũ")** of squared gradients: $v_t = \\beta v_{t-1} + (1 - \\beta) g_t^2$ (usually $\\beta = 0.9$). Old gradients fade away smoothly so learning never freezes!'
          ]
        }
      ]
    },
    {
      icon: "🚀",
      title: "5. Adam (Adaptive Moment Estimation) & Why Bias Correction Matters",
      blocks: [
        {
          type: "p",
          text: '**Adam (Kingma & Ba, 2015)** unites the best of both worlds by tracking **two exponential moving averages** for every single parameter:'
        },
        {
          type: "list",
          items: [
            '**1st Moment $m_t$ (Mean / Momentum, $\\beta_1 = 0.9$):** Tracks the smoothed **direction** of recent gradients.',
            '**2nd Moment $v_t$ (Uncentered Variance / RMSProp, $\\beta_2 = 0.999$):** Tracks the smoothed **squared magnitude** of recent gradients so steep coordinates get scaled down and flat coordinates get boosted.',
            '**Bias Correction ("hiệu chỉnh độ lệch"):** Because $m_0 = 0$ and $v_0 = 0$ start at zero—and $\\beta_2 = 0.999$ is very close to $1$—the raw estimates $m_t, v_t$ are heavily biased toward $0$ during early iterations! Dividing by $(1 - \\beta_1^t)$ and $(1 - \\beta_2^t)$ removes this cold-start distortion completely.'
          ]
        },
        {
          type: "callout",
          variant: "success",
          title: "Why Adam Is the Default First Choice",
          text: 'Because $\\hat{m}_t / \\sqrt{\\hat{v}_t}$ is approximately **scale-invariant** (magnitude $\\approx 1$ when gradients are steady), Adam works reliably out-of-the-box with `lr = 1e-3` or `3e-4` across MLPs, CNNs, RNNs, and Transformers with minimal tuning.'
        }
      ]
    },
    {
      icon: "🛡️",
      title: "6. AdamW vs. Adam + L2 Regularization (Why ViT & LLMs Use AdamW)",
      blocks: [
        {
          type: "p",
          text: 'For vanilla SGD, adding **L2 Regularization ("chính quy hóa L2")** to the loss ($\\mathcal{L}_{\\text{reg}} = \\mathcal{L} + \\frac{\\lambda}{2}\\|\\theta\\|^2$) is mathematically identical to **Weight Decay ("suy giảm trọng số")**. However, **Loshchilov & Hutter (2019)** proved they are **NOT equivalent in Adam**!'
        },
        {
          type: "svg",
          caption: 'Adam + L2 couples the weight penalty inside the adaptive denominator √v̂ₜ, whereas AdamW decouples pure weight decay cleanly outside it.',
          svg: `<svg viewBox="0 0 760 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Comparison of Adam with L2 regularization versus AdamW decoupled weight decay">
            <rect x="8" y="8" width="744" height="204" rx="14" fill="#0f172a"/>
            <!-- Left box: Adam + L2 -->
            <rect x="24" y="24" width="346" height="172" rx="12" fill="#1e293b" stroke="#f87171" stroke-width="2"/>
            <text x="197" y="50" text-anchor="middle" fill="#fca5a5" font-family="system-ui,sans-serif" font-weight="800" font-size="14">❌ Adam + L2 (Coupled)</text>
            <text x="197" y="78" text-anchor="middle" fill="#e2e8f0" font-family="ui-monospace,monospace" font-size="12">gₜ ← ∇L(θ) + λ·θ</text>
            <text x="197" y="106" text-anchor="middle" fill="#cbd5e1" font-family="ui-monospace,monospace" font-size="12">θ ← θ − η · (m̂ₜ / (√v̂ₜ + ε))</text>
            <rect x="40" y="124" width="314" height="56" rx="8" fill="#450a0a"/>
            <text x="197" y="146" text-anchor="middle" fill="#fecaca" font-family="system-ui,sans-serif" font-size="11.5">Penalty λ·θ gets divided by √v̂ₜ!</text>
            <text x="197" y="166" text-anchor="middle" fill="#fca5a5" font-family="system-ui,sans-serif" font-size="11">Weights with large gradients get LESS decay.</text>

            <!-- Right box: AdamW -->
            <rect x="390" y="24" width="346" height="172" rx="12" fill="#1e293b" stroke="#34d399" stroke-width="2"/>
            <text x="563" y="50" text-anchor="middle" fill="#6ee7b7" font-family="system-ui,sans-serif" font-weight="800" font-size="14">✅ AdamW (Decoupled Weight Decay)</text>
            <text x="563" y="78" text-anchor="middle" fill="#e2e8f0" font-family="ui-monospace,monospace" font-size="12">gₜ ← ∇L(θ)   (pure data gradient)</text>
            <text x="563" y="106" text-anchor="middle" fill="#a7f3d0" font-family="ui-monospace,monospace" font-size="12">θ ← θ − η·λ·θ − η·(m̂ₜ / (√v̂ₜ + ε))</text>
            <rect x="406" y="124" width="314" height="56" rx="8" fill="#064e3b"/>
            <text x="563" y="146" text-anchor="middle" fill="#a7f3d0" font-family="system-ui,sans-serif" font-size="11.5">Uniform decay −η·λ·θ for ALL weights!</text>
            <text x="563" y="166" text-anchor="middle" fill="#6ee7b7" font-family="system-ui,sans-serif" font-size="11">Standard for ViT, ConvNeXt &amp; modern LLMs.</text>
          </svg>`
        }
      ]
    },
    {
      icon: "🧭",
      title: "7. Practical Decision Table: Which Optimizer Should You Pick?",
      blocks: [
        {
          type: "table",
          caption: "Side-by-Side Comparison of Modern Deep Learning Optimizers",
          headers: ["Optimizer", "Extra State / Param", "Typical Default LR", "Best Use Cases & Trade-offs"],
          rows: [
            ["`SGD` (vanilla)", "0", "`1e-2` – `1e-1`", "Simple linear/convex models; too slow & zig-zaggy for deep nets."],
            ["`SGD + Momentum`", "1 (`v`)", "`1e-2` – `1e-1` (+ schedule)", 'Classic CNNs (ResNet/VGG on ImageNet/CIFAR): often achieves **top generalization ("tổng quát hóa tốt nhất")** with good LR decay.'],
            ["`AdaGrad`", "1 (`G`)", "`1e-2`", "Sparse tabular/embedding features; avoid for deep vision networks (LR dies)."],
            ["`RMSProp`", "1 (`v`)", "`1e-3`", "RNNs / Reinforcement Learning / non-stationary targets."],
            ["`Adam`", "2 (`m`, `v`)", "`1e-3` or `3e-4`", "Fast prototyping, MLPs, CNN baselines (like AIO Module 4 & 5 experiments)."],
            ["`AdamW`", "2 (`m`, `v`)", "`3e-4` – `1e-3` (`wd=1e-2`)", "**Modern default** for Vision Transformers (ViT), ConvNeXt, fine-tuning, and LLMs."]
          ]
        }
      ]
    }
  ],

  // ==========================================================================
  // TAB 2: MATH & FORMULAS (All Worked Numbers Verified in Python!)
  // ==========================================================================
  formulas: [
    {
      title: "SGD & SGD with Momentum (PyTorch Convention)",
      category: "1st-Order Velocity",
      latex: String.raw`$$\text{SGD: } \theta_t = \theta_{t-1} - \eta g_t \qquad\Big|\qquad \text{Momentum: } v_t = \beta v_{t-1} + g_t,\quad \theta_t = \theta_{t-1} - \eta v_t$$`,
      intuition:
        'Unrolling $v_t = g_t + \\beta g_{t-1} + \\beta^2 g_{t-2} + \\dots$ shows that momentum is a geometrically weighted memory of past gradients (at $\\beta = 0.9$, effectively averaging roughly the last $\\frac{1}{1-\\beta} = 10$ steps).',
      symbols: [
        '$g_t = \\nabla_\\theta \\mathcal{L}(\\theta_{t-1})$: Mini-batch gradient at step $t$.',
        '$v_t$: Velocity ("vận tốc") initialized at $v_0 = 0$.',
        '$\\beta \\in [0, 1)$: Momentum decay coefficient (commonly $0.9$).'
      ],
      workedExample: {
        title: "2-Step Momentum Calculation (θ₀ = 5.0, β = 0.9, η = 0.1, g₁ = g₂ = 2.0)",
        steps: [
          'Step $t = 1$: $v_1 = 0.9(0) + 2.0 = 2.0 \\implies \\theta_1 = 5.0 - 0.1(2.0) = \\mathbf{4.800}$.',
          'Step $t = 2$: $v_2 = 0.9(2.0) + 2.0 = 3.8 \\implies \\theta_2 = 4.800 - 0.1(3.8) = \\mathbf{4.420}$.',
          'Notice how the step size nearly doubled from $-0.20$ to $-0.38$ along a consistent gradient direction!'
        ]
      }
    },
    {
      title: "AdaGrad vs. RMSProp (Adaptive Per-Parameter Scaling)",
      category: "2nd-Moment Adaptive LR",
      latex: String.raw`$$\text{AdaGrad: } G_t = G_{t-1} + g_t^2 \quad\Big|\quad \text{RMSProp: } v_t = \beta v_{t-1} + (1 - \beta) g_t^2, \quad \theta_t = \theta_{t-1} - \frac{\eta}{\sqrt{v_t} + \epsilon}\, g_t$$`,
      intuition:
        'Dividing $g_t$ by the root-mean-square $\\sqrt{v_t}$ normalizes each parameter\'s step size independently: huge gradients get damped, tiny gradients get amplified.',
      workedExample: {
        title: "RMSProp 1-Step Calculation (v₀ = 0, β = 0.9, η = 0.1, g₁ = 4.0)",
        steps: [
          '$v_1 = 0.9(0) + 0.1(4.0^2) = 1.600 \\implies \\sqrt{v_1} = \\sqrt{1.6} \\approx 1.2649$.',
          'Step magnitude: $\\Delta\\theta = \\frac{0.1 \\times 4.0}{1.2649} \\approx \\mathbf{0.3162}$ (notice it is smaller than vanilla SGD\'s $0.1 \\times 4.0 = 0.40$ on a steep slope!).'
        ]
      }
    },
    {
      title: "Adam: Complete 5-Line Update Rule",
      category: "Adaptive Moment Estimation",
      latex: String.raw`$$m_t = \beta_1 m_{t-1} + (1 - \beta_1) g_t, \qquad v_t = \beta_2 v_{t-1} + (1 - \beta_2) g_t^2$$
$$\hat{m}_t = \frac{m_t}{1 - \beta_1^t}, \qquad \hat{v}_t = \frac{v_t}{1 - \beta_2^t}, \qquad \theta_t = \theta_{t-1} - \eta \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}$$`,
      intuition:
        'Default hyperparameters are $\\beta_1 = 0.9, \\; \\beta_2 = 0.999, \\; \\epsilon = 10^{-8}$. As $t \\to \\infty$, both $\\beta_1^t \\to 0$ and $\\beta_2^t \\to 0$, so bias correction fades away automatically once $m_t, v_t$ warm up.',
      workedExample: {
        title: "Exact 2-Step Adam Hand Calculation (θ₀ = 1.0, η = 0.1, β₁ = 0.9, β₂ = 0.999)",
        steps: [
          '**Step $t = 1$ with $g_1 = 2.0$:** $m_1 = 0.1(2) = 0.2$, $v_1 = 0.001(4) = 0.004$.',
          'Bias-corrected: $\\hat{m}_1 = 0.2 / 0.1 = 2.0$, $\\hat{v}_1 = 0.004 / 0.001 = 4.0 \\implies \\theta_1 = 1.0 - 0.1 \\cdot \\frac{2.0}{\\sqrt{4.0}} = \\mathbf{0.9000}$.',
          '**Step $t = 2$ with $g_2 = 1.0$:** $m_2 = 0.9(0.2) + 0.1(1) = 0.28$, $v_2 = 0.999(0.004) + 0.001(1) = 0.004996$.',
          'Bias-corrected: $\\hat{m}_2 = 0.28 / (1 - 0.81) = 1.4737$, $\\hat{v}_2 = 0.004996 / (1 - 0.998001) = 2.4992$.',
          'Update: $\\theta_2 = 0.9000 - 0.1 \\cdot \\frac{1.4737}{\\sqrt{2.4992}} = 0.9000 - 0.0932 = \\mathbf{0.8068}$.'
        ]
      }
    },
    {
      title: "Why Adam's Bias Correction Prevents Cold-Start Overshoot",
      category: "Mathematical Proof",
      latex: String.raw`$$\text{At } t=1 \text{ (uncorrected): } \frac{m_1}{\sqrt{v_1}} = \frac{(1-\beta_1)g_1}{\sqrt{(1-\beta_2)g_1^2}} = \frac{0.1}{\sqrt{0.001}} \cdot \text{sign}(g_1) \approx \mathbf{3.162} \cdot \text{sign}(g_1)$$`,
      intuition:
        'Without dividing by $(1-\\beta_1^t)$ and $(1-\\beta_2^t)$, Adam\'s very first step would overshoot by **$3.16\\times$** the intended learning rate $\\eta$! With bias correction, $\\hat{m}_1 / \\sqrt{\\hat{v}_1} = \\mathbf{1.000} \\cdot \\text{sign}(g_1)$.'
    },
    {
      title: "AdamW: Decoupled Weight Decay Update",
      category: "Modern Regularization",
      latex: String.raw`$$\theta_t = (1 - \eta \lambda)\,\theta_{t-1} - \eta \frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \epsilon}$$`,
      intuition:
        'Weight decay $\\lambda$ shrinks $\\theta$ directly by factor $(1 - \\eta\\lambda)$ **independent of gradient scale** $\\sqrt{\\hat{v}_t}$, ensuring uniform regularization across every layer.'
    },
    {
      title: "Cosine Annealing Learning Rate Schedule",
      category: "LR Scheduling",
      latex: String.raw`$$\eta_t = \eta_{\min} + \frac{1}{2}(\eta_{\max} - \eta_{\min})\left(1 + \cos\!\left(\frac{t}{T_{\max}}\pi\right)\right)$$`,
      intuition:
        'Smoothly decays the learning rate from $\\eta_{\\max}$ down to $\\eta_{\\min}$ along a half-cosine curve—widely paired with `AdamW` + linear warmup in modern CNNs and Vision Transformers.'
    }
  ],

  // ==========================================================================
  // TAB 3: BILINGUAL GLOSSARY & 3D FLASHCARDS
  // ==========================================================================
  glossary: [
    {
      term: "Stochastic Gradient Descent (SGD)",
      vi: "Hạ gradient ngẫu nhiên",
      category: "Foundation",
      definition: "Updating weights in the negative direction of the gradient estimated from a random mini-batch rather than the entire dataset.",
      example: "torch.optim.SGD(model.parameters(), lr=0.01)"
    },
    {
      term: "Momentum",
      vi: "Động lượng / Quán tính",
      category: "Velocity",
      definition: "Accumulating an exponential moving average of past gradients to damp vertical zig-zag oscillations and speed up travel along consistent valley directions.",
      example: "torch.optim.SGD(model.parameters(), lr=0.05, momentum=0.9)"
    },
    {
      term: "Nesterov Accelerated Gradient",
      vi: "Động lượng nhìn trước Nesterov",
      category: "Velocity",
      definition: "A look-ahead refinement of Momentum that evaluates the gradient at the anticipated next position so the optimizer brakes earlier before overshooting.",
      example: "torch.optim.SGD(model.parameters(), lr=0.05, momentum=0.9, nesterov=True)"
    },
    {
      term: "Ill-Conditioned Ravine",
      vi: "Thung lũng điều kiện xấu",
      category: "Geometry",
      definition: "A loss landscape that curves steeply along one axis and gently along another, causing vanilla SGD to zig-zag wildly.",
      example: "L(x, y) = 0.06x² + 1.2y² has a 20:1 curvature ratio between y and x."
    },
    {
      term: "Saddle Point",
      vi: "Điểm yên ngựa",
      category: "Geometry",
      definition: "A flat point where the gradient is near zero, curving upward in some directions and downward in others—common in high-dimensional deep nets.",
      example: "Momentum carries weights straight past saddle points instead of stalling."
    },
    {
      term: "AdaGrad",
      vi: "Gradient thích nghi tích lũy",
      category: "Adaptive",
      definition: "Scales each parameter's learning rate inversely by the square root of the cumulative sum of all past squared gradients.",
      example: "Effective for sparse NLP embeddings, but its learning rate eventually shrinks toward 0."
    },
    {
      term: "RMSProp",
      vi: "Trung bình bình phương gốc trượt",
      category: "Adaptive",
      definition: "Replaces AdaGrad's unbounded sum with an exponential moving average of squared gradients so adaptive step sizes never decay permanently to zero.",
      example: "torch.optim.RMSprop(model.parameters(), lr=1e-3, alpha=0.99)"
    },
    {
      term: "Exponential Moving Average (EMA)",
      vi: "Trung bình trượt hàm mũ",
      category: "Math",
      definition: "A recursive weighted average s_t = β·s_{t-1} + (1-β)·x_t that gives exponentially higher weight to recent observations.",
      example: "Adam uses EMA for both first moment m_t (β₁=0.9) and second moment v_t (β₂=0.999)."
    },
    {
      term: "First & Second Moment",
      vi: "Mô-men bậc 1 (trung bình) & bậc 2 (phương sai chưa tâm)",
      category: "Adam",
      definition: "In Adam, m_t tracks the moving mean of gradients (direction/velocity) while v_t tracks the moving mean of squared gradients (scale).",
      example: "Dividing m̂_t by √v̂_t normalizes direction by its recent typical magnitude."
    },
    {
      term: "Bias Correction",
      vi: "Hiệu chỉnh độ lệch khởi tạo",
      category: "Adam",
      definition: "Dividing m_t by (1 - β₁^t) and v_t by (1 - β₂^t) to remove zero-initialization bias during the first steps of Adam.",
      example: "Without bias correction, Adam's step 1 overshoots by 3.16×!"
    },
    {
      term: "Adam",
      vi: "Ước lượng mô-men thích nghi",
      category: "Optimizer",
      definition: "Combines Momentum (m_t), RMSProp (v_t), and Bias Correction into an adaptive, scale-invariant optimizer.",
      example: "torch.optim.Adam(model.parameters(), lr=1e-3, betas=(0.9, 0.999))"
    },
    {
      term: "Decoupled Weight Decay (AdamW)",
      vi: "Suy giảm trọng số tách rời (AdamW)",
      category: "Optimizer",
      definition: "Applies weight decay −η·λ·θ directly to weights outside Adam's adaptive √v̂_t denominator for proper regularization.",
      example: "torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=1e-2)"
    },
    {
      term: "Learning Rate Warmup",
      vi: "Khởi động tăng dần tốc độ học",
      category: "Schedule",
      definition: "Gradually ramping learning rate from near 0 up to target lr during the first few epochs so Adam's variance estimates v_t stabilize before taking big steps.",
      example: "Essential for training Vision Transformers (ViT) and large batch CNNs."
    },
    {
      term: "Cosine Annealing",
      vi: "Giảm tốc độ học theo đường cong Cosine",
      category: "Schedule",
      definition: "Smoothly lowering learning rate along a half-cosine curve from lr_max to lr_min without abrupt step jumps.",
      example: "torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=50)"
    }
  ],

  // ==========================================================================
  // TAB 4: CODE & PYTORCH (Line-by-Line # Comments!)
  // ==========================================================================
  codeExamples: [
    {
      title: "1. Instantiating All 5 Classic Optimizers in PyTorch (`torch.optim`)",
      lang: "python",
      code: `import torch.nn as nn                                           # Neural network layers
import torch.optim as optim                                     # PyTorch optimizer suite ("bộ tối ưu hóa")

model = nn.Sequential(nn.Linear(32, 64), nn.ReLU(), nn.Linear(64, 10)) # Sample MLP model

# 1) Vanilla SGD ("hạ gradient ngẫu nhiên cơ bản")
opt_sgd = optim.SGD(model.parameters(), lr=1e-2)                # Simple step: theta = theta - lr * g

# 2) SGD + Momentum + Nesterov + Weight Decay (classic ResNet/VGG CNN recipe!)
opt_mom = optim.SGD(                                            # Strong generalization on image benchmarks
    model.parameters(),                                         # All trainable tensors of model
    lr=0.05,                                                    # Higher LR than Adam is typical for SGD
    momentum=0.9,                                               # Velocity decay beta = 0.9 ("động lượng")
    nesterov=True,                                              # Look-ahead Nesterov acceleration
    weight_decay=5e-4                                           # L2 weight decay regularization
)

# 3) RMSProp ("trung bình bình phương gốc trượt")
opt_rms = optim.RMSprop(model.parameters(), lr=1e-3, alpha=0.99, eps=1e-8) # alpha is EMA decay beta

# 4) Adam (fast default baseline across MLPs & CNNs)
opt_adam = optim.Adam(model.parameters(), lr=1e-3, betas=(0.9, 0.999), eps=1e-8) # m_t (0.9) + v_t (0.999)

# 5) AdamW (decoupled weight decay — gold standard for ViT, ConvNeXt & LLMs!)
opt_adamw = optim.AdamW(model.parameters(), lr=3e-4, betas=(0.9, 0.999), weight_decay=1e-2) # Pure decay`,
      explanation:
        'Notice that `SGD` typically uses a **10×–100× larger learning rate** (`0.01–0.1`) than `Adam`/`AdamW` (`3e-4–1e-3`) because Adam normalizes gradients by $\\sqrt{\\hat{v}_t}$.'
    },
    {
      title: "2. Implementing Adam From Scratch in Pure Python / PyTorch (Understanding Under the Hood)",
      lang: "python",
      code: `import torch                                                    # Core tensor library

def adam_step_demo():                                           # Exact match to our Math Tab worked example!
    theta = torch.tensor(1.0)                                   # Initial weight theta_0 = 1.0
    m, v = torch.tensor(0.0), torch.tensor(0.0)                 # Initialize 1st & 2nd moments to 0
    lr, beta1, beta2, eps = 0.1, 0.9, 0.999, 1e-8               # Standard Adam hyperparameters

    for t, g in enumerate([2.0, 1.0], start=1):                 # Two steps with gradients g_1=2.0, g_2=1.0
        g_t = torch.tensor(g)                                   # Wrap gradient as tensor
        m = beta1 * m + (1.0 - beta1) * g_t                     # 1st moment EMA (Momentum direction)
        v = beta2 * v + (1.0 - beta2) * (g_t ** 2)              # 2nd moment EMA (Squared gradient scale)
        m_hat = m / (1.0 - beta1 ** t)                          # Bias-corrected 1st moment ("hiệu chỉnh độ lệch")
        v_hat = v / (1.0 - beta2 ** t)                          # Bias-corrected 2nd moment
        theta = theta - lr * m_hat / (torch.sqrt(v_hat) + eps)  # Parameter update
        print(f"t={t} | m_hat={m_hat:.4f} | v_hat={v_hat:.4f} | theta={theta:.4f}") # 0.9000 -> 0.8068

adam_step_demo()                                                # Run 2-step verification`,
      explanation:
        'Writing Adam in 8 lines of PyTorch demystifies everything: `m` is Momentum, `v` is RMSProp, and `1 - beta**t` removes the cold-start bias toward zero.'
    },
    {
      title: "3. Best Practice: Excluding Biases & Norm Layers from AdamW Weight Decay",
      lang: "python",
      code: `import torch.nn as nn                                           # Layer classes
import torch.optim as optim                                     # AdamW optimizer

def build_adamw_with_param_groups(model, lr=3e-4, wd=1e-2):     # Production recipe for ViT / ResNet / LLMs
    decay_params, no_decay_params = [], []                      # Separate weights into two parameter groups
    for name, param in model.named_parameters():                # Inspect every named trainable tensor
        if not param.requires_grad:                             # Skip frozen parameters
            continue
        # Never decay 1D tensors (biases, BatchNorm/LayerNorm gamma & beta)!
        if param.ndim < 2 or name.endswith(".bias"):            # 1D params have ndim == 1
            no_decay_params.append(param)                       # Put into 0 weight-decay group
        else:                                                   # 2D Linear weights & 4D Conv kernels
            decay_params.append(param)                          # Put into weight-decay group

    return optim.AdamW([                                        # Pass explicit parameter groups to AdamW
        {"params": decay_params,    "weight_decay": wd},        # Apply decoupled weight decay to weight matrices
        {"params": no_decay_params, "weight_decay": 0.0}        # Keep biases & norm scales untouched
    ], lr=lr)                                                   # Shared learning rate across both groups`,
      explanation:
        'Applying weight decay to **BatchNorm/LayerNorm scales ($\\gamma$)** or **biases** shrinks normalization gains unnecessarily and hurts accuracy. Splitting parameter groups is standard in PyTorch Vision & Transformer training.'
    },
    {
      title: "4. Modern Training Schedule: Linear Warmup + CosineAnnealingLR with AdamW",
      lang: "python",
      code: `import torch.nn as nn                                           # Dummy model
import torch.optim as optim                                     # AdamW & LR schedulers

model = nn.Linear(128, 10)                                      # Example model
optimizer = optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2) # Base optimizer

warmup_epochs = 5                                               # Ramp LR linearly over first 5 epochs
total_epochs  = 50                                              # Full training horizon

warmup = optim.lr_scheduler.LinearLR(                           # Linear warmup from 10% -> 100% of base LR
    optimizer, start_factor=0.1, end_factor=1.0, total_iters=warmup_epochs
)
cosine = optim.lr_scheduler.CosineAnnealingLR(                  # Smooth cosine decay down to eta_min = 1e-6
    optimizer, T_max=total_epochs - warmup_epochs, eta_min=1e-6
)
scheduler = optim.lr_scheduler.SequentialLR(                    # Chain warmup -> cosine seamlessly
    optimizer, schedulers=[warmup, cosine], milestones=[warmup_epochs]
)

for epoch in range(total_epochs):                               # Training loop skeleton
    # train_one_epoch(...)                                      # Run forward/backward/optimizer.step()
    scheduler.step()                                            # Advance LR schedule once per epoch`,
      explanation:
        '`SequentialLR([LinearLR, CosineAnnealingLR])` is PyTorch\'s built-in way to implement **Warmup + Cosine Decay**—the exact schedule used to train Vision Transformers (ViT) and modern ConvNets.'
    }
  ],

  // ==========================================================================
  // TAB 5: STUDY WITH AI & DEEP Q&A
  // ==========================================================================
  qaGroups: [
    {
      icon: "🧠",
      title: "Deep Conceptual Q&A — Mastering Optimizer Intuition",
      description: "Answers to the most important interview & research questions about SGD, Adam, and AdamW.",
      items: [
        {
          defaultOpen: true,
          question: "Why does `SGD + Momentum` sometimes achieve slightly higher test accuracy on classic CNNs (ResNet/CIFAR) than `Adam`, even though `Adam` converges much faster?",
          answerBlocks: [
            {
              type: "p",
              text: '**Adam** converges rapidly to low training loss because per-parameter adaptive scaling aggressively moves along every direction—sometimes settling into **sharper minima ("cực tiểu nhọn")** that memorize training quirks.'
            },
            {
              type: "p",
              text: '**SGD + Momentum** (paired with a tuned learning-rate decay schedule) has higher gradient noise early on, which implicitly pushes parameters out of sharp valleys into **flatter minima ("cực tiểu phẳng")** that generalize better on test images. Using **AdamW** (decoupled weight decay) closes much of this generalization gap!'
            }
          ]
        },
        {
          question: "Why is `AdamW` strictly preferred over `Adam(weight_decay=...)` for Vision Transformers (ViT) and LLMs?",
          answerBlocks: [
            {
              type: "p",
              text: 'In standard `optim.Adam(..., weight_decay=λ)`, PyTorch adds $\\lambda \\theta$ directly to the gradient **before** dividing by $\\sqrt{\\hat{v}_t}$. Consequently, weights with large historical gradients get **weak regularization**, while weights with small gradients get **heavy regularization**—breaking the intended meaning of weight decay.'
            },
            {
              type: "p",
              text: '`optim.AdamW` decouples the decay step as $\\theta \\leftarrow (1 - \\eta\\lambda)\\theta - \\eta\\hat{m}_t/(\\sqrt{\\hat{v}_t}+\\epsilon)$, applying identical relative shrinkage to every weight matrix regardless of gradient scale.'
            }
          ]
        },
        {
          question: "In Adam, why does the tiny constant `eps = 1e-8` suddenly become a problem under severe vanishing gradients?",
          answerBlocks: [
            {
              type: "p",
              text: 'As shown in *How to Train CNN Models*, when a steady gradient satisfies $|g| \\gg \\epsilon$, Adam\'s step size is $\\approx \\eta$ (independent of $|g|$). However, if vanishing gradients shrink $|g|$ down to $10^{-10} \\ll \\epsilon = 10^{-8}$, then $\\epsilon$ dominates the denominator and Adam\'s step collapses to $\\eta \\frac{|g|}{\\epsilon} \\approx 0.01\\eta$, freezing early layers!'
            }
          ]
        },
        {
          question: "Why do `Adam` and `AdamW` use 3× as much optimizer GPU memory as vanilla `SGD`?",
          answerBlocks: [
            {
              type: "p",
              text: 'For every trainable parameter $\\theta$, vanilla `SGD` stores **0 extra buffers**; `SGD + Momentum` stores **1 buffer** ($v_t$); while `Adam` / `AdamW` must store **2 full-size FP32 buffers** ($m_t$ and $v_t$) in GPU VRAM alongside the weights and gradients! For billion-parameter LLMs, Adam states can consume more VRAM than the model weights themselves.'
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
      id: "opt-q1",
      number: 1,
      source: "extra",
      topic: "SGD in Ill-Conditioned Ravines",
      question: "Why does vanilla `SGD` converge slowly on a narrow ravine loss surface like $L(x, y) = 0.06x^2 + 1.2y^2$?",
      options: [
        "SGD cannot compute partial derivatives along two axes.",
        "Because a single learning rate causes SGD to oscillate/zig-zag across the steep axis ($y$) while crawling slowly along the flat valley floor ($x$).",
        "SGD always increases the loss on convex functions.",
        "SGD requires Batch Normalization to work on 2D functions."
      ],
      answer: 1,
      explanation: [
        'Along the steep axis $y$, large gradients overshoot back and forth, whereas along the flat axis $x$, tiny gradients make minimal progress per step (**Option B**).'
      ]
    },
    {
      id: "opt-q2",
      number: 2,
      source: "extra",
      topic: "Momentum Hand Calculation",
      question: "Using PyTorch's Momentum rule ($v_t = \\beta v_{t-1} + g_t$, $\\theta_t = \\theta_{t-1} - \\eta v_t$) with $\\theta_0 = 5.0$, $v_0 = 0$, $\\beta = 0.9$, $\\eta = 0.1$, and $g_1 = g_2 = 2.0$, what is $\\theta_2$ after **2 steps**?",
      options: ["`4.600`", "`4.420`", "`4.800`", "`4.200`"],
      answer: 1,
      explanation: [
        'Step 1: $v_1 = 2.0 \\implies \\theta_1 = 5.0 - 0.1(2.0) = 4.800$.',
        'Step 2: $v_2 = 0.9(2.0) + 2.0 = 3.8 \\implies \\theta_2 = 4.800 - 0.1(3.8) = \\mathbf{4.420}$ (**Option B**).'
      ]
    },
    {
      id: "opt-q3",
      number: 3,
      source: "extra",
      topic: "AdaGrad Limitation",
      question: "What is the main drawback of **AdaGrad** when training deep neural networks for many epochs?",
      options: [
        "Its learning rate explodes to infinity.",
        "Its accumulated sum of squared gradients $G_t = \\sum_{\\tau=1}^t g_\\tau^2$ grows monotonically forever, shrinking the effective learning rate toward $0$ so training stalls.",
        "It cannot be implemented on GPUs.",
        "It ignores gradient signs."
      ],
      answer: 1,
      explanation: [
        'Because $g_\\tau^2 \\ge 0$ is added at every single step without decay, $\\sqrt{G_t}$ grows unbounded and prematurely kills learning (**Option B**). RMSProp solves this using an exponential moving average!'
      ]
    },
    {
      id: "opt-q4",
      number: 4,
      source: "extra",
      topic: "RMSProp Mechanism",
      question: "How does **RMSProp** fix AdaGrad's decaying learning rate problem?",
      options: [
        "By removing the learning rate $\\eta$ completely.",
        "By replacing the cumulative sum of squared gradients with an exponential moving average $v_t = \\beta v_{t-1} + (1-\\beta) g_t^2$ so old gradients gradually fade away.",
        "By squaring the learning rate every epoch.",
        "By setting $v_t = 1$ at every step."
      ],
      answer: 1,
      explanation: [
        'The leaky EMA $v_t = \\beta v_{t-1} + (1-\\beta)g_t^2$ tracks only recent squared gradient scale, keeping step sizes adaptive without decaying to zero (**Option B**).'
      ]
    },
    {
      id: "opt-q5",
      number: 5,
      source: "extra",
      topic: "Adam Components",
      question: "Which two mechanisms are combined inside **Adam**?",
      options: [
        "Dropout + Batch Normalization",
        "1st-moment Momentum ($m_t$) + 2nd-moment RMSProp adaptive scaling ($v_t$) + Bias Correction",
        "L1 Regularization + Data Augmentation",
        "Max Pooling + Skip Connections"
      ],
      answer: 1,
      explanation: [
        'Adam tracks both moving average of gradients $m_t$ (Momentum) and moving average of squared gradients $v_t$ (RMSProp), plus bias correction $\\hat{m}_t, \\hat{v}_t$ (**Option B**).'
      ]
    },
    {
      id: "opt-q6",
      number: 6,
      source: "extra",
      topic: "Adam Bias Correction Math",
      question: "At step $t = 1$ with $m_0 = v_0 = 0$, $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, and gradient $g_1 = 2.0$, what is the **bias-corrected** ratio $\\hat{m}_1 / \\sqrt{\\hat{v}_1}$?",
      options: ["`0.200`", "`3.162`", "`1.000`", "`2.000`"],
      answer: 2,
      explanation: [
        '$\\hat{m}_1 = 0.2 / (1-0.9) = 2.0$ and $\\hat{v}_1 = 0.004 / (1-0.999) = 4.0$. Therefore $\\hat{m}_1 / \\sqrt{\\hat{v}_1} = 2.0 / 2.0 = \\mathbf{1.000}$ (**Option C**). (Without bias correction, it would overshoot to `3.162`!)'
      ]
    },
    {
      id: "opt-q7",
      number: 7,
      source: "extra",
      topic: "Adam Step 1 Update",
      question: "With $\\theta_0 = 1.0$, $\\eta = 0.1$, $\\beta_1 = 0.9$, $\\beta_2 = 0.999$, $\\epsilon = 10^{-8}$, and $g_1 = 2.0$, what is $\\theta_1$ after 1 step of **Adam**?",
      options: ["`0.800`", "`0.900`", "`0.684`", "`0.980`"],
      answer: 1,
      explanation: [
        'Since $\\hat{m}_1 / \\sqrt{\\hat{v}_1} = 1.0$, the step is $-\\eta(1.0) = -0.1$, so $\\theta_1 = 1.0 - 0.1 = \\mathbf{0.900}$ (**Option B**).'
      ]
    },
    {
      id: "opt-q8",
      number: 8,
      source: "extra",
      topic: "AdamW vs. Adam + L2",
      question: "What is the key mathematical difference between **`AdamW`** and **`Adam` with L2 regularization**?",
      options: [
        "`AdamW` removes Momentum ($m_t$).",
        "`AdamW` decouples weight decay ($-\\eta\\lambda\\theta$) directly from the gradient so it is NOT scaled by $1/\\sqrt{\\hat{v}_t}$.",
        "`AdamW` uses zero learning rate.",
        "`AdamW` only works on CPU."
      ],
      answer: 1,
      explanation: [
        'Decoupling weight decay ensures uniform regularization across all parameters regardless of their gradient magnitudes (**Option B**).'
      ]
    },
    {
      id: "opt-q9",
      number: 9,
      source: "extra",
      topic: "Optimizer VRAM Footprint",
      question: "How many extra state tensors per trainable parameter does **`Adam` / `AdamW`** store in memory compared to vanilla **`SGD`** (without momentum)?",
      options: [
        "0 extra tensors (same as SGD)",
        "1 extra tensor ($m_t$ only)",
        "2 extra tensors ($m_t$ and $v_t$)",
        "4 extra tensors"
      ],
      answer: 2,
      explanation: [
        'Adam/AdamW maintain both the 1st moment buffer `exp_avg` ($m_t$) and 2nd moment buffer `exp_avg_sq` ($v_t$) for every parameter (**Option C**).'
      ]
    },
    {
      id: "opt-q10",
      number: 10,
      source: "extra",
      topic: "Weight Decay Parameter Groups",
      question: "When configuring `optim.AdamW` in production Vision/Transformer training, which parameters are conventionally **excluded** from weight decay (`weight_decay=0.0`)?",
      options: [
        "All `nn.Conv2d` kernels",
        "All `nn.Linear` weight matrices",
        "1D parameters such as **biases** and **BatchNorm / LayerNorm** scale & shift parameters",
        "The final classification head weights"
      ],
      answer: 2,
      explanation: [
        'Shrinking biases or normalization scale parameters ($\\gamma, \\beta$) toward zero degrades representation flexibility without meaningfully preventing overfitting (**Option C**).'
      ]
    },
    {
      id: "opt-q11",
      number: 11,
      source: "extra",
      topic: "Learning Rate Warmup Intuition",
      question: "Why is **Linear Learning Rate Warmup** often used during the first few epochs with `AdamW` on Vision Transformers?",
      options: [
        "Because PyTorch refuses to start at `lr = 1e-3`.",
        "Early mini-batch gradients have high variance and Adam's $v_t$ statistics are noisy; warming up LR prevents destabilizing weights at initialization.",
        "Warmup removes the need for backpropagation.",
        "Warmup replaces ReLU with Sigmoid."
      ],
      answer: 1,
      explanation: [
        'Starting with a gentle LR lets initial noisy gradients settle and lets Adam\'s variance estimates stabilize before ramping to peak LR (**Option B**).'
      ]
    },
    {
      id: "opt-q12",
      number: 12,
      source: "extra",
      topic: "Typical Learning Rate Scale",
      question: "You switch a CNN training script from `optim.SGD(lr=0.05, momentum=0.9)` to `optim.Adam(...)`. What should you almost certainly do to the learning rate?",
      options: [
        "Increase it to `lr = 0.5`",
        "Lower it significantly (e.g., to `lr = 1e-3` or `3e-4`), since Adam's normalized steps are much larger at the same numeric LR",
        "Set `lr = 0.0`",
        "Keep `lr = 0.05` unchanged"
      ],
      answer: 1,
      explanation: [
        'Because Adam divides by $\\sqrt{\\hat{v}_t}$, an LR of `0.05` causes massive weight jumps (~0.05 per step per parameter!). Typical Adam/AdamW LRs are `3e-4` to `1e-3` (**Option B**).'
      ]
    }
  ]
});
