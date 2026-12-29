<div align="center">

# 🚀 DataViz AI

**Video ads made from your real numbers. Figures stay exact, your data stays in your browser.**

[![Live demo](https://img.shields.io/badge/Live_demo-open_the_studio-35e0a1?style=for-the-badge)](https://dataviz-ai-sujit.fly.dev/studio.html)
![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Z-Image-Turbo](https://img.shields.io/badge/Z--Image--Turbo-Hugging_Face-FFD21E?style=for-the-badge&logo=huggingface&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

<img src="docs/demo.gif" width="300" alt="A generated data ad">

</div>

[What it does](#what-it-does) · [Research](#research) · [Model](#model-training) · [Problem statement](#-problem-statement---100x-engineers-genai-buildathon) · [Architecture](#architecture) · [Quick start](#quick-start) · [Roadmap](#roadmap) · [The original MVP](#the-original-mvp) · [Notebooks](#code-notebooks)

## What it does

| Problem statement requirement | Today |
|---|---|
| Accept text input | A sentence or CSV |
| Understand the data | Percentages, rankings and time series, computed in code |
| Select a visualization | Donut, ranking bars or trend line |
| Generate animated infographics | Five scenes: hook, figure, chart, takeaway, call to action |
| Export video | MP4 where the browser supports it, otherwise WebM |

Plus four hook variants for A/B testing, a one-page infographic, captions, six looks, three formats, your logo and
brand colour, music, an English AI voice-over, and a photo, video clip or AI-generated backdrop.
A product photo on a plain background is cut out in the browser and placed on the opening and closing scenes,
with its pixels unchanged.
It does not generate photorealistic video.

![The studio](docs/studio.png)

## 🎯 **Problem Statement - 100X Engineers GenAI Buildathon**

<div align="center">

![100X Engineers](https://img.shields.io/badge/100X%20Engineers-GenAI%20Buildathon-purple?style=for-the-badge&logo=rocket&logoColor=white)

</div>

### **The Challenge by (AEOS Labs)** 🎯

**Automated Data Visualization & Video Generation System**

The hackathon presented a critical challenge in the content creation industry:

#### **Current Challenges:**
- **🔧 Dependency on specialized skill sets** - Creating animated infographics requires expertise in design, animation, and data visualization
- **⏱️ Difficulty in quickly updating visualizations** - Manual processes make it time-consuming to update content with new data
- **💰 High production costs** - Professional video creation requires expensive tools and skilled personnel

#### **Stakeholders Affected:**
- **📹 Content Creators** - Need quick, professional visual content
- **🎬 Video Editors** - Require automated tools to streamline workflows
- **🎨 Designers** - Seek efficient ways to create data visualizations
- **📊 Data Analysts** - Need to present findings in engaging formats
- **👥 Viewers/Audience** - Expect compelling, informative content

### **Expected Solution** 💡

The solution should be able to:

1. **📝 Accept text input** containing data or statistics
2. **🧠 Automatically understand** the type of data being presented
3. **📊 Select appropriate visualization methods** based on data type
4. **🎬 Generate animated infographics dynamically**
5. **📹 Export as video files** ready for content production

### **Example Scenario** 📋

<div align="center">

**Input:** *"20% of users own an iPhone, 50% own a Samsung, and the rest own a variety of brands"*

**Output:** *An animated pie chart video showing the distribution with appropriate labels and transitions*

</div>

### **Technical Requirements** ⚙️

- **🧠 Natural Language Processing (NLP)** for text understanding
- **👁️ Computer Vision/Graphics Generation** for visual creation
- **🎭 Animation frameworks** for dynamic content
- **🎬 Video rendering capabilities** for final output
- **📁 Input Support:** Text files, CSV data, or direct text input
- **📹 Output Format:** MP4 video files with animations
- **🔄 Scalable processing pipeline** for various data types

---

## Research

Data-video research such as [Data Player](https://arxiv.org/abs/2308.04703),
[Data Director](https://arxiv.org/abs/2408.03876) and [DataReel](https://arxiv.org/pdf/2604.25220) points to the same
recipe: analyse, plan, generate, then verify. Commercial tools already turn text into videos, so our bet is narrower:
**figures you can trace to your data**. Sources, related tools and open questions are in [docs/RESEARCH.md](docs/RESEARCH.md).

## Architecture

```mermaid
flowchart LR
  subgraph Browser["Your browser"]
    IN[Sentence or CSV] --> S[story.js<br/>facts and chart choice]
    S --> P[ad.js<br/>five-scene plan]
    P --> R[render.js<br/>canvas frames]
    PH[Your photo] --> R
    TTS[Kokoro-82M<br/>voice in a web worker] --> A[audio.js<br/>music and voice]
    P --> TTS
    R --> X[export.js<br/>MP4 or WebM]
    A --> X
  end
  D[Scene description only] --> HF[Z-Image-Turbo<br/>Hugging Face ZeroGPU]
  HF --> R
  R -. next .-> V[Image-to-video shots<br/>spec 004]
  S -. next .-> M[Ad-script model<br/>spec 003]
```

## Model training

```mermaid
flowchart LR
  B[1,800 briefs<br/>from the app's engine] --> T[Teacher<br/>Qwen2.5-7B]
  T --> F{Grounding filter}
  F -- pass --> D[(Training pairs)]
  F -- fail --> X[Rejected]
  D --> L[LoRA on<br/>Qwen2.5-0.5B]
  L --> E[Evaluate on 200<br/>held-out briefs]
```

Run [training/train_ad_script.ipynb](training/train_ad_script.ipynb) on a free T4
([open in Colab](https://colab.research.google.com/github/Blacksujit/DataViz-AI/blob/master/training/train_ad_script.ipynb)).
**Status:** on 200 briefs from three businesses it never trained on, 97% of outputs pass every check in
`eval.py` and 77% of hooks are distinct. The checks confirm that numbers come from the data, not that they are
used correctly: some lines still claim a change that never happened. It has not been compared with the template
by people ([details](docs/specs/003-script-model.md)). The app does not use this model yet.

## Quick start

```bash
git clone https://github.com/Blacksujit/DataViz-AI.git
cd DataViz-AI
npm install
npm run dev      # http://localhost:5173
npm test
npm run build
```

| Path | What it is |
|---|---|
| `src/engine/` | Parsing, scene planning, rendering, audio, export |
| `src/components/` | Landing, pricing and studio (React) |
| `training/` | Ad-script model: briefs and notebook |
| `docs/specs/` | Spec-driven plan: what is built next and why |
| `adstudio/` | Python skeleton for the video-model pipeline ([plan](docs/PLAN.md)) |
| `Code-notebooks/` | Model experiments ([audit](docs/NOTEBOOK_AUDIT.md)) |
| `project-system-design/` | Original system design |
| `data/`, `example-prompts/`, `assets-of-app/` | Sample data, prompts and screenshots |
| `legacy/` | The original Flask app |

## Roadmap

- [x] Data ad studio ([spec 001](docs/specs/001-data-ad-studio.md))
- [x] Photo, video-clip and AI backdrops ([spec 002](docs/specs/002-backdrops.md))
- [ ] Photoreal product footage: compose, product LoRA, image-to-video ([spec 005](docs/specs/005-model-quality.md))
- [ ] Ad-script model ([spec 003](docs/specs/003-script-model.md))
- [ ] Video shots ([spec 004](docs/specs/004-video-shots.md))

### Original long-range roadmap


### **Phase 1: Enhanced AI Capabilities** 🧠
- Advanced NLP models integration
- Multi-language support
- Custom voice generation

### **Phase 2: Enterprise Features** 🏢
- Team collaboration tools
- Advanced analytics dashboard
- API integration capabilities

### **Phase 3: Platform Expansion** 🌐
- Mobile application
- Cloud deployment options
- Third-party integrations

### **Phase 4: AI Innovation** 🚀
- Real-time video generation
- Interactive data exploration
- Predictive analytics integration

---

## The original MVP

Built for the 100x Engineers GenAI Buildathon as a Flask app with three tools: **Story Lab** (text to video),
**Pro Studio** (files and prompts) and **Data Magic** (CSV to video). Its code is in `legacy/`, and the full
original README is in [docs/ORIGINAL_README.md](docs/ORIGINAL_README.md).

▶️ [Watch the full walkthrough](https://youtu.be/G9khu1KDEic)

| Story Lab | Data Lab | Pro Studio |
|---|---|---|
| ![Story Lab](assets-of-app/story-lab.png) | ![Data Lab](assets-of-app/data-lab.png) | ![Pro Studio](assets-of-app/pro-studio.png) |

### System architecture (MVP)

```mermaid
flowchart TD
    %% User Input Layer
    subgraph UI ["🎨 User Interface Layer"]
        direction TB
        UI_WEB[Web Interface<br/>Flask + static frontend]
        UI_UPLOAD[File Upload<br/>Drag & Drop]
        UI_TEXT[Text Input<br/>25-word limit]
        UI_PROMPT[Creative Prompt<br/>AI-guided]
    end

    %% Data Processing Layer
    subgraph DP ["📊 Data Processing Layer"]
        direction TB
        DP_NLP[NLP Pipeline<br/>TextBlob + SpaCy]
        DP_EDA[Data Analysis<br/>Pandas + NumPy]
        DP_PARSE[Data Parser<br/>CSV/Excel/TXT]
        DP_VALID[Input Validator<br/>Format Check]
    end

    %% AI/ML Layer
    subgraph AI ["🧠 AI/ML Processing Layer"]
        direction TB
        AI_TRANS[Transformers<br/>Hugging Face]
        AI_LANG[LangChain<br/>Prompt Engineering]
        AI_VIZ[Visualization Engine<br/>Matplotlib + Plotly]
        AI_ANIM[Animation Framework<br/>MoviePy + PIL]
    end

    %% Content Generation Layer
    subgraph CG ["🎬 Content Generation Layer"]
        direction TB
        CG_CHART[Chart Generator<br/>Dynamic Charts]
        CG_AUDIO[Audio Generator<br/>Text-to-Speech]
        CG_VIDEO[Video Compositor<br/>Frame Assembly]
        CG_TRANS[Transition Effects<br/>Smooth Animations]
    end

    %% Output Layer
    subgraph OUT ["📹 Output Layer"]
        direction TB
        OUT_MP4[MP4 Export<br/>Production Ready]
        OUT_DOWN[Download Manager<br/>File Delivery]
        OUT_PREV[Video Preview<br/>Quality Check]
        OUT_META[Metadata Storage<br/>File Management]
    end

    %% Storage Layer
    subgraph STORAGE ["💾 Storage Layer"]
        direction TB
        STORAGE_TEMP[Temp Storage<br/>Processing Files]
        STORAGE_OUT[Output Storage<br/>Generated Videos]
        STORAGE_CACHE[Cache System<br/>Performance]
        STORAGE_LOGS[Logging System<br/>Debug & Analytics]
    end

    %% API Layer
    subgraph API ["🔌 API Layer"]
        direction TB
        API_FLASK[Flask API<br/>RESTful Endpoints]
        API_ROUTES[Route Handlers<br/>Request Processing]
        API_MIDDLE[Middleware<br/>Auth & CORS]
        API_ERROR[Error Handler<br/>Exception Management]
    end

    %% Main Flow Connections
    UI_WEB --> DP_PARSE
    UI_UPLOAD --> DP_PARSE
    UI_TEXT --> DP_NLP
    UI_PROMPT --> AI_LANG

    DP_PARSE --> DP_VALID
    DP_VALID --> DP_EDA
    DP_NLP --> AI_TRANS
    DP_EDA --> AI_VIZ
    AI_LANG --> AI_VIZ

    AI_VIZ --> CG_CHART
    AI_TRANS --> CG_AUDIO
    CG_CHART --> CG_VIDEO
    CG_AUDIO --> CG_VIDEO
    CG_VIDEO --> CG_TRANS

    CG_TRANS --> OUT_MP4
    OUT_MP4 --> OUT_PREV
    OUT_PREV --> OUT_DOWN
    OUT_MP4 --> OUT_META

    %% Storage Connections
    STORAGE_TEMP --> STORAGE_OUT
    STORAGE_OUT --> STORAGE_CACHE
    STORAGE_CACHE --> STORAGE_LOGS

    %% API Connections
    API_FLASK --> API_ROUTES
    API_ROUTES --> API_MIDDLE
    API_MIDDLE --> API_ERROR

    %% Cross-layer connections
    API_ROUTES -.-> DP_PARSE
    API_ROUTES -.-> DP_NLP
    STORAGE_TEMP -.-> CG_VIDEO
    STORAGE_OUT -.-> OUT_MP4

    %% Styling
    classDef uiStyle fill:#e3f2fd,stroke:#1976d2,stroke-width:3px,color:#0d47a1
    classDef dpStyle fill:#f3e5f5,stroke:#7b1fa2,stroke-width:3px,color:#4a148c
    classDef aiStyle fill:#e8f5e8,stroke:#388e3c,stroke-width:3px,color:#1b5e20
    classDef cgStyle fill:#fff3e0,stroke:#f57c00,stroke-width:3px,color:#e65100
    classDef outStyle fill:#fce4ec,stroke:#c2185b,stroke-width:3px,color:#880e4f
    classDef storageStyle fill:#f1f8e9,stroke:#689f38,stroke-width:3px,color:#33691e
    classDef apiStyle fill:#e0f2f1,stroke:#00796b,stroke-width:3px,color:#004d40

    class UI_WEB,UI_UPLOAD,UI_TEXT,UI_PROMPT uiStyle
    class DP_NLP,DP_EDA,DP_PARSE,DP_VALID dpStyle
    class AI_TRANS,AI_LANG,AI_VIZ,AI_ANIM aiStyle
    class CG_CHART,CG_AUDIO,CG_VIDEO,CG_TRANS cgStyle
    class OUT_MP4,OUT_DOWN,OUT_PREV,OUT_META outStyle
    class STORAGE_TEMP,STORAGE_OUT,STORAGE_CACHE,STORAGE_LOGS storageStyle
    class API_FLASK,API_ROUTES,API_MIDDLE,API_ERROR apiStyle
```

### **Architecture Components Overview**

| **Layer** | **Components** | **Technologies** | **Purpose** |
|-----------|----------------|------------------|-------------|
| **🎨 UI Layer** | Web Interface, File Upload, Text Input | Flask, HTML/CSS/JS, Tailwind | User interaction and data input |
| **📊 Data Processing** | NLP Pipeline, EDA, Parser, Validator | TextBlob, SpaCy, Pandas, NumPy | Data analysis and preprocessing |
| **🧠 AI/ML Layer** | Transformers, LangChain, Visualization Engine | Hugging Face, LangChain, Matplotlib | AI-powered content generation |
| **🎬 Content Generation** | Chart Generator, Audio Generator, Video Compositor | MoviePy, PIL, Text-to-Speech | Dynamic content creation |
| **📹 Output Layer** | MP4 Export, Download Manager, Preview | FFmpeg, Video Processing | Final video delivery |
| **💾 Storage Layer** | Temp Storage, Output Storage, Cache | File System, Database | Data persistence and caching |
| **🔌 API Layer** | Flask API, Routes, Middleware | Flask, RESTful APIs | Backend service management |

</div>

![System design](project-system-design/system-design-mermaid.png)

## Code notebooks

<details>
<summary>Show code notebooks</summary>


### **🧠 Model Development Notebooks**

<div align="center">

| **Notebook** | **Description** | **Size** | **Lines** | **Purpose** | **View** |
|--------------|-----------------|----------|-----------|-------------|----------|
| **Final Production Model** | Main production-ready model | 167KB | 2 | Core production implementation | [📖 View](Code-notebooks/Final_production_model_Genai.ipynb) |
| **Final Production Model (Second)** | Alternative production model | 214KB | 2 | Secondary production approach | [📖 View](Code-notebooks/Final_production_model_Genai_second.ipynb) |
| **Multi-Model Production Code** | Multi-model implementation | 219KB | 4,956 | Advanced multi-model processing | [📖 View](Code-notebooks/multimodel_notebok_production_code.ipynb) |
| **Custom Prompt Notebook** | Custom prompt engineering | 96KB | 2,060 | Prompt optimization techniques | [📖 View](Code-notebooks/custom_notebook_prompt.ipynb) |
| **CSV to Video Model** | CSV processing implementation | 133KB | 2 | CSV data processing pipeline | [📖 View](Code-notebooks/CSV_to_Video_Model_Working.ipynb) |
| **CSV to Video Generation** | Video generation from CSV | 63KB | 1,615 | Video creation workflow | [📖 View](Code-notebooks/csv_to_video_generation.ipynb) |

</div>

### **🔬 Research & Development Notebooks**

<div align="center">

| **Notebook** | **Description** | **Size** | **Lines** | **Purpose** | **View** |
|--------------|-----------------|----------|-----------|-------------|----------|
| **Second Model Custom Input** | Custom input processing | 2.2MB | - | Advanced input handling | [📖 View](Code-notebooks/second-model-custom-input-model.ipynb) |
| **Text to Video New Code** | Enhanced text processing | 1.1MB | - | Improved text-to-video pipeline | [📖 View](Code-notebooks/text_to_video_new_code_aaded.ipynb) |
| **Text to Video New Approach** | Alternative text approach | 70KB | 2 | Novel text processing methods | [📖 View](Code-notebooks/text_to_video_new_approach_genai.ipynb) |
| **Second Text to Video Approach** | Secondary text approach | 75KB | 1,222 | Backup text processing | [📖 View](Code-notebooks/second_text_to_video_new_approach_genai.ipynb) |
| **GenAI Text to Video** | GenAI integration | 97KB | 2,303 | Generative AI implementation | [📖 View](Code-notebooks/genai_text_to_video.ipynb) |
| **Final Production (Not in Use)** | Legacy production model | 600KB | 1,871 | Historical implementation | [📖 View](Code-notebooks/Final_production_model_Genai_not_in_use_model.ipynb) |

</div>

### **🎯 Development Journey Overview**

#### **📈 Evolution of Models**
1. **Initial Research** - Text-to-video concept exploration
2. **CSV Processing** - Data handling and visualization
3. **Multi-Model Integration** - Advanced processing capabilities
4. **Production Optimization** - Performance and reliability improvements
5. **Final Implementation** - Production-ready solution

#### **🔍 Key Development Phases**
- **Phase 1:** Basic text-to-video conversion
- **Phase 2:** CSV data processing integration
- **Phase 3:** Multi-model architecture development
- **Phase 4:** Production optimization and testing
- **Phase 5:** Final deployment and documentation

#### **💡 Learning Insights**
- **Model Selection** - Understanding which approaches work best
- **Performance Optimization** - Improving processing speed and quality
- **Error Handling** - Robust implementation for production use
- **Scalability** - Designing for enterprise-level usage

</details>

## 🎯 **Impact & Applications**

<details>
<summary>Show impact and applications</summary>


### 📚 **Education & Learning**
- **Enhanced Comprehension** - Visual learning for complex data concepts
- **Interactive Presentations** - Engaging classroom materials
- **Student Projects** - Easy data visualization for academic work

### 💼 **Business & Marketing**
- **Dynamic Presentations** - Captivating boardroom presentations
- **Marketing Campaigns** - Viral social media content
- **Sales Pitches** - Compelling data-driven narratives
- **Reports & Analytics** - Automated report generation

### 🎨 **Content Creation**
- **Social Media** - Trending infographic videos
- **YouTube Content** - Educational data storytelling
- **Blog Posts** - Embedded video content
- **Newsletters** - Visual data summaries

### ♿ **Accessibility**
- **Visual Learning** - Support for different learning styles
- **Multilingual Support** - Global accessibility
- **Mobile Optimization** - On-the-go content creation

</details>

## Contributing

Fork, create a branch, add a spec in `docs/specs/` for anything new, run `npm test`, open a pull request.

## 🙏 **Acknowledgments**


### **Special Thanks To**
- **🏆 100X Engineers GenAI Buildathon** - For presenting this challenging problem statement and providing the platform to showcase our solution
- **🤗 Hugging Face** - For transformer models and NLP capabilities
- **🚀 OpenAI** - For inspiration and innovation in AI
- **🌶️ Flask Community** - For the amazing web framework
- **👥 All Contributors** - Who made this hackathon solution possible

## License

MIT, see [LICENSE](LICENSE).
