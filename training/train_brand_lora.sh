#!/usr/bin/env bash
# Product LoRA on Z-Image with the diffusers DreamBooth script. NOT YET RUN by this project.
# Usage (GPU machine): ./train_brand_lora.sh <folder of 15-30 product photos> "a photo of sks bottle"
# Use only photos you have the right to train on.
set -euo pipefail
photos=$(realpath "$1"); prompt=$2; out=$(realpath -m "${3:-brand-lora}")

[ -d diffusers ] || git clone --depth 1 https://github.com/huggingface/diffusers
pip install -e ./diffusers
pip install -r diffusers/examples/dreambooth/requirements_z_image.txt bitsandbytes
accelerate config default

accelerate launch diffusers/examples/dreambooth/train_dreambooth_lora_z_image.py \
  --pretrained_model_name_or_path=Tongyi-MAI/Z-Image \
  --instance_data_dir="$photos" --instance_prompt="$prompt" --output_dir="$out" \
  --resolution=1024 --train_batch_size=1 --gradient_accumulation_steps=4 \
  --mixed_precision=bf16 --gradient_checkpointing --cache_latents --offload --use_8bit_adam \
  --learning_rate=1e-4 --lr_scheduler=constant --lr_warmup_steps=100 --max_train_steps=500 --seed=0
