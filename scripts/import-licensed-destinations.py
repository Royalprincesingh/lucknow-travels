"""Optional local import of original, openly licensed destination photography.
Never replaces an existing photo. Requires Pillow; run from repository root.
"""
import json, io, pathlib, urllib.request, tempfile
from PIL import Image, ImageOps
ROOT=pathlib.Path(__file__).resolve().parents[1]
SOURCES=[
 {"key":"Jodhpur|Rajasthan","slug":"jodhpur","author":"Kronnied","source":"https://commons.wikimedia.org/wiki/File:A_view_of_the_Mehrangarh_Fort,_Jodhpur,_Rajasthan.jpg","url":"https://upload.wikimedia.org/wikipedia/commons/f/fc/A_view_of_the_Mehrangarh_Fort%2C_Jodhpur%2C_Rajasthan.jpg"},
 {"key":"Mysuru|Karnataka","slug":"mysuru","author":"Gana P Nambiar","source":"https://commons.wikimedia.org/wiki/File:Exterior_of_the_Mysore_Palace,_Mysore,_Karnataka,_2018.jpg","url":"https://upload.wikimedia.org/wikipedia/commons/7/74/Exterior_of_the_Mysore_Palace%2C_Mysore%2C_Karnataka%2C_2018.jpg"}
]
manifest=ROOT/"lib/photo-upgrades.json"
data=json.loads(manifest.read_text())
data.setdefault("credits",{})
for item in SOURCES:
    base="destinations/"+item["slug"]
    target=ROOT/"public/assets"/(base+".webp")
    if target.exists() or item["key"] in data["destinations"]:
        print("Skipping existing",item["slug"])
        continue
    request=urllib.request.Request(item["url"],headers={"User-Agent":"LucknowTravelsPhotoImport/1.0 (licensed destination images; contact lko.travels@gmail.com)"})
    with urllib.request.urlopen(request,timeout=60) as response:
        raw=response.read(50*1024*1024+1)
    if len(raw)>50*1024*1024: raise ValueError("File exceeds 50 MB")
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert("RGB")
    if im.width<3840 or im.height<2160: raise ValueError("Source not 4K: "+item["slug"])
    with tempfile.TemporaryDirectory() as tmp:
        files=[]
        for w,h,q in [(3840,2160,90),(1280,720,85),(640,360,84)]:
            suffix="" if w==3840 else "-"+str(w)
            name=item["slug"]+suffix+".webp"
            path=pathlib.Path(tmp)/name
            ImageOps.fit(im,(w,h),method=Image.Resampling.LANCZOS).save(path,"WEBP",quality=q,method=5)
            with Image.open(path) as check:
                assert check.size==(w,h)
            files.append(path)
        target.parent.mkdir(parents=True,exist_ok=True)
        for path in files:
            (target.parent/path.name).write_bytes(path.read_bytes())
    data["destinations"][item["key"]]=item["slug"]
    data["responsive"][base]=[640,1280,3840]
    data["credits"][base]={"author":item["author"],"source":item["source"],"license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/","changes":"Cropped to 16:9 and resized to WebP; adapted photographs remain CC BY-SA 4.0."}
    manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
    print("Imported",item["slug"],im.size)
