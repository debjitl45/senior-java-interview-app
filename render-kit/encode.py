# encode.py prompts.json : {key: prompt} -> emb/<key>.pt
import json, sys, os, torch, time
from transformers import AutoTokenizer, AutoModelForCausalLM, AutoModel
P=json.load(open(sys.argv[1])); P={k:v for k,v in P.items() if not os.path.exists(f'emb/{k}.pt') or '-f' in sys.argv}
if not P: sys.exit()
tok=AutoTokenizer.from_pretrained('model/tokenizer')
t=time.time(); m=AutoModel.from_pretrained('model/text_encoder',torch_dtype=torch.bfloat16,low_cpu_mem_usage=True).eval(); print('load',time.time()-t,flush=True)
with torch.inference_mode():
  for k,v in P.items():
    s=tok.apply_chat_template([{'role':'user','content':v}],tokenize=False,add_generation_prompt=True,enable_thinking=True)
    ids=tok(s,return_tensors='pt',truncation=True,max_length=512)
    h=m(**ids,output_hidden_states=True).hidden_states[-2][0]
    torch.save(h.clone(),f'emb/{k}.pt')
print('encoded',len(P),time.time()-t,flush=True)
