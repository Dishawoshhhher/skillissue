#!/usr/bin/env python3
"""
emote-forge own-key generator. Standard library only, no installs.

Reads the API key from a local .env (next to this repo root) or the environment,
sends the sheet prompt plus optional reference images to the chosen provider,
and saves the returned PNG.

Usage:
  python scripts/generate.py --provider openai --prompt-file prompt.txt --out output/sheet.png [--ref face.png ...]
  python scripts/generate.py --provider gemini --prompt-file prompt.txt --out output/sheet.png [--ref face.png ...]
  add --transparent for a transparent-background sheet (GPT Image 2 native alpha; OpenAI provider only)

Env (in .env or exported):
  OPENAI_API_KEY, OPENAI_IMAGE_MODEL (default gpt-image-2)
  GEMINI_API_KEY, GEMINI_IMAGE_MODEL (default gemini-3-pro-image-preview)

The key is never printed, never logged, never written anywhere.
"""

import argparse
import base64
import json
import mimetypes
import os
import sys
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_env():
    env_path = ROOT / ".env"
    if not env_path.exists():
        return
    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key, value = key.strip(), value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def require(name):
    value = os.environ.get(name, "").strip()
    if not value:
        sys.exit(
            f"Missing {name}. Put it in {ROOT / '.env'} (see .env.example) "
            f"or export it in your shell. Do not paste keys into chat."
        )
    return value


def http_json(url, headers, body, timeout=600):
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", errors="replace")
        sys.exit(f"HTTP {e.code} from provider:\n{detail[:2000]}")


def multipart(fields, files):
    boundary = "----emoteforge" + uuid.uuid4().hex
    lines = []
    for name, value in fields:
        lines.append(f"--{boundary}\r\n".encode())
        lines.append(f'Content-Disposition: form-data; name="{name}"\r\n\r\n'.encode())
        lines.append(f"{value}\r\n".encode())
    for name, path in files:
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        lines.append(f"--{boundary}\r\n".encode())
        lines.append(
            f'Content-Disposition: form-data; name="{name}"; filename="{Path(path).name}"\r\n'
            f"Content-Type: {ctype}\r\n\r\n".encode()
        )
        lines.append(Path(path).read_bytes())
        lines.append(b"\r\n")
    lines.append(f"--{boundary}--\r\n".encode())
    return b"".join(lines), f"multipart/form-data; boundary={boundary}"


def run_openai(prompt, refs, size, quality, transparent=False):
    key = require("OPENAI_API_KEY")
    model = os.environ.get("OPENAI_IMAGE_MODEL", "gpt-image-2").strip() or "gpt-image-2"
    auth = {"Authorization": f"Bearer {key}"}
    if refs:
        fields = [("model", model), ("prompt", prompt), ("size", size), ("quality", quality), ("n", "1")]
        if transparent:
            fields += [("background", "transparent"), ("output_format", "png")]
        files = [("image[]", r) for r in refs]
        body, ctype = multipart(fields, files)
        data = http_json("https://api.openai.com/v1/images/edits", {**auth, "Content-Type": ctype}, body)
    else:
        payload = {"model": model, "prompt": prompt, "size": size, "quality": quality, "n": 1}
        if transparent:
            payload["background"] = "transparent"
            payload["output_format"] = "png"
        body = json.dumps(payload).encode()
        data = http_json("https://api.openai.com/v1/images/generations", {**auth, "Content-Type": "application/json"}, body)
    item = data["data"][0]
    if "b64_json" in item:
        return base64.b64decode(item["b64_json"])
    if "url" in item:
        with urllib.request.urlopen(item["url"], timeout=300) as r:
            return r.read()
    sys.exit("OpenAI returned no image payload.")


def run_gemini(prompt, refs, aspect, image_size):
    key = require("GEMINI_API_KEY")
    model = os.environ.get("GEMINI_IMAGE_MODEL", "gemini-3-pro-image-preview").strip() or "gemini-3-pro-image-preview"
    parts = [{"text": prompt}]
    for r in refs:
        ctype = mimetypes.guess_type(r)[0] or "image/png"
        parts.append({"inline_data": {"mime_type": ctype, "data": base64.b64encode(Path(r).read_bytes()).decode()}})
    payload = {
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {
            "responseModalities": ["IMAGE"],
            "imageConfig": {"aspectRatio": aspect, "imageSize": image_size},
        },
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    headers = {"Content-Type": "application/json", "x-goog-api-key": key}
    data = http_json(url, headers, json.dumps(payload).encode())
    for cand in data.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            blob = part.get("inlineData") or part.get("inline_data")
            if blob and blob.get("data"):
                return base64.b64decode(blob["data"])
    sys.exit(f"Gemini returned no image. Response head:\n{json.dumps(data)[:1500]}")


def main():
    ap = argparse.ArgumentParser(description="emote-forge own-key sheet generator")
    ap.add_argument("--provider", choices=["openai", "gemini"], required=True)
    ap.add_argument("--prompt-file", required=True, help="text file with the full approved sheet prompt")
    ap.add_argument("--out", required=True, help="output PNG path")
    ap.add_argument("--ref", action="append", default=[], help="reference image (face, character, style); repeatable")
    ap.add_argument("--size", default="1536x1024", help="OpenAI size (default 1536x1024 = 3:2)")
    ap.add_argument("--quality", default="high", help="OpenAI quality (default high)")
    ap.add_argument("--aspect", default="3:2", help="Gemini aspect ratio (default 3:2)")
    ap.add_argument("--image-size", default="2K", help="Gemini image size: 1K, 2K, 4K (default 2K)")
    ap.add_argument("--transparent", action="store_true", help="transparent background (GPT Image 2 native alpha, OpenAI only)")
    args = ap.parse_args()

    load_env()
    prompt = Path(args.prompt_file).read_text(encoding="utf-8").strip()
    if not prompt:
        sys.exit("Prompt file is empty.")
    for r in args.ref:
        if not Path(r).exists():
            sys.exit(f"Reference not found: {r}")

    if args.provider == "openai":
        png = run_openai(prompt, args.ref, args.size, args.quality, args.transparent)
    else:
        if args.transparent:
            sys.exit("Transparent backgrounds need GPT Image 2 (OpenAI). Use --provider openai, or generate the solid sheet with Gemini.")
        png = run_gemini(prompt, args.ref, args.aspect, args.image_size)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(png)
    print(f"Saved {out} ({len(png)} bytes)")


if __name__ == "__main__":
    main()
