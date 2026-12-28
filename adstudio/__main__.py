import argparse
import json
from pathlib import Path

from . import assemble, providers, storyboard


def main():
    ap = argparse.ArgumentParser(prog="adstudio")
    ap.add_argument("brief", type=Path)
    ap.add_argument("-o", "--out", default="ad.mp4")
    ap.add_argument("--seconds", type=float, default=15)
    ap.add_argument("--voice", help="narration audio file to mux in")
    ap.add_argument("--plan-only", action="store_true", help="print the shot list and stop")
    args = ap.parse_args()
    brief = json.loads(args.brief.read_text())
    brief["images"] = [str(args.brief.parent / p) for p in brief.get("images", [])]
    shots = storyboard.build(brief, args.seconds)
    if args.plan_only:
        print(json.dumps(storyboard.to_dicts(shots), indent=2))
        return
    assemble.render(shots, providers.StillMotion(), args.out, voice=args.voice)
    print(args.out)


if __name__ == "__main__":
    main()
