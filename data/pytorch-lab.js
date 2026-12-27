// ============================================================================
// AIO 2026 Study Hub — 🔥 PyTorch Lab (Cross-Module Python & Deep Learning Drill)
// Sources: Module 4 (9.25 PyTorch Framework: Slide v2, Reading v2, Quiz v2)
//        + Module 5 (From MLP to CNN, How to Train CNN Models)
// ============================================================================

window.AIO_PYTORCH_LAB = {
  title: "PyTorch Lab · Neural Network Python Mastery",
  subtitleVi: "Thực hành cú pháp PyTorch, torch.nn, torch.nn.init & vòng lặp huấn luyện",
  summary:
    'A dedicated cross-module practice lab combining **Module 4 (9.25 PyTorch Framework)** and **Module 5 (CNN Training)**. Master essential PyTorch APIs via bilingual cheatsheets, interactive **fill-in-the-blank code drills ("bài tập điền khuyết code")**, and verified debugging quizzes.',

  // ==========================================================================
  // SUB-TAB 1: API CHEATSHEET & PITFALLS
  // ==========================================================================
  cheatsheetSections: [
    {
      icon: "🧱",
      title: "1. Tensors, Shapes & NumPy Interop (Module 4 · 9.25)",
      caption: "Essential Tensor Creation, Inspection & Dimension Operations",
      headers: ["PyTorch API", "Purpose (EN + Vietnamese)", "Quick Example / Output"],
      rows: [
        ["`torch.tensor(data)`", 'Create a tensor ("ten-xơ") from a Python list; check `.shape`, `.dtype`, `.device`.', "`x = torch.tensor([[1., 2.], [3., 4.]])` → `torch.Size([2, 2])`"],
        ["`torch.from_numpy(arr)` / `.numpy()`", 'Zero-copy bridge between NumPy `ndarray` and CPU `torch.Tensor`.', "`t = torch.from_numpy(np_arr)` ↔ `t.numpy()`"],
        ["`torch.rand(...)` / `torch.randn(...)`", 'Uniform $[0, 1)$ vs. standard normal $\\mathcal{N}(0, 1)$ random tensors for sanity-checking shapes.', "`torch.rand(1, 3, 32, 32)` → `(B, C, H, W)`"],
        ["`torch.cat([x, y], dim=...)`", 'Concatenate ("nối") tensors along an existing axis (`dim=0` rows, `dim=1` cols).', "`torch.cat([a, b], dim=1)` merges columns side-by-side"],
        ["`torch.argmax(x, dim=...)`", 'Return index of max value along `dim` (`dim=1` picks predicted class per row!).', "`preds = torch.argmax(logits, dim=1)`"],
        ["`.to(device)`", 'Move a tensor or entire `nn.Module` to GPU (`"cuda"`) or CPU.', "`device = 'cuda' if torch.cuda.is_available() else 'cpu'`"]
      ]
    },
    {
      icon: "⚡",
      title: "2. Autograd & Automatic Differentiation (Module 4 · 9.25)",
      caption: "How PyTorch Builds Computation Graphs and Computes Gradients",
      headers: ["PyTorch API", "Purpose (EN + Vietnamese)", "Quick Example / Output"],
      rows: [
        ["`requires_grad=True`", 'Marks a tensor so **Autograd ("tự động vi phân")** records all operations on it into a computation graph.', "`x = torch.tensor(2.0, requires_grad=True)`"],
        ["`loss.backward()`", 'Runs **backpropagation ("lan truyền ngược")** from scalar `loss` and accumulates $\\partial L / \\partial \\theta$ into `.grad`.', "`y = 3 * x**2 + 2; y.backward()` → `x.grad == 12.0`"],
        ["`with torch.no_grad():`", 'Disables gradient tracking & graph storage during inference to save RAM/VRAM and run faster.', "Wrap validation/test loops inside `with torch.no_grad():`"],
        ["`tensor.item()`", 'Extracts a plain Python float/int from a 1-element tensor (avoids keeping computation graph alive!).', "`running_loss += loss.item()`"]
      ]
    },
    {
      icon: "📦",
      title: "3. Data Pipeline (`torchvision.transforms` & `DataLoader`)",
      caption: "Loading, Normalizing, and Batching Image Datasets",
      headers: ["PyTorch API", "Purpose (EN + Vietnamese)", "Quick Example / Output"],
      rows: [
        ["`transforms.Compose([...])`", 'Chains preprocessing transforms sequentially ("ghép nối tuần tự").', "`Compose([ToTensor(), Normalize(mean, std)])`"],
        ["`transforms.ToTensor()`", 'Converts PIL image `[0, 255]` (`H,W,C`) → FloatTensor `[0.0, 1.0]` (`C,H,W`).', "Grayscale `28×28` → shape `(1, 28, 28)` in `[0, 1]`"],
        ["`transforms.Normalize(mean, std)`", 'Per-channel **Z-score standardization ("chuẩn hóa điểm Z")**: $x\' = (x - \\mu)/\\sigma$.', "Always compute `mean`/`std` on **train split only**!"],
        ["`random_split(ds, [n1, n2], generator)`", 'Splits a dataset deterministically into train and validation sets using a seeded `Generator`.', "`random_split(full, [45000, 5000], generator=gen)`"],
        ["`DataLoader(ds, batch_size, shuffle, num_workers)`", 'Yields mini-batches `(B, C, H, W)`; `shuffle=True` for train, `False` for val/test.', "`DataLoader(train_set, batch_size=256, shuffle=True, num_workers=4)`"]
      ]
    },
    {
      icon: "🧠",
      title: "4. Building Models & Layers (`torch.nn`)",
      caption: "Core Neural Network Building Blocks",
      headers: ["PyTorch API", "Purpose (EN + Vietnamese)", "Key Arguments & Notes"],
      rows: [
        ["`class Net(nn.Module):`", 'Base class for all PyTorch models; MUST call `super().__init__()` and implement `forward(self, x)`.', "Tracks all child layers & learnable `parameters()` automatically"],
        ["`nn.Sequential(...)`", 'Quick container chaining layers in strict linear order (no branching/skip connections).', "`nn.Sequential(nn.Linear(4, 3), nn.ReLU())`"],
        ["`nn.Linear(in_features, out_features, bias=True)`", 'Fully connected ("kết nối đầy đủ") layer $y = xW^T + b$.', "Params = `out * (in + 1)` with bias; `out * in` if `bias=False`"],
        ["`nn.Conv2d(in_ch, out_ch, k, stride=1, padding=0, bias=True)`", '2D convolutional layer ("lớp tích chập 2D").', "Use `padding='same'` (at `stride=1`) to keep `(H,W)`; set `bias=False` right before BN"],
        ["`nn.MaxPool2d(2, 2)` / `nn.AvgPool2d(2, 2)`", 'Parameter-free spatial downsampling ("giảm mẫu không gian") halving `(H, W)`.', "0 trainable parameters"],
        ["`nn.BatchNorm2d(num_features=C)`", 'Per-channel Batch Normalization ("chuẩn hóa theo lô") across `(N, H, W)`.', "`2*C` trainable params (`gamma`, `beta`); switches behavior via `train()`/`eval()`"],
        ["`nn.Flatten()`", 'Unrolls `(B, C, H, W)` → `(B, C*H*W)` while preserving batch dim 0.', "Bridge between Conv feature extractor and `nn.Linear` head"],
        ["`nn.ReLU()` / `nn.SiLU()` / `nn.Sigmoid()`", 'Non-linear activations ("hàm kích hoạt phi tuyến").', "Prefer `ReLU` or `SiLU` (Swish) in hidden CNN layers; avoid `Sigmoid` in deep stacks"]
      ]
    },
    {
      icon: "🎯",
      title: "5. Weight Initialization (`torch.nn.init`)",
      caption: "Keeping Forward Signal & Backward Gradient Variance Stable",
      headers: ["PyTorch API", "Formula / Purpose", "When to Use"],
      rows: [
        ["`init.xavier_uniform_(m.weight)`", 'Glorot Uniform ("khởi tạo Glorot đều"): balances `fan_in` and `fan_out`.', "Linear, Tanh, or shallow Sigmoid layers (Slide 13 Fashion-MNIST)"],
        ["`init.kaiming_normal_(m.weight, nonlinearity='relu')`", 'Kaiming He Normal: $\\text{Var}(W) = 2 / \\text{fan\\_in}$.', "**Best choice** for deep ReLU / SiLU CNNs & ResNets"],
        ["`init.zeros_(m.bias)` / `init.ones_(m.weight)`", 'In-place trailing underscore (`_`) mutates tensor directly.', "Zero biases (`zeros_`); set BatchNorm $\\gamma = 1$ (`ones_`), $\\beta = 0$ (`zeros_`)"],
        ["`for m in model.modules():`", 'Recursively visits every layer inside nested `nn.Sequential` / custom blocks.', "Pair with `if isinstance(m, (nn.Conv2d, nn.Linear)):`"]
      ]
    },
    {
      icon: "🚀",
      title: "6. Loss Functions, Optimizers & Training Loop (`torch.optim`)",
      caption: "Matching the Right Loss to Your Task & Avoiding Training Bugs",
      headers: ["PyTorch API", "Task & Input Requirement", "Key Detail"],
      rows: [
        ["`nn.MSELoss()`", '**Regression ("hồi quy")** — continuous targets.', "Computes $\\frac{1}{N}\\sum (\\hat{y}_i - y_i)^2$"],
        ["`nn.BCEWithLogitsLoss()`", '**Binary Classification ("phân loại nhị phân")** — raw logit $z$!', "Applies Sigmoid + BCE internally (more numerically stable than `Sigmoid + BCELoss`)"],
        ["`nn.CrossEntropyLoss()`", '**Multi-class Classification ("phân loại đa lớp")** — raw logits `(B, K)` & class index `y` (`LongTensor`).', "Applies `LogSoftmax + NLLLoss` internally — **do NOT put `nn.Softmax()` at model output during training!**"],
        ["`optim.SGD(params, lr)` / `optim.Adam(params, lr)`", 'Parameter update rules ("bộ tối ưu hóa").', "Pass `model.parameters()` and learning rate `lr` (e.g., `1e-3` or `1e-4`)"],
        ["`StepLR` vs. `ReduceLROnPlateau`", 'Fixed epoch LR decay vs. adaptive validation-loss LR decay.', "Call `scheduler.step()` for `StepLR`, `scheduler.step(val_loss)` for `ReduceLROnPlateau`"],
        ["`model.train()` vs. `model.eval()`", 'Switches `BatchNorm` (batch stats vs. running stats) & `Dropout` (on vs. off).', "`torch.no_grad()` does **NOT** replace `model.eval()` — use BOTH during evaluation!"]
      ]
    }
  ],

  pitfalls: [
    {
      title: "1) Forgetting `optimizer.zero_grad()`",
      text: 'PyTorch **accumulates (sums)** gradients into `.grad` by default across backward passes. Forgetting `optimizer.zero_grad()` mixes old and new gradients and corrupts training!'
    },
    {
      title: "2) Putting `nn.Softmax()` before `nn.CrossEntropyLoss()`",
      text: '`nn.CrossEntropyLoss()` expects raw unnormalized **logits ("điểm tuyến tính thô")** because it already applies `LogSoftmax` inside. Adding `nn.Softmax()` applies softmax *twice* and hurts learning!'
    },
    {
      title: "3) Confusing `model.eval()` with `with torch.no_grad():`",
      text: '`model.eval()` changes layer behavior (freezes BatchNorm running stats, disables Dropout). `torch.no_grad()` turns off autograd memory/compute. Always use **both together** during validation and testing!'
    },
    {
      title: "4) Trailing Underscore (`_`) in `torch.nn.init`",
      text: 'In PyTorch naming convention, a trailing underscore like `init.kaiming_normal_(w)` or `init.zeros_(b)` means **in-place modification ("sửa trực tiếp tại chỗ")** — it modifies the weight tensor without returning a new copy.'
    }
  ],

  // ==========================================================================
  // SUB-TAB 2: FILL-IN-THE-BLANK CODE DRILLS (12 Interactive Exercises)
  // ==========================================================================
  drills: [
    {
      id: "drill-1",
      category: "Tensors & Data",
      title: "1. Predicted Class Index with `argmax`",
      prompt: 'Given class logits of shape `(Batch=32, Classes=10)`, fill in the PyTorch function and dimension to get the predicted class index for each image.',
      lines: [
        "logits = model(images)  # shape: (32, 10)",
        "preds = torch.{{0}}(logits, dim={{1}})",
        "accuracy = (preds == labels).float().mean().{{2}}()"
      ],
      blanks: [
        { answers: ["argmax"], placeholder: "function", hint: "Returns index of the maximum value" },
        { answers: ["1", "-1"], placeholder: "dim", hint: "Axis 0 is batch, Axis 1 is classes" },
        { answers: ["item"], placeholder: "method", hint: "Converts 1-element tensor to Python float" }
      ],
      explanation:
        '`torch.argmax(logits, dim=1)` scans across the 10 class scores (columns) of each row, returning shape `(32,)`. `.item()` extracts a plain Python float from the scalar accuracy tensor.'
    },
    {
      id: "drill-2",
      category: "Tensors & Data",
      title: "2. Concatenating Tensors Along Columns",
      prompt: 'Merge `x` of shape `(4, 2)` and `y` of shape `(4, 1)` side-by-side into shape `(4, 3)` (from Module 4 PyTorch Quiz Q2).',
      lines: [
        "x = torch.tensor([[5, 4], [4, 2], [6, 8], [6, 2]])  # (4, 2)",
        "y = torch.tensor([[4], [4], [4], [4]])              # (4, 1)",
        "result = torch.{{0}}([x, y], dim={{1}})             # (4, 3)"
      ],
      blanks: [
        { answers: ["cat", "concat", "concatenate"], placeholder: "function", hint: "Short for concatenate in PyTorch" },
        { answers: ["1", "-1"], placeholder: "dim", hint: "0 stacks rows vertically; 1 joins columns horizontally" }
      ],
      explanation:
        '`torch.cat([x, y], dim=1)` concatenates tensors along axis 1 (columns), keeping 4 rows and producing $2 + 1 = 3$ columns.'
    },
    {
      id: "drill-3",
      category: "Tensors & Data",
      title: "3. Autograd Computation Graph & Gradient Access",
      prompt: 'Enable gradient tracking on `x`, compute $z = 3x^2 + 2$, trigger backpropagation, and read $dz/dx$ (from Module 4 Slide 13).',
      lines: [
        "x = torch.tensor(2.0, {{0}}=True)",
        "y = x ** 2",
        "z = 3 * y + 2",
        "z.{{1}}()",
        "print('dz/dx =', x.{{2}})  # 6*x = 12.0"
      ],
      blanks: [
        { answers: ["requires_grad"], placeholder: "param", hint: "Tells PyTorch Autograd to track ops on x" },
        { answers: ["backward"], placeholder: "method", hint: "Runs backpropagation from scalar z" },
        { answers: ["grad"], placeholder: "attr", hint: "Attribute storing computed derivative" }
      ],
      explanation:
        'Setting `requires_grad=True` tells PyTorch Autograd to record operations; `z.backward()` computes derivatives via chain rule and stores $dz/dx = 12.0$ in `x.grad`.'
    },
    {
      id: "drill-4",
      category: "Tensors & Data",
      title: "4. Fashion-MNIST `ToTensor()` & `DataLoader` (Slide 13)",
      prompt: 'Complete the preprocessing transform (scaling `[0, 255]` to `[0, 1]`) and mini-batch training `DataLoader`.',
      lines: [
        "transform = transforms.Compose([transforms.{{0}}()])",
        "train_set = FashionMNIST(root='data', train=True, download=True, transform=transform)",
        "trainloader = {{1}}(train_set, batch_size=256, {{2}}=True, num_workers=4)"
      ],
      blanks: [
        { answers: ["ToTensor"], placeholder: "Transform", hint: "Converts PIL image to (C, H, W) tensor in [0, 1]" },
        { answers: ["DataLoader"], placeholder: "Class", hint: "PyTorch mini-batch iterator class" },
        { answers: ["shuffle"], placeholder: "arg", hint: "Randomizes sample order each epoch" }
      ],
      explanation:
        '`transforms.ToTensor()` divides pixels by 255 and puts channels first `(C, H, W)`. `DataLoader(..., shuffle=True)` prevents mini-batch ordering bias during training.'
    },
    {
      id: "drill-5",
      category: "Tensors & Data",
      title: "5. Per-Channel Z-Score Normalization (CIFAR-10)",
      prompt: 'Standardize RGB channels to zero mean and unit standard deviation using CIFAR-10 training statistics.',
      lines: [
        "transform = transforms.Compose([",
        "    transforms.ToTensor(),",
        "    transforms.{{0}}([0.4914, 0.4822, 0.4465], [0.2470, 0.2435, 0.2616])",
        "])"
      ],
      blanks: [
        { answers: ["Normalize"], placeholder: "Transform", hint: "Computes (x - mean) / std per channel" }
      ],
      explanation:
        '`transforms.Normalize(mean, std)` performs per-channel Z-score standardization ("chuẩn hóa điểm Z"). Remember to apply the exact same training mean/std to validation and test sets!'
    },
    {
      id: "drill-6",
      category: "nn.Module & Layers",
      title: "6. Defining a Custom `nn.Module` with `Flatten` & `Linear`",
      prompt: 'Complete the `SoftmaxRegression` classifier for `28×28` MNIST/Fashion-MNIST images (from Module 4 PyTorch Quiz Q10).',
      lines: [
        "class SoftmaxRegression(nn.{{0}}):",
        "    def __init__(self, input_dim=784, num_classes=10):",
        "        {{1}}().__init__()",
        "        self.flatten = nn.{{2}}()",
        "        self.linear = nn.Linear(input_dim, num_classes)",
        "    def forward(self, x):",
        "        return self.linear(self.flatten(x))"
      ],
      blanks: [
        { answers: ["Module"], placeholder: "BaseClass", hint: "Base class for every PyTorch neural network" },
        { answers: ["super"], placeholder: "builtin", hint: "Initializes parent nn.Module internals" },
        { answers: ["Flatten"], placeholder: "Layer", hint: "Converts (B, 1, 28, 28) into (B, 784)" }
      ],
      explanation:
        'Every custom PyTorch model inherits from `nn.Module`, calls `super().__init__()`, and implements `forward()`. `nn.Flatten()` reshapes 2D/3D image tensors into 1D vectors for `nn.Linear`.'
    },
    {
      id: "drill-7",
      category: "nn.Module & Layers",
      title: "7. Conv2d (`padding='same'`) + MaxPool2d Block",
      prompt: 'Build a grayscale input Conv block with 64 `3×3` filters preserving `28×28`, followed by `2×2` Max Pooling down to `(64, 14, 14)`.',
      lines: [
        "block = nn.Sequential(",
        "    nn.{{0}}(in_channels=1, out_channels=64, kernel_size=3, stride=1, padding={{1}}),",
        "    nn.ReLU(),",
        "    nn.{{2}}(kernel_size=2, stride=2)",
        ")"
      ],
      blanks: [
        { answers: ["Conv2d"], placeholder: "Layer", hint: "2D convolutional layer" },
        { answers: ["'same'", '"same"', "1"], placeholder: "pad", hint: "'same' or 1 preserves 28x28 for 3x3 stride 1" },
        { answers: ["MaxPool2d"], placeholder: "PoolLayer", hint: "2D max pooling layer" }
      ],
      explanation:
        'For a `3×3` kernel with `stride=1`, `padding="same"` (or `padding=1`) preserves exact spatial resolution `(28, 28)`, and `nn.MaxPool2d(2, 2)` halves it to `(14, 14)`.'
    },
    {
      id: "drill-8",
      category: "nn.Module & Layers",
      title: "8. Modern `Conv → BatchNorm → SiLU` Block (No Wasted Bias!)",
      prompt: 'Complete the modern CNN block where `Conv2d` feeds directly into `BatchNorm2d` followed by smooth `SiLU` activation.',
      lines: [
        "modern_block = nn.Sequential(",
        "    nn.Conv2d(3, 64, kernel_size=3, padding=1, {{0}}=False),",
        "    nn.{{1}}(num_features=64),",
        "    nn.{{2}}()",
        ")"
      ],
      blanks: [
        { answers: ["bias"], placeholder: "arg", hint: "Cancelled out by BatchNorm mean subtraction" },
        { answers: ["BatchNorm2d"], placeholder: "NormLayer", hint: "2D batch normalization for (N, C, H, W)" },
        { answers: ["SiLU"], placeholder: "Act", hint: "Smooth self-gated Swish activation x * sigmoid(x)" }
      ],
      explanation:
        'Setting `bias=False` before `nn.BatchNorm2d(64)` avoids redundant parameters because BN subtracts the channel mean and learns its own shift $\\beta$. `nn.SiLU()` replaces `ReLU` smoothly.'
    },
    {
      id: "drill-9",
      category: "torch.nn.init",
      title: "9. Explicit Kaiming He Initialization Loop (`torch.nn.init`)",
      prompt: 'Walk all layers in `model`, apply Kaiming He Normal init for ReLU to `Conv2d` / `Linear` weights, and zero out biases in-place.',
      lines: [
        "for m in model.{{0}}():",
        "    if isinstance(m, (nn.Conv2d, nn.Linear)):",
        "        nn.init.{{1}}(m.weight, nonlinearity='relu')",
        "        if m.bias is not None:",
        "            nn.init.{{2}}(m.bias)"
      ],
      blanks: [
        { answers: ["modules"], placeholder: "method", hint: "Recursively yields every submodule in model" },
        { answers: ["kaiming_normal_", "kaiming_uniform_"], placeholder: "init_fn", hint: "Kaiming He init with trailing underscore (_)" },
        { answers: ["zeros_"], placeholder: "bias_fn", hint: "In-place fill with 0.0 (trailing underscore!)" }
      ],
      explanation:
        '`model.modules()` recursively visits every layer even inside nested `nn.Sequential` containers. Trailing underscores (`kaiming_normal_`, `zeros_`) modify parameter tensors in-place.'
    },
    {
      id: "drill-10",
      category: "Loss & Training Loop",
      title: "10. Matching Loss Functions to ML Tasks",
      prompt: 'Fill in the right PyTorch loss class for (a) Regression, (b) Binary Classification (from raw logits), and (c) 10-Class Classification (from raw logits).',
      lines: [
        "loss_reg = nn.{{0}}()                # House price regression",
        "loss_bin = nn.{{1}}()                # Binary classification (takes raw logit z)",
        "loss_mul = nn.{{2}}()                # CIFAR-10 / Fashion-MNIST (takes raw logits)"
      ],
      blanks: [
        { answers: ["MSELoss"], placeholder: "RegLoss", hint: "Mean Squared Error loss" },
        { answers: ["BCEWithLogitsLoss"], placeholder: "BinLoss", hint: "Binary Cross Entropy combining Sigmoid + BCE" },
        { answers: ["CrossEntropyLoss"], placeholder: "MultiLoss", hint: "Multi-class Cross Entropy combining LogSoftmax + NLLLoss" }
      ],
      explanation:
        'Using `BCEWithLogitsLoss` and `CrossEntropyLoss` directly on raw model logits is numerically more stable than applying `Sigmoid`/`Softmax` first!'
    },
    {
      id: "drill-11",
      category: "Loss & Training Loop",
      title: "11. The 5 Golden Lines of a PyTorch Training Step",
      prompt: 'Complete the canonical training step inside the mini-batch loop (clear old gradients → forward → loss → backprop → weight update).',
      lines: [
        "model.{{0}}()",
        "optimizer.{{1}}()",
        "logits = model(images)",
        "loss = criterion(logits, labels)",
        "loss.{{2}}()",
        "optimizer.{{3}}()"
      ],
      blanks: [
        { answers: ["train"], placeholder: "mode", hint: "Enables BatchNorm batch stats & Dropout" },
        { answers: ["zero_grad"], placeholder: "clear_fn", hint: "Clears accumulated gradients from previous step" },
        { answers: ["backward"], placeholder: "grad_fn", hint: "Computes gradients via backpropagation" },
        { answers: ["step"], placeholder: "update_fn", hint: "Updates weights using computed gradients" }
      ],
      explanation:
        'Memorize this exact sequence: `model.train()` → `optimizer.zero_grad()` → forward/loss → `loss.backward()` → `optimizer.step()`.'
    },
    {
      id: "drill-12",
      category: "Loss & Training Loop",
      title: "12. Safe Validation Loop & `ReduceLROnPlateau` Scheduling",
      prompt: 'Switch the model to evaluation mode, turn off autograd, and update `ReduceLROnPlateau` using the correct metric (never test loss!).',
      lines: [
        "model.{{0}}()",
        "with torch.{{1}}():",
        "    val_loss, val_acc = evaluate(model, val_loader, criterion)",
        "scheduler.step({{2}})"
      ],
      blanks: [
        { answers: ["eval"], placeholder: "mode", hint: "Switches BatchNorm to running mean/var" },
        { answers: ["no_grad"], placeholder: "context", hint: "Context manager disabling gradient computation" },
        { answers: ["val_loss"], placeholder: "metric", hint: "Validation loss — never pass test_loss!" }
      ],
      explanation:
        '`model.eval()` freezes BatchNorm running stats, `torch.no_grad()` disables autograd overhead, and `scheduler.step(val_loss)` adapts learning rate without leaking test-set information.'
    }
  ],

  // ==========================================================================
  // SUB-TAB 3: PYTORCH QUIZ (8 Official from Module 4 Quiz v2 + 6 AI Extra)
  // ==========================================================================
  quizzes: [
    {
      id: "pt-q1",
      number: 1,
      source: "official",
      topic: "Linear vs. Sequential Container (Mod 4 Quiz Q3)",
      question: "Are `model1 = nn.Linear(1, 1)` and `model2 = nn.Sequential(nn.Linear(1, 1))` different in PyTorch?",
      options: [
        "Yes — they have different model container structures (`Linear` vs. `Sequential`), even though they hold the same parameters and compute the same math.",
        "No — they are completely identical objects in every way.",
        "Yes — `model2` has more trainable parameters.",
        "Yes — `model2` trains faster."
      ],
      answer: 0,
      explanation: [
        '`model1` is a standalone `nn.Linear` module (weights at `model1.weight`), whereas `model2` wraps it inside an `nn.Sequential` container (weights at `model2[0].weight`). Parameter count and math output are identical (**Option A**).'
      ]
    },
    {
      id: "pt-q2",
      number: 2,
      source: "official",
      topic: "Per-Sample SGD vs. Batch Update (Mod 4 Quiz Q4)",
      question: "Given 2 samples `X` (`shape (2, 3)`), `Code 1` loops sample-by-sample calling `zero_grad() → backward() → step()` inside the loop, while `Code 2` passes full batch `model(X)` and updates once. Do they produce identical final weights?",
      options: [
        "Yes — both update weights once and give identical results.",
        "No — `Code 1` updates weights **2 times** (online SGD, once per sample), while `Code 2` updates **1 time** using the batch-averaged gradient.",
        "No — `Code 2` is always more accurate simply because it is faster.",
        "Yes — because they use the same `nn.Linear` class."
      ],
      answer: 1,
      explanation: [
        'In `Code 1`, the second sample is evaluated on weights already modified by sample 1! In `Code 2`, both samples are evaluated on the initial weights and their gradients are averaged into one single step (**Option B**).'
      ]
    },
    {
      id: "pt-q3",
      number: 3,
      source: "official",
      topic: "Constructing Linear without Bias + Sigmoid (Mod 4 Quiz Q5)",
      question: "Which PyTorch snippet defines a 4-input, 3-output dense layer **without bias** followed by a Sigmoid activation?",
      options: [
        "`nn.Sequential(nn.Linear(4, 3, bias=False), nn.Sigmoid())`",
        "`nn.Sequential(nn.Linear(4, 3), nn.Sigmoid())`",
        "`nn.Sequential(nn.Linear(4, 3), nn.ReLU())`",
        "`nn.Sequential(nn.Linear(4, 3), nn.Softmax(dim=1))`"
      ],
      answer: 0,
      explanation: [
        '`nn.Linear` sets `bias=True` by default, so you must explicitly pass `bias=False` to disable the bias vector (**Option A**).'
      ]
    },
    {
      id: "pt-q4",
      number: 4,
      source: "official",
      topic: "Counting Parameters in `SoftmaxRegression` (Mod 4 Quiz Q6)",
      question: "In `class SoftmaxRegression(nn.Module)` containing `self.linear = nn.Linear(input_dim, output_dim)`, we pass `X.shape = (150, 1)` (`input_dim = 1`) and 2 classes (`output_dim = 2`). How many trainable parameters does `model` have?",
      options: [
        "2 parameters (1 weight and 1 bias)",
        "3 parameters (1 weight and 2 biases)",
        "4 parameters (2 weights and 2 biases)",
        "6 parameters (4 weights and 2 biases)"
      ],
      answer: 2,
      explanation: [
        '`nn.Linear(1, 2)` creates a weight matrix of shape `(2, 1)` ($2$ weights) plus a bias vector of shape `(2,)` ($2$ biases) $\\Rightarrow 2 + 2 = 4$ parameters (**Option C**).'
      ]
    },
    {
      id: "pt-q5",
      number: 5,
      source: "official",
      topic: "Role of `with torch.no_grad():` (Mod 4 Quiz Q7)",
      question: "What is the exact role of `with torch.no_grad():` around inference code (`outputs = model(X)`)?",
      options: [
        "Turns off training mode (`BatchNorm`/`Dropout`) of the model.",
        "Disables gradient computation and computation-graph storage to save memory and speed up inference.",
        "Freezes weights permanently so future training is impossible.",
        "Automatically converts the model to evaluation mode (`model.eval()`)."
      ],
      answer: 1,
      explanation: [
        '`torch.no_grad()` disables PyTorch Autograd graph tracking to reduce memory usage and speed up forward passes (**Option B**). Note: changing `BatchNorm`/`Dropout` behavior requires `model.eval()` separately!'
      ]
    },
    {
      id: "pt-q6",
      number: 6,
      source: "official",
      topic: "Role of `optimizer.zero_grad()` (Mod 4 Quiz Q8)",
      question: "Why must we call `optimizer.zero_grad()` in each training iteration before `loss.backward()`?",
      options: [
        "To reset all model weights back to 0.",
        "To clear gradients accumulated from the previous iteration (otherwise PyTorch sums new gradients onto old ones).",
        "To initialize the optimizer.",
        "To compute new gradients."
      ],
      answer: 1,
      explanation: [
        'PyTorch accumulates gradients by default (useful for gradient accumulation over micro-batches). Without `optimizer.zero_grad()`, gradients from earlier batches add up and corrupt updates (**Option B**).'
      ]
    },
    {
      id: "pt-q7",
      number: 7,
      source: "official",
      topic: "Color Image Tensor Convention in PyTorch (Mod 4 Quiz Q9)",
      question: "How is a single RGB color image conventionally represented as a tensor in PyTorch (`torchvision`)?",
      options: [
        "2D tensor `(Height, Width)`",
        "3D tensor `(Height, Width, Channels)`",
        "2D tensor where each cell is a tuple `(r, g, b)`",
        "3D tensor `(Channels, Height, Width)` — Channels First!"
      ],
      answer: 3,
      explanation: [
        'PyTorch uses **Channels-First** layout: `(C, H, W)` for a single image and `(B, C, H, W)` for a mini-batch (**Option D**).'
      ]
    },
    {
      id: "pt-q8",
      number: 8,
      source: "official",
      topic: "Why `nn.Flatten()` Before `nn.Linear` (Mod 4 Quiz Q10)",
      question: "Given `X_train` of shape `(60000, 28, 28)` fed into `SoftmaxRegression(input_dim=784, output_dim=10)`, why must `forward(self, x)` call `self.flatten(x)` before `self.linear(x)`?",
      options: [
        "To downsample image resolution for speed.",
        "To reshape each 2D image `(28 × 28)` into a 1D feature vector of length `784` required by `nn.Linear(784, 10)`.",
        "To normalize pixels into `[0, 1]`.",
        "To increase the number of features."
      ],
      answer: 1,
      explanation: [
        '`nn.Linear(784, 10)` expects the last dimension to have size `784`. `nn.Flatten()` keeps batch dim `0` and flattens `(28, 28)` into `784` (**Option B**).'
      ]
    },
    {
      id: "pt-q9",
      number: 9,
      source: "extra",
      topic: "Trailing Underscore in `torch.nn.init`",
      question: "What does the trailing underscore `_` signify in `nn.init.xavier_uniform_(m.weight)` and `nn.init.zeros_(m.bias)`?",
      options: [
        "It marks a private/deprecated function.",
        "It performs an **in-place operation**, modifying the tensor's values directly without returning a new tensor copy.",
        "It runs the operation on GPU only.",
        "It disables gradient tracking forever."
      ],
      answer: 1,
      explanation: [
        'Throughout PyTorch (`add_`, `zero_`, `kaiming_normal_`, `xavier_uniform_`), a trailing underscore `_` always means **in-place modification** (**Option B**).'
      ]
    },
    {
      id: "pt-q10",
      number: 10,
      source: "extra",
      topic: "`nn.CrossEntropyLoss` & `Softmax` Pitfall",
      question: "A student ends their CIFAR-10 CNN with `nn.Linear(256, 10)` followed by `nn.Softmax(dim=1)` and trains with `nn.CrossEntropyLoss()`. What is wrong?",
      options: [
        "Nothing — `CrossEntropyLoss` requires Softmax probabilities.",
        "`nn.CrossEntropyLoss()` already applies `LogSoftmax` internally; passing Softmax outputs applies softmax twice and hurts training gradients.",
        "`nn.Softmax` deletes the batch dimension.",
        "`nn.CrossEntropyLoss` only works for binary classification."
      ],
      answer: 1,
      explanation: [
        'Always output **raw logits** from the final `nn.Linear` layer when training with `nn.CrossEntropyLoss()` (or `nn.BCEWithLogitsLoss()` for binary tasks) (**Option B**).'
      ]
    },
    {
      id: "pt-q11",
      number: 11,
      source: "extra",
      topic: "`torch.nn.init` Matching Activation",
      question: "Which initialization call best matches a deep CNN using `nn.ReLU()` activations?",
      options: [
        "`nn.init.zeros_(m.weight)`",
        "`nn.init.ones_(m.weight)`",
        "`nn.init.kaiming_normal_(m.weight, nonlinearity='relu')`",
        "`nn.init.constant_(m.weight, 10.0)`"
      ],
      answer: 2,
      explanation: [
        'Initializing all weights to 0 or 1 causes **symmetry breaking failure** (every neuron learns identically). `kaiming_normal_(m.weight, nonlinearity="relu")` sets $\\text{Var}(W) = 2/\\text{fan\\_in}$ to match ReLU (**Option C**).'
      ]
    },
    {
      id: "pt-q12",
      number: 12,
      source: "extra",
      topic: "`BatchNorm2d` Argument",
      question: "What integer argument must you pass to `nn.BatchNorm2d(...)` right after `nn.Conv2d(in_channels=32, out_channels=128, kernel_size=3, padding=1, bias=False)`?",
      options: ["`32` (in_channels)", "`128` (out_channels)", "`3` (kernel_size)", "`256` (batch_size)"],
      answer: 1,
      explanation: [
        '`nn.BatchNorm2d(num_features)` takes `C` — the number of **channels entering** BatchNorm, which equals the previous `Conv2d`\'s `out_channels = 128` (**Option B**).'
      ]
    },
    {
      id: "pt-q13",
      number: 13,
      source: "extra",
      topic: "Autograd Gradient Check",
      question: "Given `x = torch.tensor(3.0, requires_grad=True)`, `y = x**2`, `z = 3*y + 2`, `z.backward()`, what is `x.grad`?",
      options: ["`6.0`", "`9.0`", "`18.0`", "`29.0`"],
      answer: 2,
      explanation: [
        '$z = 3x^2 + 2 \\implies \\frac{dz}{dx} = 6x$. At $x = 3.0$, `x.grad` equals $6 \\times 3.0 = 18.0$ (**Option C**).'
      ]
    },
    {
      id: "pt-q14",
      number: 14,
      source: "extra",
      topic: "`DataLoader` Best Practices",
      question: "How should `shuffle` be configured in `DataLoader` for `train_loader` vs. `val_loader` / `test_loader`?",
      options: [
        "`shuffle=False` for all loaders.",
        "`shuffle=True` for `train_loader`, and `shuffle=False` for `val_loader` and `test_loader`.",
        "`shuffle=False` for `train_loader`, and `shuffle=True` for `test_loader`.",
        "`shuffle` only works with `batch_size=1`."
      ],
      answer: 1,
      explanation: [
        'Shuffling training mini-batches each epoch improves SGD/Adam generalization, while keeping validation/test unshuffled makes evaluation deterministic and easy to align with sample predictions (**Option B**).'
      ]
    }
  ]
};
