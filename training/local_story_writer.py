"""Train the story writer on a 4 GB card (GTX 1650). Safe to stop and run again: finished work is kept in training/out."""
import json, os, sys, time
from collections import Counter

import torch
from peft import LoraConfig, PeftModel, get_peft_model, prepare_model_for_kbit_training
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig, Trainer, TrainingArguments
from transformers.trainer_utils import get_last_checkpoint

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from story_data import facts, failures, prompt

OUT = os.path.join(HERE, "out")
TEACHER, STUDENT = "Qwen/Qwen3-4B", "Qwen/Qwen2.5-1.5B-Instruct"
PAIRS_WANTED, TEST_CASES, BATCH = 600, 100, 4
# GTX 16xx cards produce NaN in half precision, so the maths runs in float32 and there is no fp16 training
QUANT = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.float32)


def load(name):
    tok = AutoTokenizer.from_pretrained(name, padding_side="left")
    return tok, AutoModelForCausalLM.from_pretrained(name, quantization_config=QUANT, device_map={"": 0})


def generate(tok, model, items, temperature):
    model.eval()
    texts = [tok.apply_chat_template([{"role": "user", "content": prompt(f)}], tokenize=False, add_generation_prompt=True, enable_thinking=False) for f in items]
    enc = tok(texts, return_tensors="pt", padding=True, add_special_tokens=False).to(model.device)
    with torch.no_grad():
        ids = model.generate(**enc, max_new_tokens=200, do_sample=temperature > 0, temperature=temperature or None,
                             top_p=0.95 if temperature else None, pad_token_id=tok.eos_token_id)
    return tok.batch_decode(ids[:, enc["input_ids"].shape[1]:], skip_special_tokens=True)


def with_lora(model):
    model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)
    return get_peft_model(model, LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05, task_type="CAUSAL_LM",
                                            target_modules=["q_proj", "k_proj", "v_proj", "o_proj"]))


def trainer(tok, model, rows, out, **over):
    def encode(f, a):
        head = tok.apply_chat_template([{"role": "user", "content": prompt(f)}], tokenize=False, add_generation_prompt=True)
        x = tok(head, add_special_tokens=False)["input_ids"]
        y = tok(a.strip() + tok.eos_token, add_special_tokens=False)["input_ids"]
        return {"input_ids": x + y, "labels": [-100] * len(x) + y}

    def collate(batch):
        n = max(len(r["input_ids"]) for r in batch)
        pad = lambda key, v: torch.tensor([r[key] + [v] * (n - len(r[key])) for r in batch])
        ids = pad("input_ids", tok.pad_token_id)
        return {"input_ids": ids, "labels": pad("labels", -100), "attention_mask": (ids != tok.pad_token_id).long()}

    conf = dict(per_device_train_batch_size=2, gradient_accumulation_steps=4, num_train_epochs=3, learning_rate=2e-4,
                warmup_steps=10, lr_scheduler_type="cosine", logging_steps=10, save_strategy="steps", save_steps=25,
                save_total_limit=2, report_to="none", seed=0)
    conf.update(over)
    return Trainer(model=model, args=TrainingArguments(out, **conf), train_dataset=[encode(f, a) for f, a in rows],
                   data_collator=collate)


def score(tok, model, cases, tag):
    answers, start = [], time.time()
    for i in range(0, len(cases), BATCH):
        answers += generate(tok, model, cases[i:i + BATCH], 0.0)
    bad = [failures(a, f) for f, a in zip(cases, answers)]
    result = {"pass": sum(not b for b in bad) / len(bad), "cases": len(cases)}
    print("SCORE", tag, result, Counter(x for b in bad for x in b), f"{time.time() - start:.0f}s")
    with open(os.path.join(OUT, tag + ".json"), "w") as fh:
        json.dump([{"facts": f, "answer": a} for f, a in zip(cases, answers)], fh, indent=1)
    return result


def free():
    import gc
    gc.collect()
    torch.cuda.empty_cache()


def main():
    assert torch.cuda.is_available(), "PyTorch cannot see the graphics card. Send me this message."
    print("GPU:", torch.cuda.get_device_name(0))
    os.makedirs(OUT, exist_ok=True)
    every = [facts(s) for s in range(6000)]
    train_facts = [f for f in every if f["split"] == "train"]
    test_facts = [f for f in every if f["split"] == "test"][:TEST_CASES]

    # two real training steps first, so a memory or library error shows up in minutes
    tok, student = load(STUDENT)
    dummy = [(f, '{"hook": "a", "peak": "b", "leader": "c", "action": "d"}') for f in train_facts[:8]]
    result = trainer(tok, with_lora(student), dummy, os.path.join(OUT, "smoke"), max_steps=2, save_strategy="no").train()
    assert result.training_loss == result.training_loss, "the loss is NaN. Send me this message."
    generate(tok, student, test_facts[:BATCH], 0.0)
    del student
    free()
    print("SMOKE ok")

    path = os.path.join(OUT, "story_pairs.jsonl")
    done, kept = 0, []
    if os.path.exists(path):
        with open(path) as fh:
            for line in fh:
                row = json.loads(line)
                done = row["next"]
                kept += [tuple(p) for p in row["kept"]]
    if len(kept) < PAIRS_WANTED and done < len(train_facts):
        tok, teacher = load(TEACHER)
        start, first = time.time(), done
        while len(kept) < PAIRS_WANTED and done < len(train_facts):
            batch = train_facts[done:done + BATCH]
            good = [(f, a) for f, a in zip(batch, generate(tok, teacher, batch, 0.9)) if not failures(a, f)]
            done += len(batch)
            kept += good
            with open(path, "a") as fh:
                fh.write(json.dumps({"next": done, "kept": good}) + "\n")
            print(f"TEACHER kept {len(kept)}/{PAIRS_WANTED} after {done} tries, {(time.time() - start) / (done - first):.1f}s each")
        del teacher
        free()
    assert len(kept) >= 100, "the teacher's answers pass too rarely to train on. Send me the TEACHER lines."

    tok, student = load(STUDENT)
    base = score(tok, student, test_facts, "base")
    run = os.path.join(OUT, "story_lora")
    final = os.path.join(run, "final")
    if os.path.isdir(final):
        student = PeftModel.from_pretrained(student, final)
    else:
        student = with_lora(student)
        last = get_last_checkpoint(run) if os.path.isdir(run) else None
        trainer(tok, student, kept, run).train(resume_from_checkpoint=last)
        student.save_pretrained(final)
    student.config.use_cache = True
    tuned = score(tok, student, test_facts, "lora")
    summary = {"base": base, "lora": tuned, "train_examples": len(kept), "teacher": TEACHER, "student": STUDENT}
    with open(os.path.join(OUT, "summary.json"), "w") as fh:
        json.dump(summary, fh, indent=1)
    print("SUMMARY", json.dumps(summary))


if __name__ == "__main__":
    main()
