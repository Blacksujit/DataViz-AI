"""Distil the tuned story writer into a model small enough for a phone (spec 020).

Run on a free GPU, in this order. Each step reads the files the one before it wrote into --out.
    python distill.py gate   --teacher-dir DIR          stops unless the teacher passes its own gate
    python distill.py data   --teacher-dir DIR          teacher writes the briefs; only passing lines are kept
    python distill.py train  --student 135M|360M        train, merge and score the student
    python distill.py export --student 135M|360M        GGUF, 8-bit and 4-bit, scored again after quantising
`gate` needs no GPU. DIR is the output of notebooks/training/train_story_writer.ipynb.
"""
import argparse, json, pathlib, subprocess, sys
from collections import Counter

from story_data import facts, failures, prompt

TEACHER_BASE = "Qwen/Qwen2.5-1.5B-Instruct"
STUDENTS = {"135M": "HuggingFaceTB/SmolLM2-135M-Instruct", "360M": "HuggingFaceTB/SmolLM2-360M-Instruct"}
TEACHER_GATE, STUDENT_GATE = 0.95, 0.95
MAX_DOWNLOAD_MB = 150
BRIEFS, HELD_OUT_BRIEFS = 20_000, 200
FIRST_SEED = 6000  # the teacher's own training and test briefs come from seeds below this


def held_out():
    """The same 200 briefs the teacher was scored on."""
    return [f for f in map(facts, range(FIRST_SEED)) if f["split"] == "test"][:HELD_OUT_BRIEFS]


def briefs(n=BRIEFS):
    """New briefs for the teacher to write. None comes from a held-out business."""
    out, seed = [], FIRST_SEED
    while len(out) < n:
        f = facts(seed)
        seed += 1
        if f["split"] == "train":
            out.append(f)
    return out


def score(pairs):
    """Share of (facts, answer) pairs that break no rule, and how often each rule was broken."""
    bad = [failures(a, f) for f, a in pairs]
    return sum(not b for b in bad) / len(bad) if bad else 0.0, Counter(x for b in bad for x in b)


def check_teacher(teacher_dir):
    """The adapter folder, after checking the saved held-out answers. Exits if the teacher has not passed."""
    root = pathlib.Path(teacher_dir)
    rows = json.loads((root / "lora.json").read_text())
    rate, broken = score([(r["facts"], r["answer"]) for r in rows])
    print("TEACHER", json.dumps({"pass": round(rate, 4), "briefs": len(rows), "broken": broken}))
    if len(rows) < HELD_OUT_BRIEFS or rate < TEACHER_GATE:
        sys.exit(f"Teacher gate not met: {rate:.1%} of {len(rows)} (need {TEACHER_GATE:.0%} of {HELD_OUT_BRIEFS}). Do not distil.")
    return str(root / "story_lora" / "final")


def load(name, adapter=None):
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer
    tok = AutoTokenizer.from_pretrained(name, padding_side="left")
    model = AutoModelForCausalLM.from_pretrained(name, torch_dtype=torch.float16, device_map={"": 0})
    if adapter:
        from peft import PeftModel
        model = PeftModel.from_pretrained(model, adapter).merge_and_unload()
    return tok, model


def chat(tok, f):
    return tok.apply_chat_template([{"role": "user", "content": prompt(f)}], tokenize=False, add_generation_prompt=True)


def generate(tok, model, items, temperature=0.0, batch=64):
    import torch
    if tok.pad_token_id is None:
        tok.pad_token = tok.eos_token
    model.eval()
    out = []
    for i in range(0, len(items), batch):
        enc = tok([chat(tok, f) for f in items[i:i + batch]], return_tensors="pt", padding=True, add_special_tokens=False).to(model.device)
        sampling = dict(do_sample=True, temperature=temperature, top_p=0.95) if temperature else dict(do_sample=False)
        with torch.no_grad():
            ids = model.generate(**enc, max_new_tokens=200, pad_token_id=tok.pad_token_id, **sampling)
        out += tok.batch_decode(ids[:, enc["input_ids"].shape[1]:], skip_special_tokens=True)
    return out


