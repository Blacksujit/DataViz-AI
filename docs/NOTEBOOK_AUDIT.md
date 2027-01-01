# Audit of the original notebooks

Method: every notebook was parsed by script (model ids, imports, training calls, error outputs). They
were not re-run.

| Notebook (in `notebooks/research-2024/`) | What it explores | Models named |
|---|---|---|
| csv_to_video_model_working | CSV to charts, images, image-to-video, narration | FLUX.1-dev, Flux-Dalle-Mix LoRA, CogVideoX1.5-5B-I2V |
| csv_to_video_generation | Chart animation with manim, image-to-video | Stable Video Diffusion |
| genai_text_to_video | API-based end-to-end pipeline, stock footage | SD 1.4, LTX-Video, Mochi 1, CLIP |
| multimodal_production_code | Data summarising, charts, narration | BART, BART-CNN |
| custom_prompt_experiments | Prompt-driven charts | BART |
| final_production_model (+ second) | Chart and narration pipeline | none by hub id |
| text_to_video_approach_first, _second, _added_code | Frame-by-frame assembly | SD 1.4 |
| from-main-branch/doctor_chatbot_unrelated | Unrelated medical RAG chatbot | Mistral 7B, MiniLM |

Findings: no notebook contains a training step, so there is no fine-tuned model to restore.
`final_production_model_unused` is not valid JSON. FLUX.1-dev has a non-commercial
licence and must not be used in the product.

Stack of the original app (`legacy/`): Flask, matplotlib and plotly, gTTS, moviepy.
