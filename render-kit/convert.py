import json, os, sys, torch
from safetensors import safe_open
from safetensors.torch import save_file
src='model/transformer'; dst='tf16'; os.makedirs(dst,exist_ok=True)
idx=json.load(open(f'{src}/diffusion_pytorch_model.safetensors.index.json'))
wm={}
for sh in sorted(set(idx['weight_map'].values())):
    out={}
    with safe_open(f'{src}/{sh}','pt') as f:
        for k in f.keys():
            out[k]=f.get_tensor(k).to(torch.bfloat16)
            wm[k]=sh
    save_file(out,f'{dst}/{sh}',metadata={'format':'pt'}); print(sh,len(out),flush=True); del out
json.dump({'metadata':{},'weight_map':wm},open(f'{dst}/diffusion_pytorch_model.safetensors.index.json','w'))
os.system(f'cp {src}/config.json {dst}/')
