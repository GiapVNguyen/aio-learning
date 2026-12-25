// ============================================================================
// Module 5 · Lesson: From MLP to CNN (Session 21.10)
// Sources: [Preclass] From MLP to CNN.pdf, [Slide_v4]-From MLP to CNN.pdf,
//          [Reading_v2]-From-MLP2CNNs.pdf, [Quiz_Solution_v3]-Introduction-to-CNNs.pdf
// Language: Academic English with Vietnamese technical terms in quotes ("...")
// ============================================================================

window.AIO_REGISTER_LESSON("module5", {
  id: "m5-mlp-to-cnn",
  date: "21.10",
  moduleLabel: "Computer Vision & CNN Foundations",
  title: "From MLP to CNN",
  subtitleVi: "Từ mạng nơ-ron đa tầng đến mạng tích chập",
  summary:
    'Why standard Multi-Layer Perceptrons (MLPs) struggle on natural images like CIFAR-10, and how Convolutional Neural Networks ("mạng nơ-ron tích chập") exploit spatial locality ("tính cục bộ không gian"), parameter sharing ("chia sẻ tham số"), Stride, Padding, and Pooling to build scalable visual representations.',
  sources: [
    "Pre-class (MLP to CNN)",
    "Slide v4 (Dr. Quang-Vinh Dinh)",
    "Reading v2 (Step-by-Step CNNs)",
    "Quiz Solution v3 (10 Official Qs + 4 AI Extra)"
  ],

  // ==========================================================================
  // TAB 1: CORE LECTURE
  // ==========================================================================
  lectureSections: [
    {
      icon: "⚠️",
      title: "1. Why MLPs Struggle on Image Data (MLP Limitations)",
      blocks: [
        {
          type: "p",
          text: 'A Multi-Layer Perceptron (MLP) composed of Fully Connected layers ("lớp kết nối đầy đủ") can classify simple centered grayscale images such as **Fashion-MNIST** ($28 \\times 28$, 1 channel, 784 inputs), reaching roughly **~89% test accuracy** using ReLU, Kaiming He initialization ("khởi tạo trọng số He"), and Adam ($\\text{lr} = 10^{-4}$).'
        },
        {
          type: "p",
          text: 'However, when applied to natural RGB color images like **CIFAR-10** ($32 \\times 32 \\times 3 = 3,072$ input values), an MLP hits a hard ceiling around **~53% test accuracy**. Even worse, stacking deeper hidden layers (2 or 3 hidden layers of 256 nodes) fails to help and can degrade performance to **~52%**.'
        },
        {
          type: "callout",
          variant: "warn",
          title: 'Two Fundamental Flaws of MLPs on Images',
          text: '1) **Loss of Spatial Structure ("mất cấu trúc không gian"):** Flattening ("duỗi phẳng") a 2D/3D image grid into a 1D vector destroys neighborhood relationships between adjacent pixels (edges, corners, eyes next to nose). 2) **Parameter Explosion ("bùng nổ tham số"):** Connecting every input pixel to every hidden neuron creates millions of weights (e.g., a $200 \\times 200 \\times 3$ image into 1,000 hidden units requires $120,000,000$ weights!), causing heavy computation and severe overfitting ("quá khớp").'
        },
        {
          type: "table",
          caption: "Empirical Benchmark from Lecture Slides (ReLU + He Init + Adam)",
          headers: ["Experiment", "Dataset & Input", "Architecture", "Test Accuracy", "Key Takeaway"],
          rows: [
            ["Case 1 (MLP)", "Fashion-MNIST (1×28×28)", "784 → 256 → 10 (1 hidden)", "~89%", "Reasonable on simple, centered grayscale shapes"],
            ["Case 2 (MLP)", "CIFAR-10 (3×32×32)", "3072 → 256 → 10 (1 hidden)", "~53%", "Poor on complex backgrounds & color objects"],
            ["Case 3 (MLP)", "CIFAR-10 (3×32×32)", "3072 → 256 → 256 → 10 (2 hidden)", "~53%", "Adding depth does NOT recover spatial cues"],
            ["Case 4 (MLP)", "CIFAR-10 (3×32×32)", "3072 → 256 → 256 → 256 → 10 (3 hidden)", "~52%", "More FC layers worsen overfitting"],
            ["Simple CNN", "CIFAR-10 (3×32×32)", "4 Conv(7×7) [32→64→128→256] → FC(128) → 10", "~69%", "Huge +16% jump over MLP even without pooling!"]
          ]
        }
      ]
    },
    {
      icon: "🔍",
      title: "2. The Convolutional Layer: Local Connectivity & Parameter Sharing",
      blocks: [
        {
          type: "p",
          text: 'Instead of connecting every neuron globally to the entire image, a Convolutional Layer ("lớp tích chập") slides a small learnable weight matrix called a **Kernel** or **Filter** ("nhân tích chập / bộ lọc") across local regions ("vùng cục bộ") of the image.'
        },
        {
          type: "p",
          text: 'At each position, the kernel performs an element-wise multiplication and summation ("tích vô hướng cục bộ") plus a scalar bias $b$ to produce one value in the output **Feature Map** ("bản đồ đặc trưng"). In deep learning libraries (PyTorch/TensorFlow), this operation is technically Cross-Correlation ("tương quan chéo")—sliding the kernel without flipping it—because weights are learned from data anyway.'
        },
        {
          type: "list",
          items: [
            '**Local Connectivity ("kết nối cục bộ"):** Each output unit only inspects a small local receptive field ("trường tiếp nhận cục bộ"), preserving 2D geometry.',
            '**Parameter Sharing ("chia sẻ tham số"):** The exact same kernel weights are reused across every spatial location. A vertical-edge detector learned at the top-left automatically detects vertical edges anywhere in the image.',
            '**Massive Parameter Reduction (Slide Example):** On a $3 \\times 3$ input, 1 MLP hidden neuron requires $9 + 1 = 10$ parameters (and 2 neurons require $20$). A $2 \\times 2$ CNN kernel requires only $4 + 1 = 5$ parameters (and 2 kernels require $10$) while producing full $2 \\times 2$ spatial feature maps!'
          ]
        },
        {
          type: "callout",
          title: 'Convolution vs. Linear Logits — Similar Math, Different Scope',
          text: 'Both compute a weighted sum plus bias ($\\sum w_i x_i + b$). However, a **Linear/FC logit** operates globally over the entire flattened vector to produce a single class score, whereas **Convolution** applies the same small weight template repeatedly over local patches to preserve 2D spatial layout.'
        }
      ]
    },
    {
      icon: "🎨",
      title: "3. Multi-Channel Convolution (RGB) & Stacking Layers",
      blocks: [
        {
          type: "p",
          text: 'Real-world images have depth $C_{\\text{in}} = 3$ (Red, Green, Blue), and intermediate feature volumes have dozens or hundreds of channels. A golden structural rule governs every 2D convolutional layer:'
        },
        {
          type: "callout",
          variant: "success",
          title: 'Golden Rule of Channel Depth',
          text: '**Number of input channels ($C_{\\text{in}}$) MUST equal the depth of every kernel.** A single 3D kernel of shape $(C_{\\text{in}}, K_H, K_W)$ convolves each channel slice simultaneously, sums the results across all $C_{\\text{in}}$ channels, adds 1 scalar bias, and outputs **1 single 2D Feature Map**. Therefore, using $C_{\\text{out}}$ distinct kernels produces $C_{\\text{out}}$ output feature maps.'
        },
        {
          type: "list",
          items: [
            '**Cross-Channel Correlations ("tương quan chéo kênh"):** Summing $X_R + X_G + X_B + b$ lets a single filter detect color-specific patterns (e.g., a red object against a blue sky).',
            '**Why Multiple Kernels?** One kernel extracts only one pattern (e.g., horizontal edges). Using many kernels (e.g., $32 \\to 64 \\to 128 \\to 256$) builds a rich hierarchy: low-level edges $\\to$ textures/parts $\\to$ semantic object concepts.',
            '**Non-Linearity ("tính phi tuyến"):** Every Conv layer must be paired with an activation function like **ReLU** ($\\max(0, x)$). Without activation, stacking linear convolutions collapses mathematically into a single linear transformation!'
          ]
        },
        {
          type: "pipeline",
          steps: [
            { kind: "fe", stage: "Input", title: "RGB Image", shape: "(3, 32, 32)" },
            { kind: "fe", stage: "Conv 1 + ReLU", title: "4 kernels (3,5,5)", shape: "(4, 28, 28)" },
            { kind: "fe", stage: "Conv 2 + ReLU", title: "5 kernels (4,7,7)", shape: "(5, 22, 22)" },
            { kind: "fe", stage: "Conv 3 + ReLU", title: "6 kernels (5,5,5)", shape: "(6, 18, 18)" }
          ]
        }
      ]
    },
    {
      icon: "📏",
      title: "4. Stride & Padding — Controlling Spatial Dimensions",
      blocks: [
        {
          type: "p",
          text: '**Stride ("bước trượt") $S$** controls how many pixels the kernel jumps at each step. $S = 1$ slides pixel-by-pixel for dense feature extraction; $S = 2$ halves spatial width and height, performing learnable downsampling ("giảm mẫu có học"). Stride can also be asymmetric $(S_H, S_W)$ for non-square sampling.'
        },
        {
          type: "p",
          text: '**Padding ("đệm biên") $P$** adds a border of pixels (usually zeros — **Zero-Padding**) around the input. Without padding, every convolution shrinks the feature map and under-uses border/corner pixels.'
        },
        {
          type: "list",
          items: [
            '**Valid Padding ($P = 0$):** No border added; output shrinks after every layer. Example: $32 \\to 30 \\to 28$ with $3 \\times 3$ kernels.',
            '**Same Padding ($P = \\lfloor K/2 \\rfloor$ when $S = 1$):** Preserves exact spatial resolution ($H_{\\text{out}} = H_{\\text{in}}$), enabling very deep networks without premature spatial collapse.'
          ]
        }
      ]
    },
    {
      icon: "📉",
      title: "5. Pooling & Downsampling Strategies",
      blocks: [
        {
          type: "p",
          text: 'Pooling ("gộp đặc trưng") progressively reduces spatial dimensions $(H, W)$ while keeping the channel depth $C$ unchanged. It has **zero learnable parameters**, cuts memory/compute, mitigates overfitting, and grants local **Translation Invariance ("bất biến tịnh tiến cục bộ")** — small shifts of an object do not drastically alter the pooled activation.'
        },
        {
          type: "table",
          caption: "Comparison of Downsampling Methods in CNNs",
          headers: ["Method", "Mechanism", "Learnable Params?", "Strengths & Typical Placement"],
          rows: [
            ["Max Pooling", 'Takes maximum value in each $k \\times k$ window', "No (0)", 'Preserves the sharpest/most salient activations ("đặc trưng nổi bật nhất" — strong edges, bright spots); standard in early & middle CNN blocks.'],
            ["Average Pooling", 'Takes arithmetic mean of each $k \\times k$ window', "No (0)", 'Smooths activations and retains background context; commonly used near the end as Global Average Pooling ("gộp trung bình toàn cục").'],
            ["Strided Convolution", 'Uses `nn.Conv2d(..., stride=2)` directly', "Yes", 'Learns optimal downsampling weights end-to-end; widely used in modern ResNet/ConvNeXt blocks.'],
            ["Interpolation", 'Bilinear / Nearest resizing of feature map', "No (0)", 'Smooth spatial resizing; used more in segmentation or explicit multi-scale resizing than standard classifiers.']
          ]
        }
      ]
    },
    {
      icon: "🏗️",
      title: "6. Standard End-to-End CNN Architecture",
      blocks: [
        {
          type: "p",
          text: 'A classic CNN splits cleanly into two cooperative stages trained jointly via backpropagation ("lan truyền ngược"): **Feature Extraction ("trích xuất đặc trưng")** and **Classification ("phân loại")**.'
        },
        {
          type: "pipeline",
          steps: [
            { kind: "fe", stage: "Stage 1 · Extract", title: "Conv + ReLU", shape: "(C, H, W)" },
            { kind: "fe", stage: "Stage 2 · Extract", title: "Pooling (2×2)", shape: "(C, H/2, W/2)" },
            { kind: "cls", stage: "Stage 3 · Bridge", title: "Flatten", shape: "(C·H'·W',)" },
            { kind: "cls", stage: "Stage 4 · Classify", title: "Fully Connected", shape: "(Hidden → K)" },
            { kind: "cls", stage: "Stage 5 · Prob", title: "Softmax", shape: "K classes" }
          ]
        },
        {
          type: "callout",
          variant: "success",
          title: "Why Spatial Size Shrinks While Channels Grow",
          text: 'As data flows deeper (e.g., `(1,28,28) → (32,26,26) → (64,12,12) → (128,10,10) → (256,4,4) → (512,2,2)`), spatial grids shrink because fine pixel coordinates matter less at high semantic levels, while the number of channels grows to represent hundreds of abstract object patterns.'
        }
      ]
    },
    {
      icon: "✨",
      title: "7. Advanced Insight: Replacing Fully Connected Layers with 1×1 Convolution",
      blocks: [
        {
          type: "p",
          text: 'As shown in Slides 73–76, a Fully Connected layer mapping a 6-element vector to 3 outputs uses $6 \\times 3 + 3 = 21$ parameters. If we reshape that vector as a $(6, 1, 1)$ feature map and apply **3 kernels of size $(1, 1)$**, we get the **exact same mathematical operation** and the exact same **21 parameters**!'
        },
        {
          type: "p",
          text: 'Extending this idea, a final `(64, 7, 7)` feature map can be mapped to `(128, 1, 1)` via a `7×7` Conv and then to `(10, 1, 1)` via a `1×1` Conv—eliminating `Flatten` and `nn.Linear` completely to create a **Fully Convolutional Network ("mạng tích chập hoàn toàn")** that accepts variable input image sizes.'
        }
      ]
    }
  ],

  // ==========================================================================
  // TAB 2: MATH & FORMULAS
  // ==========================================================================
  formulas: [
    {
      title: "2D Multi-Channel Convolution (Cross-Correlation)",
      category: "Core Operation",
      latex: String.raw`$$O(m, i, j) = b_m + \sum_{c=1}^{C_{\text{in}}} \sum_{u=0}^{K_H - 1} \sum_{v=0}^{K_W - 1} I(c,\; i \cdot S_H + u,\; j \cdot S_W + v) \cdot K(m, c, u, v)$$`,
      intuition:
        'Each output pixel at $(i, j)$ in output channel $m$ is a local dot product ("tích vô hướng cục bộ") summed across all $C_{\\text{in}}$ input channels plus one bias $b_m$.',
      symbols: [
        '$I$: Input tensor ("ten-xơ đầu vào") of shape $(C_{\\text{in}}, H_{\\text{in}}, W_{\\text{in}})$ (after padding if $P > 0$).',
        '$K(m, c, u, v)$: Weight of the $m$-th kernel at channel $c$ and spatial offset $(u, v)$.',
        '$b_m$: Learnable scalar bias ("hệ số điều chỉnh") for output channel $m$.',
        '$S_H, S_W$: Vertical and horizontal strides ("bước trượt").'
      ],
      workedExample: {
        title: "Slide pp. 26–29 — 5×5 Input Convolved with 3×3 Kernel (Bias = 0)",
        steps: [
          String.raw`Top-left $3 \times 3$ patch of Data $D$: $\begin{bmatrix}0 & 0 & 1 \\ 1 & 2 & 2 \\ 0 & 2 & 0\end{bmatrix}$ and Kernel $K = \begin{bmatrix}0.0 & 0.1 & -0.1 \\ -0.2 & 0.0 & 0.1 \\ 0.0 & 0.0 & 0.1\end{bmatrix}$.`,
          String.raw`$m_1 = (0)(0.0) + (0)(0.1) + (1)(-0.1) + (1)(-0.2) + (2)(0.0) + (2)(0.1) + (0)(0.0) + (2)(0.0) + (0)(0.1) = -0.1 - 0.2 + 0.2 = -0.1$.`,
          String.raw`With $S = 1, P = 0$: output has size $3 \times 3$. With $S = 2, P = 0$: kernel jumps 2 cells at a time, yielding a $2 \times 2$ output $\begin{bmatrix}-0.1 & -0.1 \\ 0.0 & 0.3\end{bmatrix}$.`
        ]
      }
    },
    {
      title: "Output Feature Map Spatial Dimension Formula",
      category: "Shape Arithmetic",
      latex: String.raw`$$H_{\text{out}} = \left\lfloor \frac{H_{\text{in}} - K_H + 2P_H}{S_H} \right\rfloor + 1, \qquad W_{\text{out}} = \left\lfloor \frac{W_{\text{in}} - K_W + 2P_W}{S_W} \right\rfloor + 1$$`,
      intuition:
        'Use this exact formula (with floor $\\lfloor \\cdot \\rfloor$, "làm tròn xuống") for both Conv2d and Pooling layers to predict tensor shapes before writing a single line of PyTorch!',
      symbols: [
        '$H_{\\text{in}}, W_{\\text{in}}$: Input height and width.',
        '$K_H, K_W$: Kernel (or pooling window) height and width.',
        '$P_H, P_W$: Zero-padding added to each side (hence $2P$ total along an axis).',
        '$S_H, S_W$: Stride step size. When $S=1$, choosing $P = (K-1)/2$ for odd $K$ gives **Same Padding** ($H_{\\text{out}} = H_{\\text{in}}$).'
      ],
      workedExample: {
        title: "Quiz Q9 — Tracing Spatial Shape on CIFAR-10 (32×32) with Padding = 0",
        steps: [
          'Conv1 ($3\\times 3, S=1, P=0$): $(32 - 3)/1 + 1 = 30$.',
          'Conv2 ($3\\times 3, S=1, P=0$): $(30 - 3)/1 + 1 = 28$.',
          'MaxPool1 ($2\\times 2, S=2, P=0$): $(28 - 2)/2 + 1 = 14$.',
          'Conv3 ($3\\times 3, P=0$): $14 \\to 12$; Conv4 ($3\\times 3, P=0$): $12 \\to 10$.',
          'MaxPool2 ($2\\times 2, S=2$): $(10 - 2)/2 + 1 = 5$. With 256 channels, Flatten produces $256 \\times 5 \\times 5 = 6,400$ features!'
        ]
      }
    },
    {
      title: "Learnable Parameter Count (Conv2d vs. Linear)",
      category: "Model Complexity",
      latex: String.raw`$$\text{Params}_{\text{Conv2d}} = C_{\text{out}} \times \left(C_{\text{in}} \cdot K_H \cdot K_W + \mathbb{1}_{\text{bias}}\right), \qquad \text{Params}_{\text{Linear}} = N_{\text{out}} \times \left(N_{\text{in}} + \mathbb{1}_{\text{bias}}\right)$$`,
      intuition:
        'Notice that **input spatial resolution $(H, W)$ does NOT appear** in $\\text{Params}_{\\text{Conv2d}}$! A convolutional layer has the exact same parameter count whether the image is $32 \\times 32$ or $512 \\times 512$. In contrast, the first Linear layer after Flatten often dominates total model parameters!',
      symbols: [
        '$C_{\\text{in}}, C_{\\text{out}}$: Input channels and output channels (number of kernels).',
        '$\\mathbb{1}_{\\text{bias}}$: Equal to $1$ if `bias=True` (PyTorch default), or $0$ if `bias=False`.',
        'Pooling (`MaxPool2d`, `AvgPool2d`), `ReLU`, and `Flatten` always have **0 learnable parameters**.'
      ],
      workedExample: {
        title: "Quiz Q7 — Complete Parameter Count of the CIFAR-10 Baseline CNN",
        steps: [
          'Conv1 ($3 \\to 32, 3\\times 3$): $32 \\times (3 \\cdot 9 + 1) = 896$.',
          'Conv2 ($32 \\to 64, 3\\times 3$): $64 \\times (32 \\cdot 9 + 1) = 18,496$.',
          'Conv3 ($64 \\to 128, 3\\times 3$): $128 \\times (64 \\cdot 9 + 1) = 73,856$.',
          'Conv4 ($128 \\to 256, 3\\times 3$): $256 \\times (128 \\cdot 9 + 1) = 295,168$. (Subtotal Conv = **388,416**).',
          'Linear1 ($256 \\cdot 8 \\cdot 8 = 16,384 \\to 256$): $256 \\times (16,384 + 1) = 4,194,560$ (~91.5% of the entire model!).',
          'Linear2 ($256 \\to 10$): $10 \\times (256 + 1) = 2,570$. **Grand Total = $388,416 + 4,194,560 + 2,570 = 4,585,546$.**'
        ]
      }
    },
    {
      title: "Max Pooling vs. Average Pooling",
      category: "Downsampling",
      latex: String.raw`$$Z_{\max}(i, j) = \max_{(u,v) \in \mathcal{R}_{i,j}} X(u, v), \qquad Z_{\text{avg}}(i, j) = \frac{1}{|\mathcal{R}_{i,j}|} \sum_{(u,v) \in \mathcal{R}_{i,j}} X(u, v)$$`,
      intuition:
        'Max Pooling acts as a **salient feature detector** (keeps the strongest activation in region $\\mathcal{R}_{i,j}$), whereas Average Pooling acts as a **spatial smoother** (averages all activations in $\\mathcal{R}_{i,j}$).',
      symbols: [
        '$\\mathcal{R}_{i,j}$: The $K_H \\times K_W$ receptive window for output position $(i, j)$.',
        '$|\\mathcal{R}_{i,j}| = K_H \\cdot K_W$: Number of elements inside the pooling window (e.g., $4$ for $2 \\times 2$).'
      ],
      workedExample: {
        title: "Quiz Q5 — 2×2 Pooling (Stride = 2) on a 4×4 Feature Map",
        steps: [
          String.raw`Top-left window $\begin{bmatrix}1 & 3 \\ 4 & 2\end{bmatrix}$: $\max = 4.00$, $\text{avg} = (1+3+4+2)/4 = 2.50$.`,
          String.raw`Top-right window $\begin{bmatrix}2 & 0 \\ 1 & 5\end{bmatrix}$: $\max = 5.00$, $\text{avg} = (2+0+1+5)/4 = 2.00$.`,
          String.raw`Bottom-left $\begin{bmatrix}0 & 1 \\ 2 & 4\end{bmatrix}$: $\max = 4.00, \text{avg} = 1.75$. Bottom-right $\begin{bmatrix}3 & 2 \\ 2 & 1\end{bmatrix}$: $\max = 3.00, \text{avg} = 2.00$.`
        ]
      }
    },
    {
      title: "End-to-End Mini-CNN Forward Pass (Reading v2 Walkthrough)",
      category: "Full Hand Calculation",
      latex: String.raw`$$X_{(4\times 4)} \xrightarrow{\text{Conv}(3\times 3,\, P=1,\, S=1,\, b=1)} O_{(4\times 4)} \xrightarrow{\text{ReLU}} A_{(4\times 4)} \xrightarrow{\text{MaxPool}(2\times 2,\, S=2)} P_{(2\times 2)} \xrightarrow{\text{Flatten}} \mathbf{v}_{(4)} \xrightarrow{\text{FC}} \hat{s}$$`,
      intuition:
        'Tracing a tiny $4 \\times 4$ image all the way to a single output score demystifies the CNN "black box".',
      workedExample: {
        title: "Reading v2 Section IX — Exact Numbers",
        steps: [
          String.raw`Given $X = \begin{bmatrix}2&0&1&2\\1&2&0&1\\0&1&2&0\\1&0&1&1\end{bmatrix}$ and X-shaped kernel $K = \begin{bmatrix}1&0&1\\0&1&0\\1&0&1\end{bmatrix}, b = 1$.`,
          String.raw`After zero-padding ($P=1 \Rightarrow 6\times 6$) and convolving ($S=1$), we obtain Feature Map $O = \begin{bmatrix}5&2&5&3\\3&8&4&5\\3&5&7&2\\3&3&3&4\end{bmatrix}$. Since all entries are $> 0$, ReLU leaves $O$ unchanged.`,
          String.raw`Non-overlapping $2\times 2$ MaxPool ($S=2$) yields $P = \begin{bmatrix}8 & 5 \\ 5 & 7\end{bmatrix}$, which flattens to $\mathbf{v} = [8, 5, 5, 7]$.`,
          String.raw`With $W_{\text{fc}} = [0.5, -1, 0, 1]$ and $b_{\text{fc}} = 0.5$: $\text{Score} = 8(0.5) + 5(-1) + 5(0) + 7(1) + 0.5 = 4 - 5 + 0 + 7 + 0.5 = \mathbf{6.5}$.`
        ]
      }
    }
  ],

  // ==========================================================================
  // TAB 3: BILINGUAL GLOSSARY & 3D FLASHCARDS
  // ==========================================================================
  glossary: [
    {
      term: "Spatial Structure",
      vi: "Cấu trúc không gian",
      category: "Motivation",
      definition: "The 2D/3D geometric arrangement and neighborhood relationships among pixels in an image (e.g., adjacent pixels forming edges or object parts).",
      example: "Flattening a 28×28 image into a 784-element vector destroys its spatial structure."
    },
    {
      term: "Parameter Sharing",
      vi: "Chia sẻ tham số",
      category: "Core CNN",
      definition: "Using the exact same kernel weights across every spatial location of an input feature map, drastically reducing parameters and enabling pattern reuse.",
      example: "A 3×3 kernel has only 9 weights whether the image is 32×32 or 1024×1024."
    },
    {
      term: "Local Connectivity",
      vi: "Kết nối cục bộ",
      category: "Core CNN",
      definition: "Connecting each output neuron only to a small local spatial patch of the input instead of every pixel globally.",
      example: "Unlike an MLP hidden neuron connected to all 3,072 pixels of CIFAR-10, a 3×3 Conv kernel connects to only 3×3×3 = 27 local values."
    },
    {
      term: "Kernel / Filter",
      vi: "Nhân tích chập / Bộ lọc",
      category: "Core CNN",
      definition: "A small learnable tensor of shape (C_in, K_H, K_W) that slides across the input to detect a specific visual feature such as an edge, corner, or texture.",
      example: "Applying 64 kernels of size 3×3 produces 64 distinct feature maps."
    },
    {
      term: "Feature Map",
      vi: "Bản đồ đặc trưng",
      category: "Core CNN",
      definition: "The 2D activation grid produced by convolving one kernel over an input tensor, highlighting where that kernel's target pattern occurs.",
      example: "Convolving a (3, 32, 32) image with 4 kernels of (3, 5, 5) yields 4 feature maps of shape (4, 28, 28)."
    },
    {
      term: "Cross-Correlation",
      vi: "Tương quan chéo",
      category: "Math",
      definition: "Sliding a kernel directly over an input without flipping it 180°; deep learning frameworks implement cross-correlation under the name 'convolution'.",
      example: "PyTorch's nn.Conv2d computes cross-correlation because kernel weights are learned from scratch."
    },
    {
      term: "Stride",
      vi: "Bước trượt",
      category: "Hyperparameter",
      definition: "The number of pixels a kernel or pooling window shifts along height and width between successive applications.",
      example: "Stride = 2 halves the output height and width, performing learnable downsampling."
    },
    {
      term: "Zero-Padding (Valid vs. Same)",
      vi: "Đệm biên bằng 0 (Không đệm vs. Giữ nguyên kích thước)",
      category: "Hyperparameter",
      definition: "Adding zeros around the input border before convolution to prevent spatial shrinkage and preserve edge information.",
      example: "For a 3×3 kernel with stride = 1, padding = 1 ('same') preserves a 32×32 resolution."
    },
    {
      term: "Receptive Field",
      vi: "Trường tiếp nhận",
      category: "Architecture",
      definition: "The spatial region in the original input image that influences the value of a specific activation unit in a deeper layer.",
      example: "Stacking two 3×3 convolutions expands the effective receptive field to 5×5."
    },
    {
      term: "Max Pooling",
      vi: "Gộp cực đại",
      category: "Pooling",
      definition: "A parameter-free downsampling layer that outputs the maximum value within each local window, retaining the strongest detected feature.",
      example: "nn.MaxPool2d(2, 2) reduces a (64, 32, 32) tensor to (64, 16, 16)."
    },
    {
      term: "Average Pooling",
      vi: "Gộp trung bình",
      category: "Pooling",
      definition: "A parameter-free downsampling layer that computes the mean of each local window, smoothing activations and preserving overall background intensity.",
      example: "Global Average Pooling collapses each (C, H, W) feature map into a single average per channel."
    },
    {
      term: "Translation Invariance",
      vi: "Bất biến tịnh tiến",
      category: "Property",
      definition: "The property that small spatial shifts of an object in the input image produce nearly identical high-level representations or class predictions.",
      example: "Max pooling makes a CNN tolerant to a 1-pixel shift of a detected edge."
    },
    {
      term: "Cross-Channel Correlation",
      vi: "Tương quan chéo kênh",
      category: "Multi-Channel",
      definition: "Joint feature interactions learned across multiple input channels (e.g., combining Red, Green, and Blue cues simultaneously inside one kernel).",
      example: "A 3-channel kernel can fire strongly on yellow shapes (high Red + Green, low Blue)."
    },
    {
      term: "Flatten Layer",
      vi: "Lớp duỗi phẳng",
      category: "Architecture",
      definition: "A reshape bridge that converts a 3D feature volume (C, H, W) into a 1D feature vector of length C·H·W before Fully Connected classification layers.",
      example: "Flattening a (256, 8, 8) tensor yields a vector of 16,384 elements."
    },
    {
      term: "Kaiming He Initialization",
      vi: "Khởi tạo trọng số Kaiming He",
      category: "Training",
      definition: "A weight initialization scheme scaled by Var(W) = 2 / fan_in designed specifically to preserve signal variance through ReLU activations (which zero out half the distribution).",
      example: "nn.init.kaiming_uniform_(layer.weight, nonlinearity='relu')"
    },
    {
      term: "1×1 Convolution",
      vi: "Tích chập 1×1 (tích chập điểm)",
      category: "Advanced",
      definition: "A convolution with kernel size 1×1 that linearly mixes information across channels at each spatial location — mathematically identical to a Fully Connected layer applied per pixel.",
      example: "Convolving a (6, 1, 1) tensor with three (1, 1) kernels equals a Linear(6, 3) layer with 21 parameters."
    }
  ],

  // ==========================================================================
  // TAB 4: CODE & PYTORCH
  // ==========================================================================
  codeExamples: [
    {
      title: "1. Verifying 2D Convolution & Asymmetric Stride in PyTorch (Reading v2)",
      lang: "python",
      code: `import torch                                              # Core PyTorch tensor ("ten-xơ") library
import torch.nn as nn                                       # Neural network layers & modules ("mô-đun mạng nơ-ron")

# --- Part 1: Manual 3x3 input & 2x2 kernel verification (no bias) ---
input_img = torch.tensor([[[[1., 2., 3.],                   # Row 0 of 3x3 grayscale image
                            [4., 5., 6.],                   # Row 1 of 3x3 grayscale image
                            [7., 8., 9.]]]])                # Row 2 -> 4D shape: (N=1, C=1, H=3, W=3)

conv = nn.Conv2d(                                           # Create a 2D Convolutional layer ("lớp tích chập 2D")
    in_channels=1,                                          # Input depth C_in = 1 (grayscale)
    out_channels=1,                                         # Number of kernels C_out = 1 (outputs 1 feature map)
    kernel_size=2,                                          # Spatial filter size 2x2 ("kích thước nhân lọc")
    bias=False                                              # Disable bias term b to match hand calculation
)
conv.weight.data = torch.tensor([[[[1., 0.],                # Manually overwrite kernel row 0 (shape: 1,1,2,2)
                                   [0., 1.]]]])             # Manually overwrite kernel row 1 (diagonal detector)
out = conv(input_img)                                       # Forward pass ("lan truyền thuận"): slide kernel over input
print("Manual Conv Output:\\n", out)                        # Prints [[[[ 6.,  8.], [12., 14.]]]] (e.g., 1*1 + 5*1 = 6)

# --- Part 2: Asymmetric stride=(S_H=1, S_W=2) on a 6x6 image ---
x = torch.randn(1, 1, 6, 6)                                 # Random normal tensor ("ten-xơ ngẫu nhiên") of shape (1,1,6,6)
conv_asym = nn.Conv2d(                                      # Conv2d with different vertical & horizontal strides
    in_channels=1,                                          # 1 input channel
    out_channels=1,                                         # 1 output feature map
    kernel_size=3,                                          # 3x3 sliding window
    stride=(1, 2)                                           # Jump 1 row down (S_H=1), 2 cols right (S_W=2)
)
print("Asymmetric Stride Output Shape:", conv_asym(x).shape)# H_out=(6-3)/1+1=4, W_out=floor((6-3)/2)+1=2 -> [1, 1, 4, 2]`,
      explanation:
        'PyTorch uses NCHW tensor layout (`Batch, Channels, Height, Width`). Notice that `nn.Conv2d` automatically sets each kernel\'s depth equal to `in_channels`.'
    },
    {
      title: "2. Multi-Channel RGB Convolution Stack + ReLU (Slides 36–38)",
      lang: "python",
      code: `import torch                                              # Core PyTorch library
import torch.nn as nn                                       # Neural network building blocks

x = torch.randn(1, 3, 32, 32)                               # 1 RGB color image: (Batch=1, C=3, H=32, W=32)

feature_stack = nn.Sequential(                              # Chain layers sequentially ("xếp chồng tuần tự")
    nn.Conv2d(in_channels=3, out_channels=4, kernel_size=5),# 4 kernels of shape (3,5,5) -> output (1, 4, 28, 28)
    nn.ReLU(),                                              # Non-linear activation ("hàm kích hoạt phi tuyến"): max(0, x)
    nn.Conv2d(in_channels=4, out_channels=5, kernel_size=7),# 5 kernels of shape (4,7,7) -> output (1, 5, 22, 22)
    nn.ReLU(),                                              # Zero out negative activations after Conv 2
    nn.Conv2d(in_channels=5, out_channels=6, kernel_size=5),# 6 kernels of shape (5,5,5) -> output (1, 6, 18, 18)
    nn.ReLU()                                               # Final non-linearity in this 3-layer feature stack
)

y = feature_stack(x)                                        # Pass RGB batch through all 3 Conv+ReLU blocks
print("Stacked Conv Output Shape:", y.shape)                # Prints torch.Size([1, 6, 18, 18])`,
      explanation:
        'Each `nn.Conv2d` must match the previous layer\'s `out_channels`. Always pair convolution with a non-linear activation (`nn.ReLU()`) so stacked layers learn hierarchical non-linear features ("đặc trưng phi tuyến phân cấp").'
    },
    {
      title: "3. Max Pooling, Average Pooling & Flatten (Slides 53–55 & Reading)",
      lang: "python",
      code: `import torch                                              # Core PyTorch library
import torch.nn as nn                                       # Pooling & Flatten layers

z = torch.tensor([[[[1., 3., 2., 0.],                       # Row 0 of Quiz Q5 4x4 feature map
                    [4., 2., 1., 5.],                       # Row 1 (top-left 2x2 is [1,3;4,2], top-right [2,0;1,5])
                    [0., 1., 3., 2.],                       # Row 2
                    [2., 4., 2., 1.]]]])                    # Row 3 -> 4D shape: (N=1, C=1, H=4, W=4)

max_pool = nn.MaxPool2d(kernel_size=2, stride=2)            # Max Pooling ("gộp cực đại"): keeps strongest value per 2x2 block
avg_pool = nn.AvgPool2d(kernel_size=2, stride=2)            # Average Pooling ("gộp trung bình"): averages each 2x2 block
flatten  = nn.Flatten()                                     # Flatten ("duỗi phẳng"): reshapes (N, C, H, W) -> (N, C*H*W)

z_max = max_pool(z)                                         # Downsamples 4x4 -> 2x2 using local max (0 learnable params)
z_avg = avg_pool(z)                                         # Downsamples 4x4 -> 2x2 using local mean (0 learnable params)
print("MaxPool2d:\\n", z_max)                               # Expected: [[4., 5.], [4., 3.]]
print("AvgPool2d:\\n", z_avg)                               # Expected: [[2.5, 2.0], [1.75, 2.0]]
print("Flattened shape:", flatten(z_max).shape)             # Batch dim kept -> torch.Size([1, 4])`,
      explanation:
        'Neither `nn.MaxPool2d` nor `nn.AvgPool2d` has learnable weights. `nn.Flatten()` keeps the batch dimension intact (dim 0) and flattens `(C, H, W)` into `C * H * W`.'
    },
    {
      title: "4. CIFAR-10 Baseline CNN from Quiz Q7 (4,585,546 Params + He Init)",
      lang: "python",
      code: `import torch                                              # Core PyTorch library
import torch.nn as nn                                       # Base Module & layer classes

class CIFAR10BaselineCNN(nn.Module):                        # Custom CNN subclassing nn.Module ("lớp mô hình cơ sở")
    def __init__(self, num_classes=10):                     # Constructor; CIFAR-10 has 10 object classes
        super().__init__()                                  # Initialize parent nn.Module internals (mandatory in PyTorch)

        # --- Stage 1: Feature Extraction ("trích xuất đặc trưng") ---
        self.features = nn.Sequential(                      # Convolutional backbone ("xương sống tích chập")
            nn.Conv2d(3, 32, kernel_size=3, stride=1, padding=1),   # 3->32 ch, padding=1 keeps 32x32 (896 params)
            nn.ReLU(),                                              # Non-linearity after Conv 1
            nn.Conv2d(32, 64, kernel_size=3, stride=1, padding=1),  # 32->64 ch, keeps 32x32 (18,496 params)
            nn.ReLU(),                                              # Non-linearity after Conv 2
            nn.MaxPool2d(kernel_size=2, stride=2),                  # Halves spatial size: (64, 32, 32) -> (64, 16, 16)

            nn.Conv2d(64, 128, kernel_size=3, stride=1, padding=1), # 64->128 ch, keeps 16x16 (73,856 params)
            nn.ReLU(),                                              # Non-linearity after Conv 3
            nn.Conv2d(128, 256, kernel_size=3, stride=1, padding=1),# 128->256 ch, keeps 16x16 (295,168 params)
            nn.ReLU(),                                              # Non-linearity after Conv 4
            nn.MaxPool2d(kernel_size=2, stride=2),                  # Halves spatial size: (256, 16, 16) -> (256, 8, 8)
        )

        # --- Stage 2: Classification Head ("phần phân loại") ---
        self.classifier = nn.Sequential(                    # Fully Connected head ("đầu phân loại kết nối đầy đủ")
            nn.Flatten(),                                   # Reshapes (N, 256, 8, 8) -> (N, 16384)
            nn.Linear(256 * 8 * 8, 256),                    # Dense layer: 16384 -> 256 (4,194,560 params = ~91.5% of model!)
            nn.ReLU(),                                      # Hidden layer non-linearity
            nn.Linear(256, num_classes)                     # Output raw logits ("điểm tuyến tính") for 10 classes (2,570 params)
        )
        self._init_weights()                                # Apply Kaiming He weight initialization before training

    def _init_weights(self):                                # Helper method to initialize all Conv & Linear layers
        for m in self.modules():                            # Iterate over every submodule in the network
            if isinstance(m, (nn.Conv2d, nn.Linear)):       # Target layers with learnable weight matrices
                nn.init.kaiming_uniform_(m.weight, nonlinearity="relu") # He init: Var(W)=2/fan_in for ReLU stability
                if m.bias is not None:                      # If the layer includes a bias vector
                    nn.init.zeros_(m.bias)                  # Initialize all biases to 0.0

    def forward(self, x):                                   # Defines forward data flow when calling model(x)
        x = self.features(x)                                # Extract 3D spatial feature maps: (N, 256, 8, 8)
        return self.classifier(x)                           # Flatten & classify into (N, 10) class logits

model = CIFAR10BaselineCNN()                                # Instantiate the baseline CNN
total_params = sum(p.numel() for p in model.parameters() if p.requires_grad) # Count all trainable weights & biases
print(f"Total trainable parameters: {total_params:,}")      # Prints exactly 4,585,546 (matches Quiz Q7 Option C!)`,
      explanation:
        'Matches Quiz Q7 down to the exact parameter count (`4,585,546`). Note that in PyTorch, `nn.CrossEntropyLoss()` already applies `LogSoftmax` internally, so the final layer outputs raw logits.'
    },
    {
      title: "5. Replacing nn.Linear with 1×1 Convolution (Slides 73–76)",
      lang: "python",
      code: `import torch                                              # Core PyTorch library
import torch.nn as nn                                       # Conv2d & Linear modules

feat = torch.randn(1, 64, 7, 7)                             # Simulated last feature volume: (N=1, C=64, H=7, W=7)

# --- Option A: Traditional Fully Connected Head ---
fc_head = nn.Sequential(                                    # Standard classifier requiring fixed 7x7 input size
    nn.Flatten(),                                           # Flatten (1, 64, 7, 7) -> (1, 3136)
    nn.Linear(64 * 7 * 7, 128),                             # Dense projection 3136 -> 128 (401,536 params)
    nn.ReLU(),                                              # Non-linearity
    nn.Linear(128, 10)                                      # Final class scores 128 -> 10 (1,290 params)
)

# --- Option B: Equivalent Fully Convolutional Head ("đầu tích chập hoàn toàn") ---
conv_head = nn.Sequential(                                  # Mathematically identical, works on ANY input H,W >= 7!
    nn.Conv2d(64, 128, kernel_size=7),                      # 7x7 kernel covers full 7x7 grid -> (1, 128, 1, 1) (401,536 params)
    nn.ReLU(),                                              # Non-linearity
    nn.Conv2d(128, 10, kernel_size=1),                      # 1x1 Conv mixes 128 channels -> 10 logits (1, 10, 1, 1) (1,290 params)
    nn.Flatten()                                            # Squeeze (1, 10, 1, 1) -> (1, 10) for loss calculation
)

print("FC Head params:  ", sum(p.numel() for p in fc_head.parameters()))   # Prints 402,826
print("Conv Head params:", sum(p.numel() for p in conv_head.parameters())) # Prints 402,826 (100% identical!)`,
      explanation:
        'Replacing `nn.Linear` with `kernel_size=7` and `kernel_size=1` convolutions preserves the exact parameter count while allowing inference on arbitrary larger spatial inputs (producing a spatial class heatmap!).'
    }
  ],

  // ==========================================================================
  // TAB 5: STUDY WITH AI, APPLIED LESSON Q&A & PRE-CLASS DEEP Q&A
  // ==========================================================================
  qaGroups: [
    {
      icon: "💡",
      title: "Lesson Applied Q&A — Code Walkthroughs & Shape Intuition",
      description:
        'Practical questions directly tied to lecture code demos and tensor shape ("kích thước ten-xơ") debugging.',
      items: [
        {
          defaultOpen: true,
          question:
            'Explain this 5-layer `nn.Sequential` PyTorch CNN snippet step by step: why does `torch.rand(1, 1, 28, 28)` become `torch.Size([1, 256])`?',
          code: `model = nn.Sequential(
    nn.Conv2d(in_channels=1, out_channels=32, kernel_size=3),  # (B=1, C=32, 26, 26)
    nn.ReLU(),                                                 # (B=1, C=32, 26, 26)
    nn.Conv2d(in_channels=32, out_channels=64, kernel_size=7), # (B=1, C=64, 20, 20)
    nn.ReLU(),
    nn.Conv2d(in_channels=64, out_channels=64, kernel_size=7), # (B=1, C=64, 14, 14)
    nn.ReLU(),
    nn.Conv2d(in_channels=64, out_channels=64, kernel_size=7), # (B=1, C=64, 8, 8)
    nn.ReLU(),
    nn.Conv2d(in_channels=64, out_channels=64, kernel_size=7), # (B=1, C=64, 2, 2)
    nn.ReLU(),
    nn.Flatten()
)

data = torch.rand(1, 1, 28, 28)   # (B, C, H, W)
print(data.shape)

output = model(data)
print(output.shape)`,
          answerBlocks: [
            {
              type: "p",
              text: 'This snippet feeds **one $28 \\times 28$ grayscale image** through 5 convolutional blocks (`Conv2d + ReLU`), then uses **Flatten ("duỗi phẳng")** to turn the final 3D feature volume into a **256-element feature vector**.'
            },
            {
              type: "h3",
              text: "1) Understanding the PyTorch Tensor Shape `(B, C, H, W)`"
            },
            {
              type: "table",
              caption: "Meaning of Each Dimension in torch.rand(1, 1, 28, 28)",
              headers: ["Symbol", "Meaning", "Value in `torch.rand(1, 1, 28, 28)`"],
              rows: [
                ["`B` — Batch", 'Batch size ("số ảnh xử lý trong một lượt")', "`1` image"],
                ["`C` — Channels", 'Input channels ("số kênh màu")', "`1` channel (grayscale image)"],
                ["`H` — Height", 'Image height ("chiều cao")', "`28` pixels"],
                ["`W` — Width", 'Image width ("chiều rộng")', "`28` pixels"]
              ]
            },
            {
              type: "p",
              text: '`torch.rand(...)` generates random values uniformly in $[0, 1)$ with that exact shape so you can quickly sanity-check tensor shapes ("kiểm tra kích thước luồng dữ liệu") before loading real data.'
            },
            {
              type: "h3",
              text: "2) How the First Convolutional Layer Works"
            },
            {
              type: "list",
              items: [
                '`in_channels=1` — accepts a 1-channel grayscale input.',
                '`out_channels=32` — applies **32 distinct filters ("32 bộ lọc")**, producing **32 feature maps ("32 bản đồ đặc trưng")**.',
                '`kernel_size=3` — each filter scans a $3 \\times 3$ local window ("cửa sổ cục bộ").',
                'Because `stride=1` and `padding=0` are PyTorch defaults, spatial size shrinks by $\\text{Out} = \\text{In} - K + 1 = 28 - 3 + 1 = 26 \\Rightarrow (1, 32, 26, 26)$.'
              ]
            },
            {
              type: "h3",
              text: "3) Layer-by-Layer Shape Trace (`Conv 1` → `Conv 5`)"
            },
            {
              type: "table",
              caption: "Exact Spatial Dimension Evolution Across All 5 Conv Layers (stride=1, padding=0)",
              headers: ["Layer", "In Ch", "Out Ch", "Kernel", "Height & Width Math", "Output Shape"],
              rows: [
                ["Conv 1", "1", "32", "$3 \\times 3$", "$28 - 3 + 1 = 26$", "`(1, 32, 26, 26)`"],
                ["Conv 2", "32", "64", "$7 \\times 7$", "$26 - 7 + 1 = 20$", "`(1, 64, 20, 20)`"],
                ["Conv 3", "64", "64", "$7 \\times 7$", "$20 - 7 + 1 = 14$", "`(1, 64, 14, 14)`"],
                ["Conv 4", "64", "64", "$7 \\times 7$", "$14 - 7 + 1 = 8$", "`(1, 64, 8, 8)`"],
                ["Conv 5", "64", "64", "$7 \\times 7$", "$8 - 7 + 1 = 2$", "`(1, 64, 2, 2)`"]
              ]
            },
            {
              type: "p",
              text: 'In **Conv 2**, each filter has shape $(32, 7, 7)$: it reads across **all 32 input channels simultaneously** and sums them into **1 output feature map**. Having **64 filters** creates **64 output channels** whose weights are learned during training.'
            },
            {
              type: "p",
              text: 'Each **`nn.ReLU()`** zeroes negative values and keeps positive values ($\\max(0, x)$) element-wise, so tensor shape stays **completely unchanged** through ReLU.'
            },
            {
              type: "p",
              text: 'Finally, **`nn.Flatten()`** receives `(1, 64, 2, 2)`. Each of the **64 feature maps** holds $2 \\times 2 = 4$ numbers, so Flatten keeps batch size $B = 1$ and packs $64 \\times 4 = 256$ numbers into a 1D vector per image:'
            },
            {
              type: "code",
              title: "Expected Console Output",
              lang: "python",
              code: `torch.Size([1, 1, 28, 28])  # Input tensor shape (B, C, H, W)
torch.Size([1, 256])        # Output after 5 Conv+ReLU blocks & Flatten (64 * 2 * 2 = 256)`
            }
          ]
        },
        {
          question:
            "Why does an input of shape `(1, 32, 32)` shrink to `(1, 28, 28)` after convolving with `1 kernel (1, 5, 5)` + activation?",
          answerBlocks: [
            {
              type: "p",
              text: 'With default `stride = 1` and `padding = 0` (**Valid Padding**, "không đệm biên"), the $5 \\times 5$ kernel must stay strictly inside the $32 \\times 32$ boundary. Applying the output size formula gives:'
            },
            {
              type: "formula",
              label: "Output Size Calculation",
              latex: String.raw`$$H_{\text{out}} = W_{\text{out}} = \left\lfloor \frac{32 - 5 + 2 \cdot 0}{1} \right\rfloor + 1 = 27 + 1 = 28$$`
            },
            {
              type: "list",
              items: [
                '**Border Intuition:** The center of a $5 \\times 5$ kernel cannot sit on the outermost 2 pixels on the left or the outermost 2 pixels on the right, losing $2 + 2 = 4$ pixels per axis ($32 - 4 = 28$).',
                '**Activation has zero shape effect:** `+activation` (e.g., ReLU) is element-wise ("tác động từng phần tử"), so `(1, 28, 28)` stays `(1, 28, 28)`.',
                '**Quick Rule of Thumb:** When $S=1, P=0$, a $K \\times K$ kernel always reduces height and width by $K - 1$ (so $3\\times 3$ loses 2, $5\\times 5$ loses 4, $7\\times 7$ loses 6). To preserve $32 \\times 32$, set `padding=2` (`padding="same"`).'
              ]
            }
          ]
        },
        {
          question:
            "In Conv 2 (`nn.Conv2d(32, 64, kernel_size=7)`), why does each filter use all 32 input channels, and how many trainable parameters does that single layer have?",
          answerBlocks: [
            {
              type: "p",
              text: 'Standard 2D convolution performs **cross-channel fusion ("kết hợp đa kênh")**: every single filter has depth equal to $C_{\\text{in}} = 32$, letting it combine low-level edges/patterns from all 32 previous feature maps into a richer composite feature (e.g., corners or contours).'
            },
            {
              type: "formula",
              label: "Conv 2 Parameter Count (with default bias=True)",
              latex: String.raw`$$\text{Params}_{\text{Conv2}} = C_{\text{out}} \times (C_{\text{in}} \cdot K_H \cdot K_W + 1) = 64 \times (32 \times 7 \times 7 + 1) = 64 \times 1{,}569 = 100{,}416$$`
            }
          ]
        },
        {
          question:
            "In Q1's model, what happens if you append one more `nn.Conv2d(64, 64, kernel_size=7)` right after the `(1, 64, 2, 2)` output?",
          answerBlocks: [
            {
              type: "callout",
              variant: "warn",
              title: "PyTorch RuntimeError — Spatial Size Smaller Than Kernel!",
              text: 'A $7 \\times 7$ kernel **cannot fit** inside a $2 \\times 2$ feature map when `padding=0` (since $2 - 7 + 1 = -4 < 1$). PyTorch immediately raises `RuntimeError: Calculated padded input size per channel: (2 x 2). Kernel size: (7 x 7). Kernel size can\'t be greater than actual input size`.'
            },
            {
              type: "p",
              text: 'This is why deep modern CNNs (VGG, ResNet) favor small **$3 \\times 3$ kernels** with **`padding=1` ("Same Padding")** plus controlled downsampling (`MaxPool2d` or `stride=2`), allowing dozens or hundreds of layers without premature spatial collapse ("sụp đổ kích thước không gian sớm").'
            }
          ]
        },
        {
          question:
            "Explain the Fashion-MNIST CNN architecture diagram `(1,28,28) → (32,22,22) → (64,16,16) → (128,10,10) → (256,4,4) → Flatten (4096) → 10 nodes`: why do channels increase while height & width shrink?",
          answerBlocks: [
            {
              type: "p",
              text: 'This diagram illustrates a **CNN taking a grayscale clothing image and predicting which of the 10 Fashion-MNIST categories** it belongs to (T-shirt, trouser, dress, bag, sneaker, etc.). Each tuple is written in **`(C, H, W)`** order (**Channels, Height, Width**); the batch dimension $B$ is omitted because the diagram traces a single image.'
            },
            {
              type: "pipeline",
              steps: [
                { kind: "fe", stage: "Input", title: "Grayscale", shape: "(1, 28, 28)" },
                { kind: "fe", stage: "Conv 1", title: "32 filters", shape: "(32, 22, 22)" },
                { kind: "fe", stage: "Conv 2", title: "64 filters", shape: "(64, 16, 16)" },
                { kind: "fe", stage: "Conv 3", title: "128 filters", shape: "(128, 10, 10)" },
                { kind: "fe", stage: "Conv 4", title: "256 filters", shape: "(256, 4, 4)" },
                { kind: "cls", stage: "Flatten", title: "1D Vector", shape: "4,096 nodes" },
                { kind: "cls", stage: "FC Head", title: "Logits", shape: "10 nodes" }
              ]
            },
            {
              type: "table",
              caption: "Layer-by-Layer Tensor Dimensions in the Fashion-MNIST CNN",
              headers: ["Tensor Shape `(C, H, W)`", "Interpretation"],
              rows: [
                ["`(1, 28, 28)`", 'Input grayscale image with **1 channel** and resolution $28 \\times 28$ pixels.'],
                ["`(32, 22, 22)`", '**32 feature maps ("bản đồ đặc trưng")**, each containing $22 \\times 22$ spatial values.'],
                ["`(64, 16, 16)`", '**64 feature maps**, each containing $16 \\times 16$ spatial values.'],
                ["`(128, 10, 10)`", '**128 feature maps**, each containing $10 \\times 10$ spatial values.'],
                ["`(256, 4, 4)`", '**256 feature maps**, each containing $4 \\times 4$ spatial values.']
              ]
            },
            {
              type: "h3",
              text: "1) Why Do Channels Increase While Spatial Height & Width Shrink?"
            },
            {
              type: "p",
              text: 'Each convolutional layer applies more **filters ("bộ lọc")** to extract richer feature maps. For example, the layer outputting `(64, 16, 16)` uses **64 filters**, and in standard 2D convolution each filter combines information across **all 32 channels of the previous layer**.'
            },
            {
              type: "p",
              text: 'Intuitively, early layers capture simple local cues (edges, strokes), while deeper layers compose them into more complex visual patterns (curves, collars, sleeves, or garment parts). This is a helpful conceptual intuition—the exact filter weights are learned automatically during training ("tự học khi huấn luyện").'
            },
            {
              type: "p",
              text: 'Meanwhile, height and width drop **$28 \\to 22 \\to 16 \\to 10 \\to 4$**, shrinking by **6 pixels at every step**. That exact $-6$ step matches convolution with **`kernel_size = 7×7`, `stride = 1`, `padding = 0`**, since:'
            },
            {
              type: "formula",
              label: "Inferred Kernel Size Check (S = 1, P = 0)",
              latex: String.raw`$$H_{\text{out}} = H_{\text{in}} - K + 1 = H_{\text{in}} - 7 + 1 = H_{\text{in}} - 6$$`
            },
            {
              type: "h3",
              text: "2) How Does Flatten Produce 4,096 Inputs for the 10-Class Output?"
            },
            {
              type: "p",
              text: 'The final feature block `(256, 4, 4)` has **256 feature maps**, each containing $4 \\times 4 = 16$ numbers. **Flatten ("duỗi phẳng")** unrolls them into one 1D vector of length $256 \\times 4 \\times 4 = \\mathbf{4{,}096}$ values.'
            },
            {
              type: "p",
              text: 'The **Fully Connected layer ("lớp kết nối đầy đủ")** then maps those **4,096 features** into **10 class logits ("điểm số tuyến tính")** corresponding to the 10 Fashion-MNIST clothing classes. The class with the highest score is the model\'s prediction; applying **Softmax ("hàm Softmax")** converts those 10 logits into 10 probabilities summing to $1$.'
            }
          ]
        }
      ]
    },
    {
      icon: "🤖",
      title: "Study with AI — 5 Deep Conceptual Questions (Slides pp. 69–76)",
      description: "Critical reflection prompts assigned by Dr. Quang-Vinh Dinh at the end of Slide v4.",
      items: [
        {
          question: 'Why does `nn.init.kaiming_uniform_(weight, nonlinearity="relu")` explicitly require specifying the activation function?',
          hint: "Think about what ReLU does to the variance of activations across layers.",
          answer: [
            'During forward propagation ("lan truyền thuận"), we want the variance ("phương sai") of activations to remain roughly constant from layer to layer so signals neither explode nor vanish ("bùng nổ hay triệt tiêu").',
            'Because **ReLU** zeros out all negative pre-activations (roughly half of a zero-mean symmetric distribution), it cuts the output variance in half compared to a linear layer. Passing `nonlinearity="relu"` tells Kaiming He initialization to apply a gain factor of $\\sqrt{2}$, setting $\\text{Var}(W) = \\frac{2}{\\text{fan\\_in}}$ instead of $\\frac{1}{\\text{fan\\_in}}$, exactly compensating for the half-rectification loss!'
          ]
        },
        {
          question: "What happens mathematically if an MLP or CNN omits activation functions between hidden layers (Slide Quiz 2 / Study with AI Q2)?",
          hint: "Multiply two consecutive linear transformations together.",
          answer: [
            'Without a non-linear activation function ("hàm kích hoạt phi tuyến") like ReLU, stacking multiple layers collapses into a **single linear transformation**: $W_3(W_2(W_1 x + b_1) + b_2) + b_3 = W_{\\text{eff}} x + b_{\\text{eff}}$.',
            'Even with 100 hidden layers, the network can only represent linear decision boundaries ("biên quyết định tuyến tính") — completely losing the expressive power of deep learning.'
          ]
        },
        {
          question: "Why is an end-to-end CNN theoretically superior to a traditional two-stage pipeline such as LBP (Local Binary Patterns) + SVM?",
          hint: "Compare fixed hand-crafted features vs. task-optimized learned features.",
          answer: [
            'In **LBP + SVM**, feature extraction is hand-engineered and frozen before training the classifier; if LBP misses task-critical visual cues (e.g., color or high-level semantic shapes), the SVM cannot fix it.',
            'In a **CNN**, the feature extractor (`Conv + ReLU + Pool`) and classifier (`FC + Softmax`) are optimized **jointly end-to-end ("huấn luyện đồng thời đầu-cuối")** using gradients from the task loss. Every kernel adapts specifically to extract the most discriminative features for that dataset.'
          ]
        },
        {
          question: "How can you implement a custom `MyReLU` class in PyTorch and verify that it matches `nn.ReLU`?",
          hint: "Subclass `nn.Module` and use `torch.clamp(x, min=0.0)` or `torch.maximum`.",
          answer: [
            'Subclass `nn.Module` and define `forward(self, x): return torch.clamp(x, min=0.0)` (or `torch.maximum(x, torch.zeros_like(x))`). PyTorch\'s Autograd ("tự động vi phân") automatically tracks gradients through `torch.clamp` with subgradient $0$ for $x < 0$ and $1$ for $x > 0$.',
            'To verify identical performance, fix the random seed (`torch.manual_seed(42)`), initialize identical weights, and confirm matching loss curves and test accuracy on Fashion-MNIST.'
          ]
        },
        {
          question: "How does a 1×1 Convolution replace a Fully Connected layer, and why is it useful?",
          hint: "View an $N$-element vector as an $(N, 1, 1)$ spatial tensor.",
          answer: [
            'A vector of length $C_{\\text{in}}$ is identical to a tensor of shape $(C_{\\text{in}}, 1, 1)$. Convolving it with $C_{\\text{out}}$ kernels of size $(C_{\\text{in}}, 1, 1)$ computes $C_{\\text{out}}$ weighted sums across channels + biases — using $C_{\\text{out}}(C_{\\text{in}} + 1)$ parameters, identical to `nn.Linear(C_in, C_out)`.',
            'Beyond replacing FC heads (Fully Convolutional Networks), `1×1` convolutions act as lightweight **channel bottlenecks ("nút cổ chai kênh")** in GoogLeNet/ResNet to shrink or expand channel depth cheaply.'
          ]
        }
      ]
    },
    {
      icon: "📋",
      title: "Pre-class Key Guiding Questions (Distilled from Q1–Q16)",
      description: "Essential conceptual checks from the Pre-class worksheet to ensure rock-solid intuition.",
      items: [
        {
          question: "Where should Max Pooling vs. Average Pooling be placed inside a CNN, and why? (Pre-class Q13–Q14)",
          answer: [
            '**Early & Middle Layers → Max Pooling:** Early feature maps detect local edges and sharp highlights. If one pixel in a $2\\times 2$ window fires strongly (a clear edge), Max Pooling preserves that peak signal whereas Average Pooling dilutes it with surrounding zeros.',
            '**Final Layers → Global Average Pooling:** At the deepest layer, each channel represents a high-level semantic concept across the whole image; averaging summarizes overall presence cleanly while drastically reducing parameters compared to `Flatten + Linear`.'
          ]
        },
        {
          question: "What happens if a Convolutional Layer creates too many Feature Maps for a simple task with limited data? (Pre-class Q15)",
          answer: [
            'Too many kernels inflate model capacity ("năng lực mô hình") and parameter count, causing **overfitting ("quá khớp")**: training accuracy climbs close to 100% while test accuracy stagnates or drops, alongside higher GPU memory and slower training.'
          ]
        },
        {
          question: "What distinct roles do ReLU, Kaiming He, and Adam play in the training lifecycle? (Pre-class Q16)",
          answer: [
            '**1) Before training → Kaiming He:** Initializes weights properly so gradients and activations start at healthy scales.',
            '**2) During Forward Pass → ReLU:** Introduces non-linearity after linear/conv layers so the network can learn complex patterns.',
            '**3) After Loss & Backprop → Adam:** Adaptive optimizer ("bộ tối ưu thích nghi") that uses momentum and per-parameter adaptive learning rates to update weights efficiently.'
          ]
        }
      ]
    }
  ],

  // ==========================================================================
  // TAB 6: INTERACTIVE QUIZ PRACTICE (10 Official AIO Quizzes + 4 AI Extra)
  // ==========================================================================
  quizzes: [
    {
      id: "q1",
      number: 1,
      source: "official",
      topic: "Conv2d Parameter Count",
      question: 'Consider a grayscale image of size $5 \\times 5$ and a single $3 \\times 3$ kernel used for 2D convolution ("tích chập 2D"). How many trainable parameters does this convolutional layer have (excluding bias)?',
      options: ["3", "9", "10", "25"],
      answer: 1,
      explanation: [
        'For a 2D convolutional layer without bias: $\\text{Params} = C_{\\text{in}} \\times C_{\\text{out}} \\times K_H \\times K_W$.',
        'Here $C_{\\text{in}} = 1$ (grayscale), $C_{\\text{out}} = 1$ (one kernel), and $K_H = K_W = 3$, giving $1 \\times 1 \\times 3 \\times 3 = 9$. (Notice the $5 \\times 5$ image resolution does not affect Conv2d parameter count!)'
      ]
    },
    {
      id: "q2",
      number: 2,
      source: "official",
      topic: "Output Feature Map Size",
      question: 'Given an input image $X$ of size $5 \\times 5$ and a kernel $K$ of size $3 \\times 3$, we perform 2D convolution with `stride = 1` and `padding = 0`. What is the size of the output feature map ("bản đồ đặc trưng đầu ra")?',
      options: ["$5 \\times 5$", "$4 \\times 4$", "$3 \\times 3$", "$2 \\times 2$"],
      answer: 2,
      explanation: [
        String.raw`Apply the spatial output formula (dilation = 1): $\text{Out} = \lfloor (I - K + 2P)/S \rfloor + 1$.`,
        String.raw`Substituting $I = 5, K = 3, P = 0, S = 1$: $\text{Out} = \lfloor (5 - 3 + 0)/1 \rfloor + 1 = 3 \implies 3 \times 3$.`
      ]
    },
    {
      id: "q3",
      number: 3,
      source: "official",
      topic: "2D Convolution Calculation (S=1, P=0)",
      question: "Perform 2D convolution (no bias) on the $5 \\times 5$ input $X$ with the $3 \\times 3$ kernel $K$ below using `stride = 1` and `padding = 0`. Which matrix is the resulting $3 \\times 3$ feature map?",
      mathBlock: String.raw`$$X = \begin{bmatrix}1 & 2 & 0 & 1 & 3 \\ 2 & 1 & 1 & 0 & 2 \\ 0 & 1 & 3 & 1 & 2 \\ 1 & 0 & 2 & 3 & 1 \\ 2 & 1 & 0 & 1 & 2\end{bmatrix}, \qquad K = \begin{bmatrix}0 & 1 & 0 \\ 1 & -1 & 1 \\ 0 & 1 & 0\end{bmatrix}$$`,
      options: [
        String.raw`$\begin{bmatrix}5 & 3 & 5 \\ 3 & 2 & 7 \\ 5 & 4 & 2\end{bmatrix}$`,
        String.raw`$\begin{bmatrix}3 & 5 & 3 \\ 2 & 3 & 5 \\ 4 & 5 & 2\end{bmatrix}$`,
        String.raw`$\begin{bmatrix}4 & 2 & 4 \\ 2 & 1 & 5 \\ 4 & 3 & 1\end{bmatrix}$`,
        String.raw`$\begin{bmatrix}5 & 4 & 5 \\ 3 & 3 & 7 \\ 5 & 4 & 3\end{bmatrix}$`
      ],
      answer: 0,
      explanation: [
        'Because $K$ is a plus-sign filter (4 neighbors minus center), each output cell equals $(\\text{up} + \\text{down} + \\text{left} + \\text{right}) - \\text{center}$.',
        'Top-left $Y_{11}$ (center at $X_{22}=1$): $(2 + 1 + 2 + 1) - 1 = 5$. Top-middle $Y_{12}$ (center at $X_{23}=1$): $(0 + 3 + 1 + 0) - 1 = 3$.',
        'Sliding across all $3 \\times 3$ positions yields $\\begin{bmatrix}5 & 3 & 5 \\\\ 3 & 2 & 7 \\\\ 5 & 4 & 2\\end{bmatrix}$ (Option A).'
      ]
    },
    {
      id: "q4",
      number: 4,
      source: "official",
      topic: "2D Convolution with Padding & Stride",
      question: "Using the same $5 \\times 5$ input $X$ and $3 \\times 3$ kernel $K$ as Q3, perform 2D convolution with `padding = 1` (zero-padding, creating a $7 \\times 7$ matrix $X'$) and `stride = 2` (no bias). What is the resulting $3 \\times 3$ feature map?",
      options: [
        String.raw`$\begin{bmatrix}3 & 4 & 0 \\ 4 & 2 & 2 \\ 0 & 4 & 0\end{bmatrix}$`,
        String.raw`$\begin{bmatrix}3 & 2 & 0 \\ 4 & 2 & 2 \\ 0 & 2 & 0\end{bmatrix}$`,
        String.raw`$\begin{bmatrix}1 & 4 & 0 \\ 4 & 2 & 4 \\ 0 & 4 & 1\end{bmatrix}$`,
        String.raw`$\begin{bmatrix}3 & 4 & 1 \\ 2 & 2 & 2 \\ 0 & 4 & 0\end{bmatrix}$`
      ],
      answer: 0,
      explanation: [
        'Output size: $\\lfloor (5 - 3 + 2 \\cdot 1)/2 \\rfloor + 1 = 3 \\implies 3 \\times 3$.',
        'Top-left patch on padded $X\'$ centers on $X_{11} = 1$ (neighbors: up=0, left=0, right=2, down=2): $Y_{11} = (0+2+0+2) - 1 = 3$.',
        'Next patch (`stride = 2`) centers on $X_{13} = 0$ (neighbors: up=0, down=1, left=2, right=1): $Y_{12} = (0+1+2+1) - 0 = 4$.',
        'Top-right patch centers on $X_{15} = 3$ (neighbors: up=0, down=2, left=1, right=0): $Y_{13} = (0+2+1+0) - 3 = 0$. Continuing with stride 2 gives Option A.'
      ]
    },
    {
      id: "q5",
      number: 5,
      source: "official",
      topic: "Max Pooling vs. Average Pooling",
      question: "Apply `MaxPool2d(2×2, stride=2)` and `AvgPool2d(2×2, stride=2)` to the $4 \\times 4$ intermediate feature map $Z$ below. Which pair $(Z_{\\max}, Z_{\\text{avg}})$ is correct?",
      mathBlock: String.raw`$$Z = \begin{bmatrix}1 & 3 & 2 & 0 \\ 4 & 2 & 1 & 5 \\ 0 & 1 & 3 & 2 \\ 2 & 4 & 2 & 1\end{bmatrix}$$`,
      options: [
        String.raw`$Z_{\max} = \begin{bmatrix}4.00 & 5.00 \\ 4.00 & 3.00\end{bmatrix},\; Z_{\text{avg}} = \begin{bmatrix}2.50 & 2.00 \\ 1.75 & 2.00\end{bmatrix}$`,
        String.raw`$Z_{\max} = \begin{bmatrix}3.00 & 2.00 \\ 2.00 & 3.00\end{bmatrix},\; Z_{\text{avg}} = \begin{bmatrix}2.50 & 2.00 \\ 2.00 & 1.75\end{bmatrix}$`,
        String.raw`$Z_{\max} = \begin{bmatrix}4.00 & 5.00 \\ 4.00 & 2.00\end{bmatrix},\; Z_{\text{avg}} = \begin{bmatrix}3.00 & 2.00 \\ 2.00 & 2.00\end{bmatrix}$`,
        String.raw`$Z_{\max} = \begin{bmatrix}5.00 & 4.00 \\ 4.00 & 3.00\end{bmatrix},\; Z_{\text{avg}} = \begin{bmatrix}2.50 & 3.00 \\ 1.75 & 2.00\end{bmatrix}$`
      ],
      answer: 0,
      explanation: [
        'The $4 \\times 4$ grid splits into four non-overlapping $2 \\times 2$ windows:',
        'Top-left $[1,3; 4,2] \\Rightarrow \\max=4, \\text{avg}=10/4=2.50$; Top-right $[2,0; 1,5] \\Rightarrow \\max=5, \\text{avg}=8/4=2.00$.',
        'Bottom-left $[0,1; 2,4] \\Rightarrow \\max=4, \\text{avg}=7/4=1.75$; Bottom-right $[3,2; 2,1] \\Rightarrow \\max=3, \\text{avg}=8/4=2.00$. Matches Option A.'
      ]
    },
    {
      id: "q6",
      number: 6,
      source: "official",
      topic: "CNN Pipeline Stages",
      question: 'Consider the 5 forward-pass stages of a simple CNN image classifier: (1) Convolution + ReLU, (2) Pooling layer, (3) Flatten feature maps, (4) Fully connected layer, (5) Softmax. Which stage(s) constitute **Feature Extraction ("trích xuất đặc trưng")**?',
      options: [
        "Only stage (1)",
        "Stages (1) and (2)",
        "Stages (1), (2), and (3)",
        "None of the above"
      ],
      answer: 1,
      explanation: [
        'Stage (1) (`Conv + ReLU`) learns and extracts local spatial patterns (edges, textures, parts).',
        'Stage (2) (`Pooling`) has no trainable weights, but still belongs to feature extraction because it aggregates and downsamples spatial feature maps.',
        'Stages (3) Flatten, (4) Fully Connected, and (5) Softmax form the **classification head** operating on the extracted features.'
      ]
    },
    {
      id: "q7",
      number: 7,
      source: "official",
      topic: "Full CNN Parameter Count (PyTorch)",
      question: 'A CIFAR-10 CNN takes RGB input $(3, 32, 32)$ through: Conv(3→32) + Conv(32→64) + MaxPool(2×2) + Conv(64→128) + Conv(128→256) + MaxPool(2×2) → Flatten → Linear(→256) → Linear(→10). All Conv layers use `kernel_size=3, stride=1, padding=same` with bias. What is the **total trainable parameter count**?',
      options: ["388,416", "4,194,560", "4,585,546", "4,582,976"],
      answer: 2,
      explanation: [
        'Conv layers: $896 + 18,496 + 73,856 + 295,168 = 388,416$ parameters.',
        'After two $2\\times 2$ pools, feature map is $(256, 8, 8) \\Rightarrow \\text{Flatten} = 16,384$.',
        'Linear layers: $(16,384 + 1)\\times 256 = 4,194,560$ and $(256 + 1)\\times 10 = 2,570$.',
        'Total = $388,416 + 4,194,560 + 2,570 = \\mathbf{4,585,546}$ (Option C).'
      ]
    },
    {
      id: "q8",
      number: 8,
      source: "official",
      topic: "Scaling Channel Width (CIFAR-10 Experiment)",
      question: "Suppose we double the channel widths of the Q7 baseline CNN to `64 → 128 → Pool → 256 → 512 → Pool → Flatten → 256 → 10` (keeping $3\\times 3$ Conv, `padding=same`, `MaxPool2d(2,2)`) and train for 20 epochs on CIFAR-10. What is the total parameter count and approximate Test Accuracy?",
      options: [
        "4,585,546 parameters, Test Accuracy ≈ 72.10%",
        "9,942,410 parameters, Test Accuracy ≈ 99.73%",
        "9,942,410 parameters, Test Accuracy ≈ 78.67%",
        "10,120,000 parameters, Test Accuracy ≈ 78.67%"
      ],
      answer: 2,
      explanation: [
        'Conv params: $1,792 + 73,856 + 295,168 + 1,180,160 = 1,550,976$.',
        'Linear params: $(512 \\cdot 8 \\cdot 8 + 1) \\times 256 = 8,388,864$ plus $(256 + 1) \\times 10 = 2,570$. Total = **9,942,410**.',
        'More channels enrich feature diversity, lifting CIFAR-10 test accuracy after 20 epochs to **~78.67%** (Option C; 99.73% is training accuracy, not test!).'
      ]
    },
    {
      id: "q9",
      number: 9,
      source: "official",
      topic: "Effect of Removing Padding (P=0)",
      question: "In the Q7 baseline CNN (`3→32→64→Pool→128→256→Pool`), we change **all Conv layers from `padding = 1` to `padding = 0`** while keeping `kernel_size=3, stride=1` and adjusting the first Linear layer's `in_features`. What is the tensor shape after `Flatten` and the approximate CIFAR-10 Test Accuracy after 20 epochs?",
      options: [
        "`[-1, 16384]`, Test Accuracy ≈ 76.57%",
        "`[-1, 8192]`, Test Accuracy ≈ 95.76%",
        "`[-1, 256]`, Test Accuracy ≈ 75.34%",
        "`[-1, 6400]`, Test Accuracy ≈ 75.34%"
      ],
      answer: 3,
      explanation: [
        'Trace spatial size with $P = 0$: $32 \\xrightarrow{\\text{Conv1}} 30 \\xrightarrow{\\text{Conv2}} 28 \\xrightarrow{\\text{Pool1}} 14 \\xrightarrow{\\text{Conv3}} 12 \\xrightarrow{\\text{Conv4}} 10 \\xrightarrow{\\text{Pool2}} 5$.',
        'Before Flatten, tensor shape is $(256, 5, 5) \\Rightarrow \\text{Flatten shape} = [-1, 256 \\times 25] = [-1, 6400]$.',
        'Losing border context reduces 20-epoch CIFAR-10 test accuracy slightly to **~75.34%** (Option D).'
      ]
    },
    {
      id: "q10",
      number: 10,
      source: "official",
      topic: "MaxPool2d vs. AvgPool2d Experiment",
      question: "In the Q7 baseline CNN (`padding=same`), we replace both `MaxPool2d(2, 2)` layers with `AvgPool2d(2, 2)` while keeping everything else unchanged, and train for 20 epochs on CIFAR-10. What is the approximate Test Accuracy?",
      options: ["72.50%", "75.91%", "76.57%", "73.65%"],
      answer: 3,
      explanation: [
        'Replacing MaxPool2d (baseline ~76.57%) with AvgPool2d smooths away sharp local edge activations in early layers, dropping 20-epoch CIFAR-10 Test Accuracy to **~73.65%** (Option D).'
      ]
    },
    {
      id: "q11",
      number: 11,
      source: "extra",
      topic: "Multi-Channel Kernel Parameters (with Bias)",
      question: 'A PyTorch layer is defined as `nn.Conv2d(in_channels=16, out_channels=32, kernel_size=5, padding=2)` (default `bias=True`). How many learnable parameters does this single layer contain?',
      options: ["12,800", "12,832", "800", "12,816"],
      answer: 1,
      explanation: [
        'Each of the $32$ kernels has shape $(16, 5, 5)$ plus $1$ bias term: $16 \\times 5 \\times 5 + 1 = 401$ parameters per kernel.',
        'Total = $32 \\times 401 = 12,832$ parameters. Notice `padding=2` adds zero parameters!'
      ]
    },
    {
      id: "q12",
      number: 12,
      source: "extra",
      topic: "Kaiming He Initialization + ReLU",
      question: 'Why does `nn.init.kaiming_uniform_(w, nonlinearity="relu")` use variance $2 / \\text{fan\\_in}$ rather than $1 / \\text{fan\\_in}$?',
      options: [
        "Because Adam divides every learning rate by 2.",
        "Because ReLU zeroes out negative pre-activations (roughly half the activations), halving signal variance unless compensated by a factor of 2.",
        "Because 2D convolution uses both height and width axes.",
        "Because MaxPool2d has stride 2."
      ],
      answer: 1,
      explanation: [
        'For a zero-mean symmetric distribution entering ReLU, half the outputs become $0$, cutting output variance in half. Scaling initial weight variance by $2$ preserves forward activation variance across deep ReLU stacks.'
      ]
    },
    {
      id: "q13",
      number: 13,
      source: "extra",
      topic: "1×1 Convolution Equivalence",
      question: 'You have an activation tensor of shape `(batch, 128, 1, 1)` and want to project it to 10 class logits without using `nn.Linear`. Which layer has the **exact same weights and parameter count** as `nn.Linear(128, 10)`?',
      options: [
        "`nn.Conv2d(in_channels=128, out_channels=10, kernel_size=3)`",
        "`nn.Conv2d(in_channels=128, out_channels=10, kernel_size=1)`",
        "`nn.Conv2d(in_channels=10, out_channels=128, kernel_size=1)`",
        "`nn.AvgPool2d(kernel_size=1)`"
      ],
      answer: 1,
      explanation: [
        '`nn.Conv2d(128, 10, kernel_size=1)` uses $10 \\times (128 \\cdot 1 \\cdot 1 + 1) = 1,290$ parameters — mathematically identical to `nn.Linear(128, 10)`!'
      ]
    },
    {
      id: "q14",
      number: 14,
      source: "extra",
      topic: "MLP Bottleneck Diagnosis",
      question: 'In Slide Cases 2–4 on CIFAR-10, increasing an MLP from 1 hidden layer (256 nodes) to 3 hidden layers dropped Test Accuracy from ~53% to ~52%. What is the primary structural reason?',
      options: [
        "CIFAR-10 has too few classes (only 10).",
        "Flattening destroys 2D spatial neighborhood cues, and adding extra dense layers multiplies parameters without introducing spatial inductive bias (\"thiên kiến quy nạp không gian\"), worsening overfitting.",
        "Adam optimizer cannot optimize 3 hidden layers.",
        "ReLU cannot be used on RGB images."
      ],
      answer: 1,
      explanation: [
        'Without local connectivity and parameter sharing, deeper MLPs memorize training pixel positions instead of learning shift-invariant visual patterns, hurting generalization on test images.'
      ]
    }
  ]
});
