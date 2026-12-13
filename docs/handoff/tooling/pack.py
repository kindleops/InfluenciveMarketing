import json,os,re,subprocess,shutil,glob
P=os.getcwd();OUT=P+'/archive';shutil.rmtree(OUT,ignore_errors=True)
CAT={"01-homepage-and-navigation":["home","nav"],"02-engineering":["frontend","backend","fullstack"],"03-ai-and-intelligence":["agents","customai","intelligence"],
"04-automation":["automation","integrations"],"05-seo-and-growth":["seo","localseo","paid","social","email","cro"],"06-creative-and-branding":["branding","productdesign"],
"07-industries":["ind-realestate","ind-hospitality","ind-ecommerce","ind-fintech","ind-homeservices"],"08-portfolio":["work-index","work-agntei","work-signpro"],
"09-solutions-and-managed-services":["managed","solutions","solution-leadgen"],"10-project-architect-and-conversion":["architect","start","signin"],"11-client-workspace":["portal"]}
SHOTCAT=[("01-homepage-and-navigation",r"^(home|about|approach|capabilities|build|automate|grow|services|this_page_does_not_exist|privacy|terms)$"),
("02-engineering",r"^services_(frontend|backend|web_app)"),("03-ai-and-intelligence",r"^(services_(ai_agent|custom_ai)|intelligence)"),
("04-automation",r"^(automations|services_(workflow|ai_automation|marketing_automation))"),
("05-seo-and-growth",r"^(services_(seo|local_seo|paid|social|email|cro|content|marketing_analytics)|answers|guides|research|insights|playbooks|compare|alternatives|use_cases|locations)"),
("06-creative-and-branding",r"^services_(branding|web_design)"),("07-industries",r"^industries"),("08-portfolio",r"^work"),
("09-solutions-and-managed-services",r"^(solutions|managed_services)"),("10-project-architect-and-conversion",r"^(architect|start|sign_in|account|p_|portal_invite)"),
("11-client-workspace",r"^(portal|workspace_(login|pipeline|opportunities|contacts|companies|tasks|intelligence|notifications|projects|proposals)$|workspace$|workspace_(companies|contacts|opportunities)_)")]
EXCL=re.compile(r'readiness|commercial|catalog|decisions|billing|revenue|agreements|settings|integrations$|account_security|automation_templates|workspace_automation$')
routes={x['name']:x for x in json.load(open('record-list.json'))}
def probe(f):
    o=json.loads(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration:stream=width,height','-of','json',f],capture_output=True,text=True).stdout)
    s=o['streams'][0];return float(o['format']['duration']),s['width'],s['height']
man={"generated":"2026-12-13","source":"Ascervon Phase II audit, local production build of commit ab8f344 with fictional fixture data","notes":["Desktop recordings were captured at 1440x900 CSS px (DPR 1); mobile at 390x844 CSS px. Originals are included unchanged (not re-encoded).","Each recording scrolls the full page and operates the demonstration's own controls (buttons, tabs, inputs inside the demo frame); the nav recording opens the menus.","Contact sheets: 16 frames each, evenly spaced; each frame is stamped with its timestamp (mm:ss.s)."],"recordings":[],"screenshots":[]}
for cat,names in CAT.items():
    d=f"{OUT}/{cat}";os.makedirs(d+'/recordings',exist_ok=True);os.makedirs(d+'/contact-sheets',exist_ok=True)
    for n in names:
        for view in ['desktop','mobile']:
            src=f"rec/{n}__{view}.mp4"
            if not os.path.exists(src):continue
            r=routes[n];slug=(r['route'].strip('/').replace('/','_') or 'home')
            inter='menu-open-and-hover' if r.get('menu') else 'scroll-full-page-and-operate-demo-controls'
            base=f"{slug}__{view}__{inter}"
            tgt=f"{cat}/recordings/{base}.mp4" if view=='desktop' else f"12-mobile-experiences/recordings/{base}.mp4"
            os.makedirs(os.path.dirname(f"{OUT}/{tgt}"),exist_ok=True);shutil.copy(src,f"{OUT}/{tgt}")
            dur,w,h=probe(src)
            sheet=tgt.replace('/recordings/','/contact-sheets/').replace('.mp4','.jpg');os.makedirs(os.path.dirname(f"{OUT}/{sheet}"),exist_ok=True)
            vf=f"fps=16/{dur},scale={'720' if view=='desktop' else '300'}:-2,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='%{{pts\\:hms}}':x=8:y=8:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6,tile=4x4:padding=4:color=white"
            # pts after fps filter is in frame units of the new rate; use setpts to map back to source seconds
            vf=f"fps=16/{dur},setpts=N*{dur/16}/TB,"+vf.split(',',1)[1]
            subprocess.run(['ffmpeg','-loglevel','error','-y','-i',src,'-vf',vf,'-frames:v','1','-q:v','4',f"{OUT}/{sheet}"])
            man['recordings'].append({"file":tgt,"route":r['route'],"viewport":view,"resolution":f"{w}x{h}","duration_s":round(dur,1),"interactions":inter.replace('-',' '),"contact_sheet":sheet,"sheet_frame_times_s":[round(i*dur/16,1) for i in range(16)]})
for f in sorted(glob.glob('shots/*.jpg')):
    b=os.path.basename(f);slug,rest=b.split('__');view,kind,_=rest.split('.')
    if EXCL.search(slug):continue
    cat=next((c for c,rx in SHOTCAT if re.search(rx,slug)),None)
    if not cat:continue
    if slug.startswith('workspace') and cat=='11-client-workspace' and EXCL.search(slug):continue
    tcat=cat if view=='desktop' else '12-mobile-experiences'
    tgt=f"{tcat}/screenshots/{slug}__{view}__{'first-viewport' if kind=='top' else 'full-page'}.jpg"
    os.makedirs(os.path.dirname(f"{OUT}/{tgt}"),exist_ok=True);shutil.copy(f,f"{OUT}/{tgt}")
    man['screenshots'].append({"file":tgt,"route_slug":slug,"viewport":view,"kind":kind})
# scorecards (scrubbed)
SENS=re.compile(r'credential|public repo|repository is public|exposure',re.I)
os.makedirs(OUT+'/00-scorecards-and-audit',exist_ok=True)
def scrub(v):
    if isinstance(v,str): return '[security detail withheld]' if SENS.search(v) else v
    if isinstance(v,list): return [scrub(x) for x in v]
    if isinstance(v,dict): return {k:scrub(x) for k,x in v.items()}
    return v
for f in glob.glob('score/pod*.json'): json.dump(scrub(json.load(open(f))),open(OUT+'/00-scorecards-and-audit/'+os.path.basename(f),'w'),indent=1)
for f in glob.glob('score/pod*.md'):
    t='\n'.join('- [security detail withheld]' if SENS.search(l) else l for l in open(f).read().split('\n'));open(OUT+'/00-scorecards-and-audit/'+os.path.basename(f),'w').write(t)
for f in glob.glob('/home/user/InfluenciveMarketing/docs/creative-phase-ii/*.md'): shutil.copy(f,OUT+'/00-scorecards-and-audit/')
shutil.copy('research/CREATIVE-RESEARCH.md',OUT+'/00-scorecards-and-audit/')
# results metrics (scrub titles fine)
json.dump(scrub(json.load(open('shots/results.json'))),open(OUT+'/00-scorecards-and-audit/measurements.json','w'))
json.dump(man,open(OUT+'/MANIFEST.json','w'),indent=1)
print(len(man['recordings']),'recordings',len(man['screenshots']),'screenshots')
