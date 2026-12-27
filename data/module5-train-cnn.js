// ============================================================================
// Module 5 · Lesson: How to Train CNN Models (Session 23.10)
// Sources: [Pre-class] How to Train CNN Models.pdf, [Slides_v3] - How to train CNNs.pdf,
//          [Reading_v2] - How to train CNN Models.pdf, [Quiz_v3] - How to train CNNs.pdf
// Language: Academic English with Vietnamese technical terms in quotes ("...")
// ============================================================================

window.AIO_REGISTER_LESSON("module5", {
  id: "m5-train-cnn",
  date: "23.10",
  moduleLabel: "Deep CNN Optimization & Stabilization",
  title: "How to Train CNN Models",
  subtitleVi: "Kỹ thuật huấn luyện mạng CNN sâu ổn định & hiệu quả",
  summary:
    'Why stacking deeper CNN layers to fix underfitting ("chưa khớp") can unexpectedly collapse training accuracy to random guessing (~10%) due to vanishing gradients ("tiêu biến đạo hàm"), and six systematic engineering remedies—Z-score normalization, Batch Normalization, He Initialization, SiLU activation, Skip Connections, and Learning Rate scheduling—that keep signals and gradients healthy across deep networks.',
  sources: [
    "Pre-class (How to Train CNN Models)",
    "Slides v3 (Dr. Nguyen Dinh Vinh)",
    "Reading v2 (CNN12 CIFAR-10 Experiments)",
    "Quiz v3 (Official Qs + Slide Checks + AI Extra)"
  ],

  // ==========================================================================
  // TAB 1: CORE LECTURE
  // ==========================================================================
  lectureSections: [
    {
      icon: "🧱",
      title: "1. Setting the Context: When Going Deeper Breaks Learning",
      blocks: [
        {
          type: "p",
          text: 'From **LeNet (1994)** and **AlexNet (2012)** to **VGG (2014)**, **ResNet (2015)**, **DenseNet (2016)**, **EfficientNet (2019)**, and **ConvNeXt (2022)**, modern computer vision has relied on deeper backbones to expand **model capacity ("năng lực biểu diễn của mô hình")** and overcome **underfitting ("chưa khớp dữ liệu")**.'
        },
        {
          type: "p",
          text: 'The lecture uses modular **VGG-style blocks** (stacks of $3 \\times 3$ `padding="same"` convolutions followed by $2 \\times 2$ Max Pooling) to systematically increase depth on **CIFAR-10** ($32 \\times 32$ RGB, 10 classes). Stacking two $3 \\times 3$ convolutions expands the **effective receptive field ("trường tiếp nhận hiệu dụng")** to $5 \\times 5$ with fewer parameters and extra non-linearity.'
        },
        {
          type: "table",
          caption: "Depth Progression on CIFAR-10 (Baseline: [0,1] scale, Glorot Init, Adam lr=1e-3)",
          headers: ["CNN Configuration", "Activation", "Train Accuracy", "Val Accuracy", "Diagnosis"],
          rows: [
            ["2 Conv Blocks (Fashion-MNIST)", "Sigmoid", "~98%", "High", "Simple grayscale dataset; shallow CNN is enough"],
            ["2 Conv Blocks (CIFAR-10)", "Sigmoid", "69.3%", "64.5%", 'Underfitting ("chưa khớp") — insufficient capacity for RGB complexity'],
            ["3 Conv Blocks (CIFAR-10)", "Sigmoid", "93.8%", "68.7%", "Adding depth boosts training accuracy by +24.5%!"],
            ["9 Conv Layers + Dense-512", "Sigmoid", "≈ 10%", "10%", 'Total collapse to random guessing ("đoán ngẫu nhiên") — vanishing gradients'],
            ["9 Conv Layers + Dense-512", "ReLU", "≈ 99%", "≈ 71%", "Switching Sigmoid → ReLU restores gradient flow!"],
            ["12 Conv Layers (`CNN12`) + Dense-512", "ReLU", "≈ 10%", "≈ 10%", "**Fails to learn again!** ReLU alone does NOT guarantee deep training."]
          ]
        },
        {
          type: "callout",
          variant: "warn",
          title: "Key Lesson from Section 1",
          text: 'Simply adding layers increases theoretical capacity, but without stabilizing signal and gradient magnitudes across layers, optimization collapses—even with `ReLU`, `Glorot` initialization, and `Adam`!'
        }
      ]
    },
    {
      icon: "📉",
      title: "2. Diagnosing Learning Curves & Vanishing Gradients",
      blocks: [
        {
          type: "p",
          text: 'Tracking **Training Accuracy** alongside **Validation Accuracy** across epochs diagnoses three regimes: **Underfitting** (both low — focus of this lesson), **Overfitting ("quá khớp")** (train high, val lags behind), and **Good Fit ("khớp tốt")** (both high and close).'
        },
        {
          type: "p",
          text: 'During **backpropagation ("lan truyền ngược")**, the **chain rule ("quy tắc dây chuyền")** multiplies local layer derivatives $\\sigma\'(z_l) w_l$ all the way from the loss $\\mathcal{L}$ back to layer 1. If factors average $|q| < 1$, gradients decay exponentially as $q^{L-1}$ (**Vanishing Gradient**, "tiêu biến đạo hàm"); if $|q| > 1$, they blow up (**Exploding Gradient**, "bùng nổ đạo hàm").'
        },
        {
          type: "list",
          items: [
            '**Why Sigmoid Fails in Deep Nets:** $\\sigma\'(x) = \\sigma(x)(1-\\sigma(x)) \\le \\frac{1}{4}$ everywhere (and near $0$ in saturation zones $|x| \\ge 4$). Across $L=10$ layers with $|w_l| \\le 1$, $(1/4)^{10} \\approx 9.54 \\times 10^{-7}$!',
            '**Why Even Adam Stalls:** Adam updates by $\\eta \\frac{\\hat{m}_t}{\\sqrt{\\hat{v}_t} + \\epsilon}$. When gradients shrink far below $\\epsilon = 10^{-8}$ (e.g., $|g| = 10^{-10}$), the effective step shrinks to $\\approx 0.01\\eta$ and early layers freeze.',
            '**Why ReLU Alone Isn\'t Enough:** ReLU keeps derivative $1$ for $x > 0$, but has derivative $0$ for $x < 0$ (**Dying ReLU**, "nơ-ron chết"), and weight products $\\prod w_l$ can still shrink/explode signals if initialization, input scale, or learning rate are miscalibrated.'
          ]
        }
      ]
    },
    {
      icon: "⚖️",
      title: "3. Solution 1 — Per-Channel Z-Score Data Normalization",
      blocks: [
        {
          type: "p",
          text: 'Scaling pixels only to `[0, 1]` leaves every input strictly positive (mean $\\approx 0.5$). For a neuron $z = \\sum w_i x_i + b$, since $\\frac{\\partial \\mathcal{L}}{\\partial w_i} = \\frac{\\partial \\mathcal{L}}{\\partial z} x_i$, all-positive inputs force all weight gradients to share the **same sign** for a given sample, creating inefficient zig-zag optimization.'
        },
        {
          type: "list",
          items: [
            '**Z-Score Standardization ("chuẩn hóa điểm Z"):** Compute channel-wise mean $\\mu_d$ and standard deviation $\\sigma_d$ across the training set and transform $\\tilde{X} = (X - \\mu_d) / \\sigma_d$ (zero mean, unit variance). Scaling to `[-1, 1]` is a simpler zero-centered alternative.',
            '**Linear Transformation Invariance ("bất biến với biến đổi tuyến tính"):** Any brightness/contrast affine shift $Y = aX + b$ ($a > 0$) standardizes to the **exact same normalized input** $\\tilde{Y} = \\tilde{X}$, making the network\'s job much easier!',
            '**Anti-Data-Leakage Rule ("tránh rò rỉ dữ liệu"):** Always compute $\\mu_d$ and $\\sigma_d$ on the **training set ONLY**, then reuse those exact frozen constants to normalize the validation and test sets.'
          ]
        }
      ]
    },
    {
      icon: "🧪",
      title: "4. Solution 2 — Batch Normalization (Inside the Network)",
      blocks: [
        {
          type: "p",
          text: 'Input normalization only fixes layer 0. As weights update, intermediate feature distributions keep drifting across deeper layers — originally termed **Internal Covariate Shift ("dịch chuyển hiệp biến nội bộ")**. **Batch Normalization (BN)** applies z-score standardization **inside** the network after every layer, followed by learnable **scale ($\\gamma$) and shift ($\\beta$)** parameters.'
        },
        {
          type: "list",
          items: [
            '**Channel-Wise Stats in `BatchNorm2d(C)`:** For a 4D tensor `(N, C, H, W)`, BN computes one $\\mu_c$ and $\\sigma_c^2$ per channel $c$ across all $N \\times H \\times W$ elements, and learns just **2 trainable parameters per channel** ($\\gamma_c, \\beta_c$; total $2C$ trainable params).',
            '**Expressive Power Preserved:** If the network ever needs the original unnormalized distribution back, setting $\\gamma = \\sqrt{\\sigma_B^2 + \\epsilon}$ and $\\beta = \\mu_B$ recovers $Y_i = X_i$ (identity mapping).',
            '**No Bias Before BN (`bias=False`):** Any constant bias added by `Conv2d` immediately before `BatchNorm2d` is cancelled by mean subtraction ($X_i - \\mu_B$); BN\'s own $\\beta$ handles shifting cleanly. *(Note: if ReLU sits between Conv and BN, bias is not cancelled.)*',
            '**Train vs. Eval Mode:** During `model.train()`, BN uses mini-batch $(\\mu_B, \\sigma_B^2)$ and updates exponential **running mean/variance ("trung bình/phương sai trượt")**. During `model.eval()`, BN freezes and uses those running statistics for deterministic inference on single images!'
          ]
        },
        {
          type: "callout",
          variant: "success",
          title: "Three Major Benefits of Batch Normalization",
          text: '1) **Faster convergence** (enables higher learning rates), 2) **Reduced sensitivity to weight initialization**, and 3) **Mild regularization ("chính quy hóa nhẹ")** from mini-batch statistic noise—achieving the **highest validation accuracy (80%–85%)** among all single-technique fixes on `CNN12`!'
        }
      ]
    },
    {
      icon: "🎯",
      title: "5. Solution 3 — Robust Weight Initialization (Glorot vs. He)",
      blocks: [
        {
          type: "p",
          text: 'For a neuron summing $n_{\\text{in}}$ (**fan-in**, "số kết nối đầu vào") inputs, output variance satisfies $\\text{Var}[y] = n_{\\text{in}} \\cdot \\text{Var}[w] \\cdot \\mathbb{E}[x^2]$. If initial weights are too big or too small, signal variance explodes or collapses exponentially with depth.'
        },
        {
          type: "table",
          caption: "Glorot (Xavier) vs. Kaiming He Initialization",
          headers: ["Method", "Weight Variance", "Assumed Activation", "Best Used With"],
          rows: [
            ["Glorot / Xavier (2010)", '$\\text{Var}[w] = \\frac{2}{n_{\\text{in}} + n_{\\text{out}}}$', 'Linear / symmetric zero-mean (gain = $1$)', "Linear, Tanh, Sigmoid layers"],
            ["Kaiming He (2015)", '$\\text{Var}[w] = \\frac{2}{n_{\\text{in}}}$', 'ReLU zeroes negative half ($\\mathbb{E}[\\text{ReLU}(z)^2] = \\frac{1}{2}\\mathbb{E}[z^2]$)', "ReLU / LeakyReLU CNNs & ResNets"]
          ]
        },
        {
          type: "callout",
          title: "PyTorch Default Gotcha!",
          text: 'PyTorch\'s default `nn.Conv2d` uses `kaiming_uniform_` with `a = sqrt(5)` (for historical compatibility), which differs from exact ReLU He initialization. Call `nn.init.kaiming_normal_(m.weight, nonlinearity="relu")` explicitly to get $\\text{Var}[w] = 2/n_{\\text{in}}$!'
        }
      ]
    },
    {
      icon: "〰️",
      title: "6. Solution 4 — Advanced Activation Functions (ReLU → SiLU / Swish)",
      blocks: [
        {
          type: "p",
          text: 'ReLU suffers from **Dying ReLU ("nơ-ron chết")** (zero gradient for all $x < 0$) and a sharp kink (non-differentiable jump from $0$ to $1$) at $x = 0$. **SiLU (Sigmoid Linear Unit)**, independently popularized as **Swish (2017)**, solves both with a simple formula: $\\text{SiLU}(x) = x \\cdot \\sigma(x)$.'
        },
        {
          type: "list",
          items: [
            '**Smoothness ("tính trơn"):** Continuously differentiable everywhere, including $x = 0$, yielding smoother loss landscapes.',
            '**Self-Gating ("tự cổng hóa"):** The factor $\\sigma(x) \\in (0, 1)$ gates how much of $x$ passes through (asymptotically $\\approx x$ for large positive $x$, $\\approx 0$ for large negative $x$).',
            '**Non-Monotonicity ("tính không đơn điệu"):** Dips slightly negative to a minimum of $\\approx -0.28$ near $x \\approx -1.28$, providing **non-zero gradients in the negative region** and reducing dying neurons. Modern LLMs & Vision models also extend this into **SwiGLU (2020)**.'
          ]
        }
      ]
    },
    {
      icon: "🛣️",
      title: "7. Solution 5 — Skip Connections & Residual Learning (ResNet)",
      blocks: [
        {
          type: "p",
          text: 'Even with good activation and normalization, sequential stacks force gradients through every single weight layer. **Skip Connections ("kết nối tắt")** create a shortcut around a block of layers: $y = F(x) + x$.'
        },
        {
          type: "list",
          items: [
            '**Residual Learning ("học phần dư"):** Instead of learning the entire target mapping $H(x)$ from scratch, the conv block only learns the residual correction $F(x) = H(x) - x$. Learning $F(x) \\approx 0$ (identity) is vastly easier than reconstructing $x$ through non-linear layers.',
            '**Gradient Superhighway:** Differentiating $u = F(x) + x$ gives $\\frac{\\partial u}{\\partial x} = \\frac{\\partial F}{\\partial x} + 1$. The additive $+1$ lets gradients flow directly back to early layers without shrinking through weights in $F$.',
            '**Matching Dimensions ($W_s x$):** Element-wise addition requires identical shapes. When a block halves $(H, W)$ via MaxPool and changes channels $C_{\\text{in}} \\to C_{\\text{out}}$, the shortcut uses a **projection convolution** (e.g., `Conv2d(c_in, c_out, kernel_size=3, stride=2, padding=1)` or `1×1 stride=2`).',
            '**Variants:** Slide 58–59 also highlight **Post-BN vs. Pre-activation (`BN → ReLU → Conv`)** residual blocks and **DenseNet (2016)**, which concatenates ("nối kênh") feature maps from all preceding layers instead of adding them.'
          ]
        }
      ]
    },
    {
      icon: "🚀",
      title: "8. Solution 6 — Learning Rate, Schedulers & Complete Ablation Results",
      blocks: [
        {
          type: "p",
          text: 'Sometimes a deep network fails to learn simply because the **learning rate ("tốc độ học") $\\eta$** is too large—causing parameter updates to overshoot the minimum and oscillate or diverge ("phân kỳ"). Lowering `lr` from `1e-3` to `1e-4` immediately unsticks `CNN12`, while **Learning Rate Schedulers ("bộ lập lịch tốc độ học")** start larger for fast progress and decay later for fine convergence:'
        },
        {
          type: "list",
          items: [
            '**`StepLR(optimizer, step_size=k, gamma=0.1)`:** Multiplies LR by `gamma` every fixed `k` epochs regardless of metrics.',
            '**`ReduceLROnPlateau(optimizer, mode="min", factor=0.1, patience=p)`:** Adaptive — monitors **validation loss** and decays LR only when validation loss stops improving for `p` epochs. *(Never pass test loss to a scheduler!)*'
          ]
        },
        {
          type: "table",
          caption: "Single-Technique Ablation on Broken 12-Layer CNN12 (CIFAR-10, Reading Table 2)",
          headers: ["Single Change Applied to CNN12", "Train Accuracy", "Val Accuracy", "Primary Mechanism"],
          rows: [
            ["None (Baseline CNN12)", "≈ 10%", "≈ 10%", "Optimization collapses to random chance"],
            ["1. Per-channel Z-score Normalization", "> 95%", "≈ 78%", "Zero-centered inputs + linear shift/scale invariance"],
            ["2. Batch Normalization (`BatchNorm2d`)", "≈ 100%", "**80% – 85%**", "Stabilizes internal distributions + mild regularization (Best Val!)"],
            ["3. He Initialization (`kaiming_normal_`)", "≈ 98%", "≈ 80%", "Preserves forward variance across ReLU layers"],
            ["4. SiLU (Swish) Activation", "97% – 98%", "≈ 76%", "Smooth, non-monotonic negative gradient avoids dying ReLU"],
            ["5. Skip Connections (`ResBlock`)", "≈ 100%", "≈ 76%", "Shortcut gradient highway eases deep optimization"],
            ["6. Reduce Learning Rate (`1e-3 → 1e-4`)", "≈ 100%", "≈ 77%", "Prevents overshooting/instability on steep loss curvature"]
          ]
        },
        {
          type: "pipeline",
          steps: [
            { kind: "fe", stage: "Step 1 · Data", title: "Z-Score Norm", shape: "(X - μ_d) / σ_d" },
            { kind: "fe", stage: "Step 2 · Arch", title: "Conv + BN + SiLU", shape: "Skip Connections" },
            { kind: "fe", stage: "Step 3 · Init", title: "Kaiming He", shape: "Var = 2 / fan_in" },
            { kind: "cls", stage: "Step 4 · Train", title: "Adam + LR Decay", shape: "Overfit → Generalize" }
          ]
        }
      ]
    }
  ],

  // ==========================================================================
  // TAB 2: MATH & FORMULAS
  // ==========================================================================
  formulas: [
    {
      title: "Vanishing Gradient Chain-Rule Product & Sigmoid Upper Bound",
      category: "Backpropagation Theory",
      latex: String.raw`$$\frac{\partial \mathcal{L}}{\partial w_1} = \frac{\partial \mathcal{L}}{\partial a_L} \left( \prod_{l=2}^{L} \sigma'(z_l)\, w_l \right) \sigma'(z_1)\, x \quad \Longrightarrow \quad \left|\frac{\partial \mathcal{L}}{\partial w_1}\right| \le \left|\frac{\partial \mathcal{L}}{\partial a_L}\right| |x| \left(\frac{1}{4}\right)^L \prod_{l=2}^{L} |w_l|$$`,
      intuition:
        'Because Sigmoid\'s derivative peaks at $\\sigma\'(0) = 0.25$ and approaches $0$ for $|z| \\ge 4$, multiplying $L$ layers together shrinks early-layer gradients exponentially toward zero.',
      symbols: [
        '$L$: Total number of sequential layers.',
        '$\\sigma\'(z) = \\sigma(z)(1 - \\sigma(z)) \\le \\frac{1}{4}$: Derivative of the Sigmoid activation.',
        '$w_l$: Weight of layer $l$; if $|w_l| \\le 1$ across $L=10$ layers, $(1/4)^{10} \\approx 9.54 \\times 10^{-7}$.'
      ]
    },
    {
      title: "Per-Channel Z-Score Normalization & Linear Invariance Proof",
      category: "Data Preprocessing",
      latex: String.raw`$$\tilde{X} = \frac{X - \mu_d}{\sigma_d}, \qquad Y = aX + b \; (a > 0) \;\Longrightarrow\; \tilde{Y} = \frac{(aX + b) - (a\mu_X + b)}{a\sigma_X} = \frac{X - \mu_X}{\sigma_X} = \tilde{X}$$`,
      intuition:
        'Standardizing each RGB channel using training-set mean $\\mu_d$ and std $\\sigma_d$ centers features around $0$ and completely cancels uniform brightness ($+b$) and contrast ($\\times a$) shifts!',
      workedExample: {
        title: "Official Quiz Q2 — Normalizing RGB Pixel (128, 128, 128) on CIFAR-10",
        steps: [
          'Step 1 (`ToTensor()`): Divide by $255 \\Rightarrow x = 128 / 255 \\approx 0.50196$ for all three channels.',
          'Step 2 (`Normalize(mean, std)`):',
          'Red: $(0.50196 - 0.4914) / 0.2470 = 0.01056 / 0.2470 \\approx \\mathbf{0.04}$.',
          'Green: $(0.50196 - 0.4822) / 0.2435 = 0.01976 / 0.2435 \\approx \\mathbf{0.08}$.',
          'Blue: $(0.50196 - 0.4465) / 0.2616 = 0.05546 / 0.2616 \\approx \\mathbf{0.21}$. Result: `(0.04, 0.08, 0.21)`.'
        ]
      }
    },
    {
      title: "Batch Normalization for 2D Feature Maps (`BatchNorm2d`)",
      category: "Internal Normalization",
      latex: String.raw`$$\mu_c = \frac{1}{NHW}\sum_{i=1}^{N}\sum_{j=1}^{H}\sum_{k=1}^{W} F_{icjk}, \quad \sigma_c^2 = \frac{1}{NHW}\sum_{i,j,k}(F_{icjk}-\mu_c)^2, \quad \hat{X} = \frac{X - \mu_c}{\sqrt{\sigma_c^2 + \epsilon}}, \quad Y = \gamma_c \hat{X} + \beta_c$$`,
      intuition:
        'For CNNs, statistics are computed **per channel** across the entire batch AND spatial grid ($m = N \\cdot H \\cdot W$ elements). $\\mu_c, \\sigma_c^2$ are computed in the forward pass; $\\gamma_c, \\beta_c$ are updated by gradient descent in the backward pass.',
      symbols: [
        '$N, H, W$: Mini-batch size, feature map height, and width.',
        '$\\epsilon \\approx 10^{-5}$: Small numerical stabilizer ("hằng số ổn định số học") preventing division by zero.',
        '$\\gamma_c, \\beta_c$: Learnable scale & shift per channel (initialized to $\\gamma=1, \\beta=0$); total trainable params = $2C$.'
      ],
      workedExample: {
        title: "Official Quiz Q3 — 2×2 Feature Map with γ = 0.5, β = 1",
        steps: [
          String.raw`Given $X = \begin{bmatrix}1 & 3 \\ 5 & 7\end{bmatrix}$ ($m = 4$ values), $\gamma = 0.5$, $\beta = 1$, $\epsilon \approx 0$.`,
          String.raw`Mean: $\mu = (1 + 3 + 5 + 7)/4 = 16/4 = 4$.`,
          String.raw`Variance: $\sigma^2 = [(1-4)^2 + (3-4)^2 + (5-4)^2 + (7-4)^2]/4 = (9 + 1 + 1 + 9)/4 = 5$.`,
          String.raw`For $X_{21} = 5$: $\hat{X}_{21} = \frac{5 - 4}{\sqrt{5}} = \frac{1}{\sqrt{5}} \implies Y_{21} = 0.5 \cdot \frac{1}{\sqrt{5}} + 1 = \mathbf{1 + \frac{1}{2\sqrt{5}}}$.`
        ]
      }
    },
    {
      title: "Variance-Preserving Weight Initialization (Glorot vs. Kaiming He)",
      category: "Initialization",
      latex: String.raw`$$\text{Var}[y] = n_{\text{in}} \cdot \text{Var}[w] \cdot \mathbb{E}[x^2] \quad\Longrightarrow\quad \text{Glorot: } W \sim \mathcal{N}\!\left(0,\; \frac{2}{n_{\text{in}} + n_{\text{out}}}\right), \qquad \text{He: } W \sim \mathcal{N}\!\left(0,\; \frac{2}{n_{\text{in}}}\right)$$`,
      intuition:
        'Because ReLU discards the negative half of a zero-mean distribution ($\\mathbb{E}[\\text{ReLU}(z)^2] = \\frac{1}{2}\\mathbb{E}[z^2]$), Kaiming He doubles weight variance from $1/n_{\\text{in}}$ to $2/n_{\\text{in}}$ so signal energy neither vanishes nor explodes.',
      workedExample: {
        title: "Reading p. 15 — Computing He Std for a 3×3 Conv Layer (64 Channels)",
        steps: [
          'For `nn.Conv2d(64, 64, kernel_size=3)`, fan-in is $n_{\\text{in}} = C_{\\text{in}} \\times K_H \\times K_W = 64 \\times 3 \\times 3 = 576$.',
          'He variance: $\\text{Var}[w] = 2 / 576 \\approx 0.003472$.',
          'He standard deviation: $\\sigma_w = \\sqrt{2 / 576} \\approx \\mathbf{0.059}$.'
        ]
      }
    },
    {
      title: "SiLU (Swish) Activation Function & Derivative",
      category: "Advanced Activation",
      latex: String.raw`$$\text{SiLU}(x) = x \cdot \sigma(x) = \frac{x}{1 + e^{-x}}, \qquad \text{SiLU}'(x) = \sigma(x) + x \cdot \sigma(x)(1 - \sigma(x)) = \text{SiLU}(x) + \sigma(x)\bigl(1 - \text{SiLU}(x)\bigr)$$`,
      intuition:
        'Smooth everywhere (even at $x = 0$, where $\\text{SiLU}\'(0) = 0.5$) and non-monotonic with a shallow trough at $(-1.28, -0.28)$, allowing small negative activations to still carry useful gradients.'
    },
    {
      title: "Residual Block Forward & Backward Gradient Highway",
      category: "Skip Connections",
      latex: String.raw`$$u = F(x) + x, \quad y = \text{ReLU}(u) \quad \Longrightarrow \quad \frac{\partial \mathcal{L}}{\partial x} = \frac{\partial \mathcal{L}}{\partial y}\, \text{ReLU}'(u) \left(\frac{\partial F}{\partial x} + 1\right)$$`,
      intuition:
        'Even if $\\frac{\\partial F}{\\partial x}$ becomes very small inside a deep conv branch, the additive $+1$ from the identity shortcut provides an unobstructed direct gradient path back to earlier layers.'
    }
  ],

  // ==========================================================================
  // TAB 3: BILINGUAL GLOSSARY & 3D FLASHCARDS
  // ==========================================================================
  glossary: [
    {
      term: "Underfitting",
      vi: "Chưa khớp dữ liệu",
      category: "Diagnosis",
      definition: "A regime where both training accuracy and validation accuracy remain low because the model lacks capacity or fails to optimize properly.",
      example: "A 2-block Sigmoid CNN on CIFAR-10 stalls at 69.3% train / 64.5% val accuracy."
    },
    {
      term: "Vanishing Gradient",
      vi: "Tiêu biến đạo hàm",
      category: "Optimization",
      definition: "Exponential decay of backpropagation gradients across many layers so early layers receive near-zero updates and stop learning.",
      example: "Stacking 9 Sigmoid conv layers multiplies derivatives <= 0.25, collapsing CIFAR-10 accuracy to ~10%."
    },
    {
      term: "Exploding Gradient",
      vi: "Bùng nổ đạo hàm",
      category: "Optimization",
      definition: "Exponential growth of gradients across deep layers when per-layer factors exceed 1, causing unstable updates or NaN loss.",
      example: "Initializing weights with too large variance amplifies activations and gradients at every layer."
    },
    {
      term: "Z-Score Normalization",
      vi: "Chuẩn hóa điểm Z (trung bình 0, độ lệch chuẩn 1)",
      category: "Data Prep",
      definition: "Transforming each channel via (X - mean) / std computed on the training set so inputs are zero-centered with unit scale.",
      example: "transforms.Normalize([0.4914, 0.4822, 0.4465], [0.2470, 0.2435, 0.2616]) for CIFAR-10."
    },
    {
      term: "Data Leakage",
      vi: "Rò rỉ dữ liệu",
      category: "Best Practice",
      definition: "Using information from the validation or test sets during training or preprocessing (e.g., computing mean/std or tuning LR on test data).",
      example: "Always fit normalization stats on train split only and step ReduceLROnPlateau using val_loss."
    },
    {
      term: "Internal Covariate Shift",
      vi: "Dịch chuyển hiệp biến nội bộ",
      category: "BatchNorm",
      definition: "The continual shift in the distribution of intermediate layer activations during training as earlier layer parameters update.",
      example: "Batch Normalization stabilizes these intermediate distributions after each convolutional layer."
    },
    {
      term: "Batch Normalization (BN)",
      vi: "Chuẩn hóa theo lô",
      category: "Architecture",
      definition: "Normalizing activations per channel across (N, H, W) using mini-batch mean/variance, then applying learnable scale (γ) and shift (β).",
      example: "nn.BatchNorm2d(64) adds 128 trainable parameters (64 γ + 64 β) and boosts CNN12 val accuracy to 80–85%."
    },
    {
      term: "Running Mean & Variance",
      vi: "Trung bình và phương sai trượt",
      category: "BatchNorm",
      definition: "Non-trainable exponential moving averages tracked by BatchNorm during training and used during model.eval() for deterministic inference.",
      example: "Running stats allow evaluating a single test image (batch_size=1) without noisy single-sample statistics."
    },
    {
      term: "Glorot / Xavier Initialization",
      vi: "Khởi tạo trọng số Glorot (Xavier)",
      category: "Initialization",
      definition: "Sampling weights with Var(W) = 2 / (fan_in + fan_out), designed to balance forward/backward variance for linear or symmetric activations.",
      example: "Works well with Tanh/Sigmoid, but shrinks signal variance by half per layer under ReLU."
    },
    {
      term: "Kaiming He Initialization",
      vi: "Khởi tạo trọng số Kaiming He",
      category: "Initialization",
      definition: "Sampling weights with Var(W) = 2 / fan_in to compensate for ReLU zeroing out negative activations.",
      example: "nn.init.kaiming_normal_(m.weight, nonlinearity='relu') lifts CNN12 from ~10% to ~98% train / ~80% val."
    },
    {
      term: "Dying ReLU",
      vi: "Nơ-ron ReLU chết",
      category: "Activation",
      definition: "When a neuron's pre-activation becomes negative for all samples, its ReLU gradient stays identically 0 and its weights never update again.",
      example: "Large learning rates or poor initialization can push many ReLU units permanently into the dead region."
    },
    {
      term: "SiLU / Swish Activation",
      vi: "Hàm kích hoạt SiLU (Swish)",
      category: "Activation",
      definition: "Smooth, self-gated, non-monotonic activation SiLU(x) = x · σ(x) that keeps small non-zero gradients for negative inputs.",
      example: "Replacing nn.ReLU() with nn.SiLU() rescues CNN12 to ~97–98% train / ~76% val accuracy."
    },
    {
      term: "Skip Connection (Shortcut)",
      vi: "Kết nối tắt",
      category: "Architecture",
      definition: "A direct path bypassing one or more layers that adds (ResNet) or concatenates (DenseNet) earlier features with deeper outputs.",
      example: "y = F(x) + x provides a direct +1 gradient highway during backpropagation."
    },
    {
      term: "Residual Learning",
      vi: "Học phần dư",
      category: "Architecture",
      definition: "Reformulating a layer block to learn the difference F(x) = H(x) - x relative to its input rather than the entire mapping H(x).",
      example: "If an identity mapping is optimal, pushing F(x) → 0 is far easier than learning H(x) = x through nonlinear layers."
    },
    {
      term: "Projection Shortcut",
      vi: "Nhánh tắt chiếu đổi kích thước",
      category: "Architecture",
      definition: "A convolutional shortcut (e.g., 1×1 or 3×3 with stride=2) that aligns channel depth and spatial size before adding F(x) + W_s x.",
      example: "Maps (3, 32, 32) directly to (64, 16, 16) to match the main branch after MaxPool2d(2, 2)."
    },
    {
      term: "Learning Rate Scheduler",
      vi: "Bộ lập lịch tốc độ học",
      category: "Training",
      definition: "A rule that lowers the learning rate during training—either on a fixed schedule (StepLR) or adaptively when validation loss stalls (ReduceLROnPlateau).",
      example: "ReduceLROnPlateau(optimizer, mode='min', factor=0.1, patience=3) cuts LR by 10x after 3 stagnant epochs."
    }
  ],

  // ==========================================================================
  // TAB 4: CODE & PYTORCH (Every line commented with # for ON/OFF toggle!)
  // ==========================================================================
  codeExamples: [
    {
      title: "1. Slide 13 — Fashion-MNIST Baseline Setup (DataLoader, Conv+Sigmoid+MaxPool, Glorot Init, Loss & Adam)",
      lang: "python",
      code: `import torch.nn as nn                                           # Neural network layers & loss functions
import torch.nn.init as init                                    # Weight initialization helpers ("khởi tạo trọng số")
from torch.optim import Adam                                    # Adaptive Moment Estimation optimizer ("bộ tối ưu Adam")
from torch.utils.data import DataLoader                         # Mini-batch loader ("bộ nạp dữ liệu theo lô")
from torchvision import transforms                              # Image preprocessing utilities
from torchvision.transforms import Compose                      # Chains multiple image transforms sequentially
from torchvision.datasets import FashionMNIST                   # Built-in Fashion-MNIST dataset (28x28 grayscale, 10 classes)

# --- 1) Data loading & normalization to [0, 1] ---
transform = Compose([transforms.ToTensor()])                    # Scales pixels [0, 255] -> [0.0, 1.0] & converts to (C, H, W)
train_set = FashionMNIST(                                       # Download & load 60,000 training images
    root="data",                                                # Local folder to cache dataset files
    train=True,                                                 # Select training split (60,000 samples)
    download=True,                                              # Download automatically if not already in 'data'
    transform=transform                                         # Apply ToTensor() to every loaded image
)
trainloader = DataLoader(                                       # Wrap dataset into an iterable mini-batch generator
    train_set,                                                  # Dataset object to draw samples from
    batch_size=256,                                             # Each batch has shape (B=256, C=1, H=28, W=28)
    shuffle=True,                                               # Randomize sample order every epoch to break correlation
    num_workers=4                                               # Use 4 CPU worker processes to preload batches in parallel
)

# --- 2) Convolutional Block: Conv2d (3x3, same) + Sigmoid + MaxPool2d (2x2) ---
block = nn.Sequential(                                          # Stack layers in exact forward order
    nn.Conv2d(1, 64, 3,                                         # in_channels=1 (grayscale), out_channels=64 filters, kernel=3x3
              stride=1,                                         # Slide 1 pixel at a time
              padding="same"),                                  # Zero-padding P=1 keeps spatial size at 28x28
    nn.Sigmoid(),                                               # Sigmoid activation ("hàm kích hoạt Sigmoid"): maps to (0, 1)
    nn.MaxPool2d(2, 2)                                          # 2x2 Max Pooling (stride=2) halves 28x28 -> (64, 14, 14)
)

# --- 3) Glorot / Xavier Uniform Initialization ("khởi tạo Glorot đều") ---
for m in block:                                                 # Loop over each layer inside the Sequential block
    if isinstance(m, nn.Conv2d):                                # Apply initialization only to Conv2d layers
        init.xavier_uniform_(m.weight)                          # PyTorch name for Glorot uniform: U[-sqrt(6/(n_in+n_out)), +...]
        if m.bias is not None:                                  # Check if Conv2d has a learnable bias vector
            init.zeros_(m.bias)                                 # Initialize all 64 biases cleanly to 0.0

# --- 4) Loss function & Adam optimizer ---
criterion = nn.CrossEntropyLoss()                               # Multi-class classification loss (includes LogSoftmax internally!)
optimizer = Adam(block.parameters(), lr=1e-3)                   # Adam optimizer with learning rate 0.001 (use model.parameters() in full CNN)`,
      explanation:
        'Matches **Slide 13** line-by-line! Notice three important PyTorch details: (1) `transforms.ToTensor()` both divides by `255` (`[0, 1]`) and transposes to `(C, H, W)`; (2) `init.xavier_uniform_` is PyTorch\'s name for **Glorot uniform**; (3) `nn.CrossEntropyLoss()` takes raw **logits** directly (no `nn.Softmax` layer needed at the end during training).'
    },
    {
      title: "2. CIFAR-10 Per-Channel Z-Score Normalization & Anti-Leakage Split (Quiz Q2 & Q10)",
      lang: "python",
      code: `import torch                                                    # Core PyTorch library
from torch.utils.data import DataLoader, random_split           # Dataset batching & train/val splitting
from torchvision import datasets, transforms                    # Built-in CIFAR-10 dataset & image transforms

# --- Per-channel RGB mean & std computed on CIFAR-10 TRAINING set only ---
CIFAR10_MEAN = [0.4914, 0.4822, 0.4465]                         # Mean of (R, G, B) after scaling to [0, 1]
CIFAR10_STD  = [0.2470, 0.2435, 0.2616]                         # Std dev ("độ lệch chuẩn") of (R, G, B)

transform = transforms.Compose([                                # Chain preprocessing steps sequentially
    transforms.ToTensor(),                                      # Converts PIL image [0, 255] -> FloatTensor [0.0, 1.0] in (C, H, W)
    transforms.Normalize(CIFAR10_MEAN, CIFAR10_STD)             # Z-score ("chuẩn hóa điểm Z"): x' = (x - mean) / std per channel
])

full_train = datasets.CIFAR10(root="data", train=True, download=True, transform=transform) # 50,000 train images
test_set   = datasets.CIFAR10(root="data", train=False, download=True, transform=transform)# 10,000 test images (same train stats!)

# --- Split 50,000 into 45,000 train + 5,000 validation (prevent test leakage!) ---
gen = torch.Generator().manual_seed(42)                         # Reproducible random seed ("hạt giống ngẫu nhiên")
train_set, val_set = random_split(full_train, [45000, 5000], generator=gen) # Deterministic train/val split

train_loader = DataLoader(train_set, batch_size=256, shuffle=True, drop_last=True)  # Shuffle mini-batches for SGD/Adam
val_loader   = DataLoader(val_set,   batch_size=256, shuffle=False)                 # No shuffling needed for validation
test_loader  = DataLoader(test_set,  batch_size=256, shuffle=False)                 # Held-out final test evaluation only`,
      explanation:
        'Using `CIFAR10_MEAN` and `CIFAR10_STD` from the training split across train, val, and test prevents **data leakage ("rò rỉ dữ liệu")** while keeping all inputs zero-centered.'
    },
    {
      title: "3. Conv2d(bias=False) + BatchNorm2d + ReLU & Parameter Verification (Quiz Q4)",
      lang: "python",
      code: `import torch                                                    # Core PyTorch library
import torch.nn as nn                                           # Neural network layers

conv_bn_block = nn.Sequential(                                  # Standard modern Conv-BN-ReLU block
    nn.Conv2d(                                                  # 2D Convolution layer
        in_channels=3,                                          # RGB input depth = 3
        out_channels=64,                                        # 64 learnable filters -> 64 output channels
        kernel_size=3,                                          # 3x3 spatial window
        padding=1,                                              # Same padding: keeps H and W unchanged at stride=1
        bias=False                                              # Omit bias because BatchNorm mean-centering cancels it!
    ),
    nn.BatchNorm2d(num_features=64),                            # Per-channel BN: 64 gamma (scale) + 64 beta (shift) = 128 params
    nn.ReLU(inplace=True)                                       # In-place ReLU saves GPU memory (0 learnable params)
)

# --- Verify trainable parameter count (matches Quiz Q4 Option C!) ---
conv_params = sum(p.numel() for p in conv_bn_block[0].parameters()) # 3 * 64 * 3 * 3 = 1,728 weights
bn_params   = sum(p.numel() for p in conv_bn_block[1].parameters()) # 64 * 2 = 128 (running_mean/var are buffers, NOT params!)
total       = conv_params + bn_params                           # 1,728 + 128 = 1,856 trainable parameters

print(f"Conv: {conv_params}, BN: {bn_params}, Total: {total}")  # Prints: Conv: 1728, BN: 128, Total: 1856
print("BN Buffers (non-trainable):", [n for n, _ in conv_bn_block[1].named_buffers()]) # running_mean, running_var, num_batches_tracked`,
      explanation:
        'Notice that `running_mean` and `running_var` are registered as **buffers** (updated during forward passes, never by the optimizer), so only $\\gamma$ and $\\beta$ ($2C = 128$) count as trainable parameters.'
    },
    {
      title: "4. Explicit Kaiming He vs. Glorot (Xavier) Weight Initialization (Reading p. 15)",
      lang: "python",
      code: `import torch                                                    # Core PyTorch library
import torch.nn as nn                                           # Layer types
import torch.nn.init as init                                    # Weight initialization helpers ("khởi tạo trọng số")

def init_weights(model, method="he"):                           # Helper to initialize all Conv2d & Linear layers
    for m in model.modules():                                   # Walk through every module inside the network
        if isinstance(m, (nn.Conv2d, nn.Linear)):               # Only target layers that own weight tensors
            if method == "he":                                  # Kaiming He init: Var(W) = 2 / fan_in (for ReLU/SiLU)
                init.kaiming_normal_(m.weight, nonlinearity="relu") # Exact normal He init matching Reading Section 3.3
            elif method == "glorot":                            # Glorot/Xavier init: Var(W) = 2 / (fan_in + fan_out)
                init.xavier_uniform_(m.weight)                  # Standard Glorot uniform (best for linear/tanh/sigmoid)
            if m.bias is not None:                              # If the layer has a learnable bias vector
                init.zeros_(m.bias)                             # Set all initial biases cleanly to 0.0
        elif isinstance(m, nn.BatchNorm2d):                     # Standard BatchNorm initialization
            init.ones_(m.weight)                                # Initialize gamma (scale) = 1.0
            init.zeros_(m.bias)                                 # Initialize beta (shift)  = 0.0

sample_conv = nn.Conv2d(64, 64, kernel_size=3, padding=1)       # fan_in = 64 * 3 * 3 = 576
init_weights(sample_conv, method="he")                          # Apply Kaiming He normal initialization
print(f"Empirical weight std: {sample_conv.weight.std():.4f}")  # Close to theoretical sqrt(2 / 576) ≈ 0.0589!`,
      explanation:
        'Calling `init.kaiming_normal_(m.weight, nonlinearity="relu")` explicitly overrides PyTorch\'s legacy `a=sqrt(5)` default and preserves activation variance across deep ReLU stacks.'
    },
    {
      title: "5. Residual Block (`ResBlock`) with Stride-2 Projection Shortcut & SiLU (Reading p. 18)",
      lang: "python",
      code: `import torch                                                    # Core PyTorch library
import torch.nn as nn                                           # Neural network building blocks

class ResBlock(nn.Module):                                      # Residual block ("khối phần dư") with dimension-matching shortcut
    def __init__(self, c_in, c_out, use_silu=False):            # Toggle between ReLU and SiLU ("Swish")
        super().__init__()                                      # Mandatory parent nn.Module setup
        Act = nn.SiLU if use_silu else nn.ReLU                  # Choose activation class dynamically

        # --- Main residual branch F(x): 3 Conv-BN-Act layers + 2x2 MaxPool ---
        self.body = nn.Sequential(                              # Learns rich spatial & cross-channel transformations
            nn.Conv2d(c_in,  c_out, kernel_size=3, padding=1, bias=False), # Aligns channel count c_in -> c_out
            nn.BatchNorm2d(c_out), Act(),                                  # Stabilize & activate
            nn.Conv2d(c_out, c_out, kernel_size=3, padding=1, bias=False), # Deepens receptive field to 5x5
            nn.BatchNorm2d(c_out), Act(),                                  # Stabilize & activate
            nn.Conv2d(c_out, c_out, kernel_size=3, padding=1, bias=False), # Deepens receptive field to 7x7
            nn.BatchNorm2d(c_out), Act(),                                  # Stabilize & activate
            nn.MaxPool2d(kernel_size=2, stride=2)                          # Halves (H, W) -> (c_out, H/2, W/2)
        )

        # --- Projection shortcut W_s x: stride-2 Conv aligns BOTH channels & (H/2, W/2) ---
        self.shortcut = nn.Sequential(                          # Bypasses the 3 deep conv layers for direct gradient flow
            nn.Conv2d(c_in, c_out, kernel_size=3, stride=2, padding=1, bias=False), # Matches shape (c_out, H/2, W/2)
            nn.BatchNorm2d(c_out)                               # Match scale with main branch before element-wise addition
        )
        self.out_act = Act()                                    # Optional post-addition activation

    def forward(self, x):                                       # Forward pass: y = Act(F(x) + W_s x)
        return self.out_act(self.body(x) + self.shortcut(x))    # Element-wise sum requires identical tensor shapes!

block = ResBlock(c_in=3, c_out=64, use_silu=True)               # Block 1 of a ResNet-enhanced CNN12
x = torch.randn(4, 3, 32, 32)                                   # Mini-batch of 4 CIFAR-10 RGB images
print("ResBlock output shape:", block(x).shape)                 # Prints torch.Size([4, 64, 16, 16])`,
      explanation:
        'Because `self.body` applies `MaxPool2d(2, 2)` and changes channels `3 → 64`, `self.shortcut` uses `stride=2` convolution so both branches have identical shape `(4, 64, 16, 16)` for element-wise addition.'
    },
    {
      title: "6. Training Loop with Adam, ReduceLROnPlateau & model.eval() (Quiz Q9–Q10)",
      lang: "python",
      code: `import torch                                                    # Core PyTorch library
import torch.nn as nn                                           # Loss functions
import torch.optim as optim                                     # Optimizers & LR schedulers ("bộ lập lịch tốc độ học")

def train_one_epoch(model, loader, criterion, optimizer, device): # Single pass over training data
    model.train()                                               # Enables BatchNorm mini-batch stats (CRITICAL!)
    for images, labels in loader:                               # Iterate over mini-batches
        images, labels = images.to(device), labels.to(device)   # Move batch tensors to GPU/CPU
        optimizer.zero_grad()                                   # Clear accumulated gradients from previous step
        logits = model(images)                                  # Forward pass -> raw class scores (no Softmax needed!)
        loss = criterion(logits, labels)                        # CrossEntropyLoss applies LogSoftmax + NLLLoss internally
        loss.backward()                                         # Backward pass: compute dL/dtheta via autograd
        optimizer.step()                                        # Update weights using Adam adaptive moments

@torch.no_grad()                                                # Disable gradient tracking to save memory during eval
def evaluate(model, loader, criterion, device):                 # Compute average loss & accuracy on val/test split
    model.eval()                                                # Switches BatchNorm to frozen running_mean & running_var!
    total_loss, correct, total = 0.0, 0, 0                      # Accumulators
    for images, labels in loader:                               # Iterate over validation/test batches
        images, labels = images.to(device), labels.to(device)   # Move tensors to device
        logits = model(images)                                  # Deterministic forward pass
        loss = criterion(logits, labels)                        # Batch cross-entropy loss
        total_loss += loss.item() * labels.size(0)              # Weight loss by batch size
        correct    += (logits.argmax(dim=1) == labels).sum().item() # Count exact top-1 matches
        total      += labels.size(0)                            # Track total evaluated samples
    return total_loss / total, correct / total                  # Return (mean_loss, accuracy)

# --- Setup Adam + Adaptive ReduceLROnPlateau (vs fixed StepLR) ---
# optimizer = optim.Adam(model.parameters(), lr=1e-3)           # Initial Adam learning rate
# scheduler = optim.lr_scheduler.ReduceLROnPlateau(             # Adaptive LR decay when validation loss stops falling
#     optimizer, mode="min", factor=0.1, patience=3             # Multiply LR by 0.1 after 3 epochs without val_loss drop
# )
# for epoch in range(20):                                       # 20-epoch training schedule
#     train_one_epoch(model, train_loader, criterion, optimizer, device) # Update model weights
#     val_loss, val_acc = evaluate(model, val_loader, criterion, device) # Evaluate on VALIDATION set (never test!)
#     scheduler.step(val_loss)                                  # Step scheduler using val_loss`,
      explanation:
        'Always pair `model.train()` during training with `model.eval()` + `@torch.no_grad()` during validation/testing so `BatchNorm2d` switches properly from mini-batch statistics to running statistics.'
    }
  ],

  // ==========================================================================
  // TAB 5: STUDY WITH AI, APPLIED Q&A & PRE-CLASS GUIDING QUESTIONS
  // ==========================================================================
  qaGroups: [
    {
      icon: "💡",
      title: "Applied Lesson Q&A — Deep CNN Training Pitfalls & Debugging",
      description: "High-frequency conceptual questions from the slides, reading experiments, and PyTorch debugging.",
      items: [
        {
          defaultOpen: true,
          question: "Why did the 12-layer `CNN12` collapse to ~10% accuracy on CIFAR-10 even though it ALREADY used ReLU, Glorot init, and Adam?",
          answerBlocks: [
            {
              type: "p",
              text: 'Because **ReLU alone does not guarantee healthy signal propagation** across 12 convolutional layers + dense layers! Three compounding factors pushed `CNN12` into a dead optimization regime:'
            },
            {
              type: "list",
              items: [
                '**Positive uncentered inputs (`[0, 1]`):** Produced biased initial pre-activations and coupled same-sign gradient updates.',
                '**Glorot initialization under ReLU:** Underestimated needed weight variance by a factor of $2$ per layer ($1/n_{\\text{in}}$ vs. $2/n_{\\text{in}}$), causing signal variance to decay across 12 layers (by roughly $(1/2)^{12} = 1/4096$ in a uniform-width model!).',
                '**Initial learning rate (`lr = 1e-3`) without normalization:** Large early Adam updates could knock many neurons into the negative **Dying ReLU ("nơ-ron chết")** region simultaneously, collapsing the classifier into predicting a single constant class ($1/10 = 10\\%$ accuracy).'
              ]
            },
            {
              type: "callout",
              variant: "success",
              title: "Takeaway",
              text: 'Fixing ANY ONE of the 6 bottlenecks (Z-score norm, BatchNorm, He init, SiLU, Skip connections, or lowering LR to `1e-4`) broke the deadlock and immediately restored `CNN12` to **95%–100% training accuracy**!'
            }
          ]
        },
        {
          question: "Can Validation Accuracy ever be HIGHER than Training Accuracy? Why? (Pre-class Q2)",
          answerBlocks: [
            {
              type: "p",
              text: '**Yes!** This happens frequently in early epochs or when regularization is active, for three concrete reasons:'
            },
            {
              type: "list",
              items: [
                '**Measurement timing:** Training accuracy is averaged *while* weights are still being updated across mini-batches during the epoch; validation accuracy is measured at the *end* of the epoch using the improved weights.',
                '**Train-only regularization:** Techniques like Dropout, heavy Data Augmentation ("tăng cường dữ liệu"), or noisy mini-batch BatchNorm stats intentionally make training harder, whereas `model.eval()` turns them off and uses clean running statistics.',
                '**Validation split luck / size:** A smaller validation set can occasionally contain slightly easier examples than the full training set.'
              ]
            }
          ]
        },
        {
          question: "Does Z-score data normalization lose information from the original image? (Pre-class Q4)",
          answerBlocks: [
            {
              type: "p",
              text: '**No!** Standardization $\\tilde{X} = (X - \\mu_d) / \\sigma_d$ (for $\\sigma_d > 0$) is a strictly **invertible affine transformation ("biến đổi tuyến tính khả nghịch")** — you can reconstruct every original pixel losslessly via $X = \\sigma_d \\tilde{X} + \\mu_d$. All relative contrasts, edges, and shapes between pixels remain 100% intact; only the numerical scale changes to help gradient descent converge faster.'
            }
          ]
        },
        {
          question: "Does the order `Conv → BN → ReLU` vs. `Conv → ReLU → BN` affect whether `Conv2d` needs `bias`?",
          answerBlocks: [
            {
              type: "list",
              items: [
                '**`Conv → BN → ReLU` (Original BN paper & ResNet):** `Conv2d` feeds straight into `BatchNorm2d`, so any Conv bias $b$ is immediately subtracted out by $(X + b) - (\\mu_B + b) = X - \\mu_B$. Always set `bias=False` to avoid wasted parameters!',
                '**`Conv → ReLU → BN` (Slide p. 47 / Reading Fig. 12):** Because `ReLU` sits *between* Conv and BN, the Conv bias shifts the ReLU threshold ($\\max(0, z + b)$) *before* BN sees it, so the bias is **not** cancelled and can remain enabled.'
              ]
            }
          ]
        },
        {
          question: "Why must `ReduceLROnPlateau` monitor `val_loss` instead of `test_loss`? (Quiz Q10 Warning)",
          answerBlocks: [
            {
              type: "p",
              text: 'Using `test_loss` to decide when to decay the learning rate leaks test-set feedback into the training procedure (**test-set data leakage**, "rò rỉ tập kiểm tra"), making the final reported test accuracy overly optimistic and scientifically invalid. Always carve out a dedicated **validation split** (e.g., 45,000 train / 5,000 val on CIFAR-10) for scheduling and model selection, touching the 10,000 test set only once at the very end.'
            }
          ]
        }
      ]
    },
    {
      icon: "📋",
      title: "Pre-class Core Guiding Questions (Complete Recap of Q1–Q8)",
      description: "Concise reference answers covering every remaining question from the Pre-class worksheet.",
      items: [
        {
          question: "What are the most common causes of gradients shrinking across layers? (Pre-class Q1)",
          answer: [
            '1) **Saturating activations** like Sigmoid ($\\sigma\' \\le 0.25$) or Tanh ($\\tanh\' \\to 0$ at large $|x|$); 2) **Poor weight initialization** (weights too small so $\\prod |w_l| \\to 0$, or Glorot used with deep ReLU); 3) **Uncentered/poorly scaled inputs** pushing activations into saturated/dead zones; and 4) **Very deep sequential chains without skip connections**.'
          ]
        },
        {
          question: "Which normalization methods are commonly used for image data? (Pre-class Q3)",
          answer: [
            '1) **Min-Max Scaling to `[0, 1]`** (`pixel / 255.0`, done by `ToTensor()`), 2) **Zero-centered scaling to `[-1, 1]`** (`(pixel / 127.5) - 1`), and 3) **Per-channel Z-score standardization** (`(x - mean_c) / std_c`), which is standard for CIFAR-10 and ImageNet backbones.'
          ]
        },
        {
          question: "What happens when the learning rate is too large vs. too small? (Pre-class Q8)",
          answer: [
            '**Too large ($\\eta$ too high):** Parameter updates overshoot the valley minimum, causing loss oscillation, training collapse (dead ReLUs), or divergence to `NaN`.',
            '**Too small ($\\eta$ too low):** Training is stable but crawls slowly, wasting epochs and potentially stalling in poor flat regions before converging.'
          ]
        }
      ]
    }
  ],

  // ==========================================================================
  // TAB 6: INTERACTIVE QUIZ PRACTICE (7 Official + 7 AI Extra)
  // ==========================================================================
  quizzes: [
    {
      id: "tcnn-q1",
      number: 1,
      source: "official",
      topic: "Deep CNN Improvement Strategies (Quiz Q1)",
      question: "Consider 5 proposed modifications for a deep CNN that is training poorly: (1) Input Normalization, (2) Batch Normalization, (3) He Initialization, (4) Replace ReLU with Sigmoid, (5) Skip Connections. Which modification is **NOT** appropriate as an effective improvement strategy?",
      options: ["(1) Input Normalization", "(3) He Initialization", "(4) Replace ReLU with Sigmoid", "(5) Skip Connections"],
      answer: 2,
      explanation: [
        'Replacing ReLU with **Sigmoid** worsens deep training because $\\sigma\'(x) \\le 0.25$ everywhere and vanishes in saturation regions, causing severe **vanishing gradients ("tiêu biến đạo hàm")**.',
        'All other four methods—Input Normalization, Batch Normalization, He Initialization, and Skip Connections—actively stabilize signals and gradients.'
      ]
    },
    {
      id: "tcnn-q2",
      number: 2,
      source: "official",
      topic: "CIFAR-10 RGB Z-Score Normalization (Quiz Q2)",
      question: "An RGB pixel has raw values `(R, G, B) = (128, 128, 128)` in `[0, 255]`. We apply `Compose([ToTensor(), Normalize([0.4914, 0.4822, 0.4465], [0.2470, 0.2435, 0.2616])])`. What is the normalized pixel value (rounded to 2 decimal places)?",
      options: ["`(0.50, 0.50, 0.50)`", "`(0.00, 0.00, 0.00)`", "`(0.04, 0.08, 0.21)`", "`(0.06, 0.10, 0.24)`"],
      answer: 2,
      explanation: [
        '`ToTensor()` scales `128` to $128 / 255 \\approx 0.50196$.',
        '$R\': (0.50196 - 0.4914) / 0.2470 \\approx 0.043 \\to 0.04$; $G\': (0.50196 - 0.4822) / 0.2435 \\approx 0.081 \\to 0.08$; $B\': (0.50196 - 0.4465) / 0.2616 \\approx 0.212 \\to 0.21$.',
        'Correct answer: **C: `(0.04, 0.08, 0.21)`**.'
      ]
    },
    {
      id: "tcnn-q3",
      number: 3,
      source: "official",
      topic: "Batch Normalization Hand Calculation (Quiz Q3)",
      question: "A $2 \\times 2$ feature map enters a Batch Normalization layer with $\\gamma = 0.5$, $\\beta = 1$ (and negligible $\\epsilon \\approx 0$). What is the output $Y_{21}$ corresponding to $X_{21} = 5$ (row 2, col 1)?",
      mathBlock: String.raw`$$X = \begin{bmatrix}1 & 3 \\ 5 & 7\end{bmatrix}, \qquad \gamma = 0.5, \quad \beta = 1$$`,
      options: [
        String.raw`$Y_{21} = 1 + \frac{1}{2\sqrt{5}}$`,
        String.raw`$Y_{21} = 1 - \frac{1}{2\sqrt{5}}$`,
        String.raw`$Y_{21} = \frac{1}{2\sqrt{5}}$`,
        String.raw`$Y_{21} = \frac{5}{\sqrt{5}}$`
      ],
      answer: 0,
      explanation: [
        'Mean: $\\mu = (1 + 3 + 5 + 7) / 4 = 4$. Variance: $\\sigma^2 = (9 + 1 + 1 + 9)/4 = 5 \\implies \\sigma = \\sqrt{5}$.',
        'Normalized value: $\\hat{X}_{21} = (5 - 4)/\\sqrt{5} = 1/\\sqrt{5}$.',
        'Scale & shift: $Y_{21} = 0.5 \\cdot (1/\\sqrt{5}) + 1 = 1 + \\frac{1}{2\\sqrt{5}}$ (**Option A**).'
      ]
    },
    {
      id: "tcnn-q4",
      number: 4,
      source: "official",
      topic: "Conv2d + BatchNorm2d Trainable Parameters (Quiz Q4)",
      question: "Consider the PyTorch block: `Conv2d(3, 64, kernel_size=3, padding=1, bias=False)` → `BatchNorm2d(64)` → `ReLU(inplace=True)`. What is the **total number of trainable parameters** (excluding non-trainable running mean/var buffers)?",
      options: ["1,728", "1,792", "1,856", "1,920"],
      answer: 2,
      explanation: [
        '`Conv2d` (`bias=False`): $3 \\times 64 \\times 3 \\times 3 = 1{,}728$ weights.',
        '`BatchNorm2d(64)`: 1 scale $\\gamma$ and 1 shift $\\beta$ per channel $\\Rightarrow 64 \\times 2 = 128$ trainable parameters. `ReLU` has $0$.',
        'Total = $1{,}728 + 128 = \\mathbf{1{,}856}$ (**Option C**).'
      ]
    },
    {
      id: "tcnn-q5",
      number: 5,
      source: "official",
      topic: "StepLR vs. ReduceLROnPlateau (Quiz Q9)",
      question: "Compare PyTorch's `StepLR(optimizer, step_size=k, gamma=0.1)` and `ReduceLROnPlateau(optimizer, factor=0.1, patience=p)`. Which statement is **most accurate**?",
      options: [
        "`StepLR` monitors validation loss and decays LR after `k` stagnant epochs, while `ReduceLROnPlateau` uses a fixed schedule.",
        "Both `StepLR` and `ReduceLROnPlateau` decay LR on a fixed schedule ignoring metrics.",
        "`ReduceLROnPlateau` monitors validation loss and decays LR only when loss stops improving, while `StepLR` decays LR on a fixed epoch schedule.",
        "`ReduceLROnPlateau` works only for regression tasks, not image classification."
      ],
      answer: 2,
      explanation: [
        '`StepLR` blindly multiplies LR by `gamma` every `step_size` epochs.',
        '`ReduceLROnPlateau` is metric-driven: you pass `scheduler.step(val_loss)` each epoch, and it reduces LR only after `patience` epochs with no improvement (**Option C**).'
      ]
    },
    {
      id: "tcnn-q6",
      number: 6,
      source: "official",
      topic: "Sigmoid Derivative Bottleneck (Slide p. 29 Quick Check)",
      question: "Why can the Sigmoid activation function make a deep CNN difficult to train?",
      options: [
        "Its derivative is always equal to 1.",
        "Small derivatives ($\\le 0.25$, near $0$ in saturation zones) can severely weaken gradients across layers.",
        "Its outputs are unbounded.",
        "It has no derivative."
      ],
      answer: 1,
      explanation: [
        'Sigmoid maps inputs into $(0, 1)$ with derivative $\\sigma\'(x) = \\sigma(x)(1 - \\sigma(x)) \\le 0.25$. Multiplying small numbers across many layers causes **vanishing gradients** (**Option B**).'
      ]
    },
    {
      id: "tcnn-q7",
      number: 7,
      source: "official",
      topic: "Limits of ReLU Alone (Slide p. 29 Quick Check)",
      question: "When extending the CIFAR-10 CNN to 12 convolutional layers (`CNN12`), the network fails to learn (~10% accuracy) **even with ReLU**. What does this demonstrate?",
      options: [
        "ReLU guarantees learning at any depth.",
        "More layers always improve accuracy.",
        "ReLU alone does not guarantee learning — initialization, normalization, skip connections, and LR also matter.",
        "CNNs cannot learn CIFAR-10."
      ],
      answer: 2,
      explanation: [
        'ReLU fixes Sigmoid\'s $\\le 0.25$ derivative cap on the positive branch, but deep networks can still stall from dying ReLUs, Glorot variance decay, uncentered inputs, or excessive LR (**Option C**).'
      ]
    },
    {
      id: "tcnn-q8",
      number: 8,
      source: "extra",
      topic: "Linear Invariance of Z-Score (Slide p. 35)",
      question: "Suppose every pixel of an image dataset is linearly scaled and shifted as $Y = 2.5X + 10$. After applying Z-score standardization $\\tilde{Y} = (Y - \\mu_Y)/\\sigma_Y$, how does $\\tilde{Y}$ compare to $\\tilde{X}$?",
      options: [
        "$\\tilde{Y} = 2.5\\tilde{X} + 10$",
        "$\\tilde{Y} = 2.5\\tilde{X}$",
        "$\\tilde{Y} = \\tilde{X}$ (completely invariant to positive linear shifts and scaling)",
        "$\\tilde{Y} = \\tilde{X} / 2.5$"
      ],
      answer: 2,
      explanation: [
        'Since $\\mu_Y = 2.5\\mu_X + 10$ and $\\sigma_Y = 2.5\\sigma_X$, both the $+10$ offset and the $2.5$ multiplier cancel out exactly: $\\tilde{Y} = \\tilde{X}$!'
      ]
    },
    {
      id: "tcnn-q9",
      number: 9,
      source: "extra",
      topic: "BatchNorm2d Aggregation Scope (Slide p. 43)",
      question: "A `BatchNorm2d(64)` layer receives a 4D feature tensor of shape `(N=16, C=64, H=8, W=8)`. How many scalar values are aggregated to compute the mean $\\mu_c$ and variance $\\sigma_c^2$ for **one single channel $c$**?",
      options: ["16", "64", "1,024", "65,536"],
      answer: 2,
      explanation: [
        '`BatchNorm2d` normalizes each channel independently across the batch AND all spatial locations: $m = N \\times H \\times W = 16 \\times 8 \\times 8 = 1{,}024$ values per channel!'
      ]
    },
    {
      id: "tcnn-q10",
      number: 10,
      source: "extra",
      topic: "Conv Bias Redundancy Before BatchNorm",
      question: "Why is it standard practice to set `bias=False` in `nn.Conv2d` when it is immediately followed by `nn.BatchNorm2d`?",
      options: [
        "PyTorch throws an error if `bias=True` before BatchNorm.",
        "Adding a constant bias per channel is cancelled during BatchNorm's mean subtraction $(X - \\mu_B)$, and BN's learnable $\\beta$ already provides shifting.",
        "Biases cannot be trained with Adam.",
        "BatchNorm removes the channel dimension."
      ],
      answer: 1,
      explanation: [
        'For any constant channel bias $b$, $(X + b) - \\text{mean}(X + b) = X - \\mu_B$, so $b$ has zero mathematical effect on the output; BN\'s $\\beta$ replaces it cleanly.'
      ]
    },
    {
      id: "tcnn-q11",
      number: 11,
      source: "extra",
      topic: "Kaiming He Weight Scale (Reading p. 15)",
      question: "Consider `nn.Conv2d(in_channels=64, out_channels=128, kernel_size=3)` using Kaiming He normal initialization ($W \\sim \\mathcal{N}(0, 2/n_{\\text{in}})$). What is `fan_in` ($n_{\\text{in}}$) and the approximate standard deviation $\\sigma_w$?",
      options: [
        "$n_{\\text{in}} = 64$, $\\sigma_w \\approx 0.177$",
        "$n_{\\text{in}} = 576$, $\\sigma_w \\approx 0.059$",
        "$n_{\\text{in}} = 1{,}152$, $\\sigma_w \\approx 0.042$",
        "$n_{\\text{in}} = 9$, $\\sigma_w \\approx 0.471$"
      ],
      answer: 1,
      explanation: [
        'For a 2D convolution, $n_{\\text{in}} = C_{\\text{in}} \\times K_H \\times K_W = 64 \\times 3 \\times 3 = 576$.',
        'Thus $\\sigma_w = \\sqrt{2 / 576} \\approx 0.0589 \\approx 0.059$ (**Option B**).'
      ]
    },
    {
      id: "tcnn-q12",
      number: 12,
      source: "extra",
      topic: "Properties of SiLU / Swish Activation",
      question: "Which combination of properties accurately describes $\\text{SiLU}(x) = x \\cdot \\sigma(x)$ compared to $\\text{ReLU}(x)$?",
      options: [
        "Piecewise linear, strictly positive, zero gradient for all $x < 0$.",
        "Smooth everywhere (including $x=0$), self-gating, and non-monotonic with a shallow negative dip around $(-1.28, -0.28)$.",
        "Bounded strictly inside $(0, 1)$ like Sigmoid.",
        "Has trainable parameters per neuron."
      ],
      answer: 1,
      explanation: [
        'SiLU is parameter-free, infinitely differentiable (smooth), self-gated by $\\sigma(x)$, and non-monotonic—allowing small negative inputs to still propagate non-zero gradients (**Option B**).'
      ]
    },
    {
      id: "tcnn-q13",
      number: 13,
      source: "extra",
      topic: "Skip Connection Dimension Matching",
      question: "In a `ResBlock`, the main branch transforms input `(N, 64, 16, 16)` through three $3\\times 3$ `padding=1` convolutions and `MaxPool2d(2, 2)` to output `(N, 128, 8, 8)`. Why can't you write `return self.body(x) + x` directly?",
      options: [
        "PyTorch does not support `+` on 4D tensors.",
        "The tensor shapes `(N, 128, 8, 8)` and `(N, 64, 16, 16)` do not match; you need a projection shortcut (e.g., `Conv2d(64, 128, kernel_size=3, stride=2, padding=1)`) first.",
        "MaxPool2d removes gradients from `x`.",
        "ReLU must be applied before every addition."
      ],
      answer: 1,
      explanation: [
        'Element-wise addition requires identical `(C, H, W)` shapes. A stride-2 projection convolution maps `(N, 64, 16, 16) → (N, 128, 8, 8)` cleanly so both branches can be added (**Option B**).'
      ]
    },
    {
      id: "tcnn-q14",
      number: 14,
      source: "extra",
      topic: "BatchNorm Behavior at Inference Time",
      question: "You forget to call `model.eval()` before testing a CNN with `BatchNorm2d` on a single test image (`batch_size = 1`). What goes wrong?",
      options: [
        "Nothing — BatchNorm behaves identically in train and eval modes.",
        "BatchNorm computes noisy mean/variance from that single test image instead of using its saved training `running_mean` and `running_var`, degrading predictions.",
        "PyTorch deletes the trained weights.",
        "The model runs backpropagation on the test image."
      ],
      answer: 1,
      explanation: [
        'In `train` mode, `BatchNorm2d` normalizes using the current batch\'s statistics (and updates running buffers!). Calling `model.eval()` switches BN to frozen training running statistics for reliable, deterministic inference (**Option B**).'
      ]
    }
  ]
});
