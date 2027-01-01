# Research notes (December 2026)

## The problem
Turning data into an ad needs a writer, a designer and an animator. The AEOS Labs brief asks for text or CSV in,
the right visualization chosen automatically, and an animated video out.

## Related research
| Work | What it does | What we take from it |
|---|---|---|
| [Data Player](https://arxiv.org/abs/2308.04703) | Links narration to chart animation to make data videos | Narration and animation should be timed together |
| [Data Director](https://arxiv.org/abs/2408.03876) | LLM multi-agent system from raw data to animated data video | Split the job into analysis, design and assembly |
| [DataReel](https://arxiv.org/pdf/2604.25220) | Benchmark of 328 animated data stories with a plan, generate, verify baseline | Verify generated content instead of trusting one prompt |
| [DataMagic](https://arxiv.org/pdf/2609.33403) | Declarative multi-agent authoring of data videos | Keep the video as an editable specification |

## Read on 1 January 2027
| Work | Finding | What we do with it |
|---|---|---|
| [IGenBench](https://arxiv.org/abs/2601.04498) | Best image model gets 49% of infographics fully right; data completeness is the weakest part | No image model draws a figure, label or bar |
| [VibeVideoBench](https://arxiv.org/abs/2610.35864) | Code-drawn video: the best agents meet every core requirement on 74-76% of tasks; model judges rank systems well, single videos less so | Model judges only compare engine versions |
| [MotionGraphicsBench](https://motion-graphics-bench.github.io/) | A checking program per case beats model judges; used as a GRPO reward it lifts a 27B model from 30% to 52% | Our checks become the reward for the scene coder (spec 013 track C) |
| [Video model prices, Nov 2026](https://www.teamday.ai/blog/best-ai-video-models-2026) | Leaders cost about $0.05-0.40 a second; LTX-2.5 has open weights | Footage stays optional, open weights first |

Details and the look benchmark: [spec 024](specs/024-look-quality.md).

## Tools on the market
| Tool | Positioning (from its own or reviewers' pages) |
|---|---|
| [InVideo AI](https://www.krumzi.com/blog/best-ai-ad-generators) | Prompt to video ad with script, visuals, voice-over and music |
| [Creatify](https://www.cometly.com/post/best-ai-video-ad-generator) | Product URL to video ad |
| [Frameo.ai](https://frameo.ai/infographic-video-maker) | Text and facts to animated infographic videos |
| [MakeThisVid](https://makethisvid.com/ai-infographic-video-maker/) | Data-styled clips; suggests adding real statistics in an editor |

We have not tested these products side by side.

## Where DataViz AI aims to differ
Figures are computed in code and drawn as vectors, generated copy is rejected if it contains a number that is not
in the data, and the core pipeline runs in the browser. Infographic video from text is not new by itself.

## Model plan
Teacher-student distillation: `Qwen2.5-7B-Instruct` writes copy for computed briefs, a grounding filter rejects
bad samples, `Qwen2.5-0.5B-Instruct` is tuned with LoRA. Both are compared on 200 held-out briefs.
See [the notebook](../notebooks/training/train_ad_script.ipynb) and [spec 003](specs/003-script-model.md).
