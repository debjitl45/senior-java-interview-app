# gen.py jobs.json : list of {emb,out,w,h,seed,steps?,init?,strength?}. Skips outputs that exist. Re-reads the job file until it's all done.
import json, sys, os, torch, time
from PIL import Image
from diffusers import ZImagePipeline, ZImageImg2ImgPipeline, ZImageTransformer2DModel, AutoencoderKL, FlowMatchEulerDiscreteScheduler
torch.set_num_threads(4)
t=time.time()
tf=ZImageTransformer2DModel.from_pretrained('tf16',torch_dtype=torch.bfloat16,low_cpu_mem_usage=True).eval()
vae=AutoencoderKL.from_pretrained('model/vae',torch_dtype=torch.float32).eval()
_enc=vae.encode; vae.encode=lambda x,*a,**k: _enc(x.float(),*a,**k)
sch=FlowMatchEulerDiscreteScheduler.from_pretrained('model/scheduler')
a=ZImagePipeline(sch,vae,None,None,tf); b=ZImageImg2ImgPipeline(sch,vae,None,None,tf)
for p in (a,b): p.set_progress_bar_config(disable=True)
print('load',round(time.time()-t),flush=True)
while True:
    jobs=[j for f in sys.argv[1:] for j in (json.load(open(f)) if os.path.exists(f) else [])]
    todo=[j for j in jobs if not os.path.exists(j['out']) and os.path.exists(f"emb/{j['emb']}.pt") and (not j.get('init') or os.path.exists(j['init']))]
    if not todo: break
    j=todo[0]; t=time.time()
    e=[torch.load(f"emb/{j['emb']}.pt").to(torch.bfloat16)]
    g=torch.Generator().manual_seed(j['seed']); kw=dict(prompt_embeds=e,negative_prompt_embeds=[],guidance_scale=0.0,generator=g,num_inference_steps=j.get('steps',9),width=j['w'],height=j['h'],output_type='pil')
    try:
        with torch.inference_mode():
            if j.get('init'):
                im=Image.open(j['init']).convert('RGB').resize((j['w'],j['h']),Image.LANCZOS)
                r=b(image=im,strength=j['strength'],**kw).images[0]
            else: r=a(**kw).images[0]
        r.save(j['out'])
        print(j['out'],round(time.time()-t),'s',flush=True)
    except Exception as ex:
        print('ERR',j['out'],repr(ex)[:400],flush=True); open(j['out']+'.err','w').write(repr(ex)); raise
print('all done',flush=True)
