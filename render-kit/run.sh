#!/bin/bash
# Temporary: renders one share of the game's fictional portraits and places, and pushes them to render-out/.
# usage: run.sh <w1..w5>   (ATTR = commit trailer lines)
set -u
W=$1; K=$(cd "$(dirname "$0")" && pwd); REPO=$(dirname "$K"); D=${RENDER_DIR:-/tmp/render-$W}; BR=claude/ecstatic-mendel-r9neqt
mkdir -p $D/{model,emb,raw,tf16}; cd $D; exec > >(tee -a $D/log) 2>&1
[ -x venv/bin/python ] || uv venv -q -p 3.13 venv || uv venv -q venv
VIRTUAL_ENV=$D/venv uv pip install -q torch==2.9.1 diffusers==0.39.0 transformers==4.57.6 accelerate==1.16.0 safetensors==0.8.0 numpy==2.2.6 pillow==13.0.0 huggingface-hub==0.36.2 tokenizers==0.22.2 & PIP=$!
R=ai/z-image-turbo; export R
tok(){ curl -s "https://auth.docker.io/token?service=registry.docker.io&scope=repository:$1:pull" | python3 -I -c 'import sys,json;print(json.load(sys.stdin)["token"])'; }
get(){ f=model/$2; mkdir -p $(dirname $f); [ -f $f.ok ] && return; for i in 1 2 3 4 5 6 7 8; do T=$(tok $R); curl -sL -C - --fail -H "Authorization: Bearer $T" -o $f https://registry-1.docker.io/v2/$R/blobs/$1; [ "$(stat -c %s $f 2>/dev/null)" = "$3" ] && { touch $f.ok; echo "ok $f"; return; }; sleep 3; done; echo "FAIL $f"; }
export -f tok get
curl -s -H "Authorization: Bearer $(tok $R)" -H "Accept: application/vnd.oci.image.manifest.v1+json, application/vnd.docker.distribution.manifest.v2+json" https://registry-1.docker.io/v2/$R/manifests/safetensors | python3 -I -c '
import sys,json
for l in json.load(sys.stdin)["layers"]: print(l["digest"], l["annotations"]["org.cncf.model.filepath"], l["size"])' > layers.txt
[ -s layers.txt ] || { echo "FAIL manifest"; exit 1; }
grep -v " transformer/diffusion.*safetensors " layers.txt | xargs -P 4 -L 1 bash -c 'get $0 $1 $2'
(grep " transformer/diffusion.*safetensors " layers.txt | xargs -P 3 -L 1 bash -c 'get $0 $1 $2') & TF=$!
wait $PIP || { echo "FAIL pip"; exit 1; }
[ -f encoded ] || { venv/bin/python $K/encode.py $K/prompts-$W.json && touch encoded || { echo "FAIL encode"; exit 1; }; }
rm -rf model/text_encoder; wait $TF
[ -f converted ] || { venv/bin/python $K/convert.py && touch converted && rm -f model/transformer/*.safetensors || { echo "FAIL convert"; exit 1; }; }
for c in $K/crops/*.webp; do venv/bin/python - $c raw/$(basename ${c%.webp}).crop.png <<'P'
import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2])
P
done
ship(){ venv/bin/python - $REPO/render-out <<'P'
import sys,glob,os; from PIL import Image
o=sys.argv[1]; os.makedirs(o,exist_ok=True)
for f in glob.glob('raw/*.png'):
    d=f"{o}/{os.path.basename(f)[:-4]}.webp"
    if f.endswith('.crop.png') or os.path.exists(d): continue
    try: Image.open(f).convert('RGB').save(d,quality=93,method=6)
    except Exception as e: print('later',f,e)
P
cd $REPO; git add render-out; if ! git diff --cached --quiet; then git commit -q -m "Render output $W" ${ATTR:+-m "$ATTR"}; fi
for i in 1 2 3 4 5 6 7 8; do
  git fetch -q origin $BR && { git rebase -q FETCH_HEAD || git rebase --abort; }
  [ "$(git rev-parse HEAD)" = "$(git rev-parse FETCH_HEAD)" ] && break
  git push -q origin HEAD:$BR && break; sleep $((RANDOM%5+2)); done
cd $D; echo "shipped $(ls $REPO/render-out | wc -l) files"; }
venv/bin/python $K/gen.py $K/jobs-$W.json & G=$!
while kill -0 $G 2>/dev/null; do for i in $(seq 24); do kill -0 $G 2>/dev/null || break; sleep 10; done; ship; done
wait $G; echo "GEN EXIT $?"; ship; echo "ALL DONE $W $(ls raw | grep -vc crop) images"