def make_data(teacher_dir, out):
    tok, teacher = load(TEACHER_BASE, check_teacher(teacher_dir))
    items = briefs()
    pairs = list(zip(items, generate(tok, teacher, items, temperature=0.7)))
    kept = [(f, a) for f, a in pairs if not failures(a, f)]
    with open(out / "distill_pairs.jsonl", "w") as fh:
        for f, a in kept:
            fh.write(json.dumps({"facts": f, "answer": a}) + "\n")
    print("DATA", json.dumps({"briefs": len(items), "kept": len(kept), "broken": score(pairs)[1]}))


def train(student, out):
    import torch
    from transformers import Trainer, TrainingArguments
    rows = [json.loads(line) for line in (out / "distill_pairs.jsonl").read_text().splitlines()]
    tok, model = load(STUDENTS[student])
    model = model.float()  # small enough to train whole; fp16 training needs float32 weights
    if tok.pad_token_id is None:
        tok.pad_token = tok.eos_token

    def encode(r):
        x = tok(chat(tok, r["facts"]), add_special_tokens=False)["input_ids"]
        y = tok(r["answer"].strip() + tok.eos_token, add_special_tokens=False)["input_ids"]
        return {"input_ids": x + y, "labels": [-100] * len(x) + y}

    def collate(batch):
        n = max(len(r["input_ids"]) for r in batch)
        pad = lambda key, v: torch.tensor([r[key] + [v] * (n - len(r[key])) for r in batch])
        mask = torch.tensor([[1] * len(r["input_ids"]) + [0] * (n - len(r["input_ids"])) for r in batch])
        return {"input_ids": pad("input_ids", tok.pad_token_id), "labels": pad("labels", -100), "attention_mask": mask}

    args = TrainingArguments(str(out / f"student_{student}_ckpt"), per_device_train_batch_size=16, num_train_epochs=3,
                             learning_rate=5e-5, warmup_steps=100, lr_scheduler_type="cosine", fp16=True,
                             logging_steps=50, save_strategy="epoch", save_total_limit=1, report_to="none", seed=0)
    test = held_out()
    base, _ = score(list(zip(test, generate(tok, model.half(), test))))
    model.float()
    Trainer(model=model, args=args, train_dataset=[encode(r) for r in rows], data_collator=collate).train()
    model.save_pretrained(out / f"student_{student}")
    tok.save_pretrained(out / f"student_{student}")
    rate, broken = score(list(zip(test, generate(tok, model.half(), test))))
    print("STUDENT", json.dumps({"model": student, "untrained": base, "trained": rate, "examples": len(rows), "broken": broken}))


def export(student, out, llama_cpp):
    """Convert, quantise and re-score on the processor, which is closer to a phone than the GPU is."""
    from llama_cpp import Llama
    llama, source = pathlib.Path(llama_cpp), out / f"student_{student}"
    f16 = out / f"writer-{student}-f16.gguf"
    subprocess.run([sys.executable, str(llama / "convert_hf_to_gguf.py"), str(source), "--outfile", str(f16), "--outtype", "f16"], check=True)
    test = held_out()
    for kind in ("Q8_0", "Q4_K_M"):
        gguf = out / f"writer-{student}-{kind}.gguf"
        subprocess.run([str(llama / "build/bin/llama-quantize"), str(f16), str(gguf), kind], check=True)
        model = Llama(model_path=str(gguf), n_ctx=1024, verbose=False)
        answers = [model.create_chat_completion([{"role": "user", "content": prompt(f)}], temperature=0, max_tokens=200)
                   ["choices"][0]["message"]["content"] for f in test]
        rate, broken = score(list(zip(test, answers)))
        mb = gguf.stat().st_size / 1e6
        print("EXPORT", json.dumps({"model": student, "quant": kind, "mb": round(mb, 1), "pass": rate,
                                    "ships": rate >= STUDENT_GATE and mb <= MAX_DOWNLOAD_MB, "broken": broken}))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("step", choices=["gate", "data", "train", "export"])
    ap.add_argument("--teacher-dir")
    ap.add_argument("--student", choices=list(STUDENTS), default="135M")
    ap.add_argument("--out", default="out")
    ap.add_argument("--llama-cpp", default="llama.cpp")
    a = ap.parse_args()
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    if a.step in ("gate", "data") and not a.teacher_dir:
        ap.error("--teacher-dir is required")
    if a.step == "gate":
        check_teacher(a.teacher_dir)
    elif a.step == "data":
        make_data(a.teacher_dir, out)
    elif a.step == "train":
        train(a.student, out)
    else:
        export(a.student, out, a.llama_cpp)
