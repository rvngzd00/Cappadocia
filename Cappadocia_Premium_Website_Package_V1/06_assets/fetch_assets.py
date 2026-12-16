#!/usr/bin/env python3
"""Run only on a network-enabled machine with permission to reproduce the selected media. Requires Pillow for validation/optimization."""
import argparse, json, pathlib, urllib.request, io, hashlib
from PIL import Image, ImageOps
p=argparse.ArgumentParser();p.add_argument('--permission-confirmed',action='store_true');p.add_argument('--ids',nargs='+',required=True);p.add_argument('--public-approved',action='store_true',help='Use ONLY with written public commercial license for each selected asset');a=p.parse_args()
if not a.permission_confirmed:p.error('Obtain permission for the specific images first.')
root=pathlib.Path(__file__).resolve().parents[1]; path=root/'06_assets/asset_manifest.json'; m=json.loads(path.read_text()); errors=[]
for x in m['assets']:
 if x['id'] not in a.ids:continue
 try:
  req=urllib.request.Request(x['sourceUrl'],headers={'User-Agent':'Cappadocia-asset-preparation/1.0'})
  with urllib.request.urlopen(req,timeout=25) as r: data=r.read(30*1024*1024+1)
  if len(data)>30*1024*1024:raise ValueError('Asset too large')
  im=Image.open(io.BytesIO(data));im.load(); original=root/x['plannedOriginalPath']; original.parent.mkdir(parents=True,exist_ok=True); original.write_bytes(data)
  im=ImageOps.exif_transpose(im).convert('RGB'); x['originalResolution']=list(im.size)
  out=root/x['plannedOptimizedPath'];out.parent.mkdir(parents=True,exist_ok=True);im.thumbnail((1920,1920));im.save(out,'WEBP',quality=84)
  variants=[]
  for w in (480,768,1280):
   if im.width<=w:continue
   v=im.copy();v.thumbnail((w,w*3)); f=out.with_name(out.stem+f'-{w}.webp');v.save(f,'WEBP',quality=82);variants.append(str(f.relative_to(root)))
  x.update(originalPath=str(original.relative_to(root)),optimizedPath=str(out.relative_to(root)),variants=variants,sha256=hashlib.sha256(data).hexdigest(),downloadStatus='DOWNLOADED',publicUseApproved=a.public_approved,rights='USER_CONFIRMED_PUBLIC_PERMISSION' if a.public_approved else 'USER_CONFIRMED_PRIVATE_PERMISSION')
 except Exception as e:errors.append(f"{x['id']}: {e}")
m['downloadedCount']=sum(x['downloadStatus']=='DOWNLOADED' for x in m['assets']);m['publicApprovedCount']=sum(x['publicUseApproved'] for x in m['assets']);path.write_text(json.dumps(m,indent=2,ensure_ascii=False)+'\n'); print('Errors:',errors);raise SystemExit(bool(errors))
