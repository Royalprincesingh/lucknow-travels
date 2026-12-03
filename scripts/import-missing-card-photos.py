"""Import only matching, native-resolution Commons photographs for missing cards."""
import json, io, pathlib, urllib.request, urllib.parse, tempfile, re, html
from PIL import Image, ImageOps
ROOT=pathlib.Path(__file__).resolve().parents[1]
TARGETS=[
 ("Vrindavan|Uttar Pradesh","vrindavan",["Prem mandir at vrindavan.jpg","Prem Mandir vrindavan.jpg","PREM MANDIR Virandavan.jpg","Prem Mandir Vrindavan Mathura.jpg","Prem Mandir, Vrindavan.jpg"]),
 ("Chota Imambara|Lucknow, Uttar Pradesh","chota-imambara",["Chota Imambara Lucknow.JPG","Chota.Imambara.jpg","Chhota Imambara in Lucknow, UP.jpg"]),
 ("Gorakhpur|Uttar Pradesh","gorakhpur",["Gorakhnath mandir in Gorakhpur.jpg","Gorakhnath temple, gorakhpur.jpg","Gorakhnath Main Temple.jpg","Gorakhnath Temple.jpg"]),
 ("Jhansi|Uttar Pradesh","jhansi",["Jhansi fort in Jhansi 02.jpg","Jhansi fort in Jhansi 01.jpg","Jhansi Fort.jpg","Jhansi fort and view of jhansi city.jpg"]),
 ("Jama Masjid|Agra, Uttar Pradesh","jama-masjid-agra",["Jami Masjid Agra.jpg","Jami Masjid, Agra.jpg","Jama Masjid in Agra.jpg"]),
 ("Chitrakoot|Uttar Pradesh","chitrakoot",["Ramghat at chitrakoot.jpg","GUPT GODAVARI AT CHITRAKOOT.jpg"])
]
HEADERS={"User-Agent":"LucknowTravelsPhotoImport/1.1 (licensed travel images; contact lko.travels@gmail.com)"}
def request(url,maxbytes):
    with urllib.request.urlopen(urllib.request.Request(url,headers=HEADERS),timeout=25) as r:
        raw=r.read(maxbytes+1)
    if len(raw)>maxbytes: raise ValueError("Download too large")
    return raw
def plain(s):
    return html.unescape(re.sub(r"<[^>]*>"," ",s)).strip()
manifest=ROOT/"lib/photo-upgrades.json"
data=json.loads(manifest.read_text())
data.setdefault("credits",{})
for key,slug,names in TARGETS:
    base="destinations/"+slug
    target=ROOT/"public/assets"/(base+".webp")
    if target.exists() or key in data["destinations"]: continue
    try:
        query=urllib.parse.urlencode({"action":"query","titles":"|".join("File:"+n for n in names),"prop":"imageinfo","iiprop":"url|size|mime|extmetadata","format":"json","formatversion":2})
        pages=json.loads(request("https://commons.wikimedia.org/w/api.php?"+query,3*1024*1024))["query"]["pages"]
        candidates=[]
        for page in pages:
            if not page.get("imageinfo"): continue
            info=page["imageinfo"][0]
            meta=info["extmetadata"]
            license=meta.get("LicenseShortName",{}).get("value","")
            license_url=meta.get("LicenseUrl",{}).get("value","")
            author=plain(meta.get("Artist",{}).get("value",""))
            if not re.fullmatch(r"CC BY(?:-SA)? (?:2\.0|2\.5|3\.0|4\.0)",license): continue
            if not license_url.startswith(("https://creativecommons.org/licenses/","http://creativecommons.org/licenses/")) or not author: continue
            if info["width"]<3840 or info["height"]<2160 or info["size"]>50*1024*1024: continue
            candidates.append((info,license,license_url,author))
        if not candidates: print("No eligible 4K source:",key); continue
        info,license,license_url,author=max(candidates,key=lambda x:x[0]["width"]*x[0]["height"])
        if not info["url"].startswith("https://upload.wikimedia.org/"): raise ValueError("Unexpected image host")
        im=ImageOps.exif_transpose(Image.open(io.BytesIO(request(info["url"],50*1024*1024)))).convert("RGB")
        if im.width<3840 or im.height<2160: raise ValueError("Not native 4K")
        with tempfile.TemporaryDirectory() as tmp:
            files=[]
            for w,h,q in [(3840,2160,90),(1280,720,85),(640,360,84)]:
                name=slug+("" if w==3840 else "-"+str(w))+".webp"
                p=pathlib.Path(tmp)/name
                ImageOps.fit(im,(w,h),method=Image.Resampling.LANCZOS).save(p,"WEBP",quality=q,method=4)
                with Image.open(p) as check: assert check.size==(w,h)
                files.append(p)
            target.parent.mkdir(parents=True,exist_ok=True)
            for p in files: (target.parent/p.name).write_bytes(p.read_bytes())
        data["destinations"][key]=slug
        data["responsive"][base]=[640,1280,3840]
        data["credits"][base]={"author":author,"source":info["descriptionurl"],"license":license,"licenseUrl":license_url,"changes":"Cropped and resized to WebP; adapted photograph distributed under the original license."}
        manifest.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
        print("Imported",key,im.size,license)
    except Exception as exc:
        print("Skipped",key,str(exc))
