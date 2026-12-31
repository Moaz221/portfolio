#!/usr/bin/env python3
"""Build assets/data/kb.js from index.html so the assistant can only know what the site says."""
import re, json, html, pathlib

ROOT = pathlib.Path('/workspace/pf')
s = (ROOT / 'index.html').read_text(encoding='utf-8')

def clean(x):
    x = re.sub(r'<[^>]+>', '', x)
    x = html.unescape(x)
    return re.sub(r'\s+', ' ', x).strip()

ALIASES = {
    'Stellaris': ['ستيلاريس', 'ستلاريس', 'مشروع التخرج', 'التخرج', 'lungcare', 'x-ray', 'اشعة', 'أشعة', 'الصدر'],
    'MN Manager': ['ام ان مانجر', 'إم إن مانجر', 'مانجر', 'الصيدلية', 'صيدلية', 'المخزن', 'pharmacy', 'pos'],
    'Usage Guard': ['يوسيج جارد', 'يوسيدج', 'الاستخدام', 'فايروول', 'firewall', 'باقة', 'النت', 'data usage'],
    'Vision HUD': ['فيجن هاد', 'فيجن', 'الرؤية', 'كاميرا', 'كمامة', 'ماسك', 'mask', 'yolo', 'hud'],
    'University Management System': ['الجامعة', 'يونيفرسيتي', 'الكلية', 'فاكولتي', 'university', 'faculty'],
    'MedJourney': ['ميد جورني', 'ميدجورني', 'التعليم', 'المذاكرة', 'فلاش كارد', 'flashcards', 'edtech'],
    'Egypt Explorer — auth': ['ايجيبت اكسبلورر', 'إيجيبت', 'مصر', 'auth', 'تسجيل الدخول', 'login'],
    'Hotel cancellations': ['الفنادق', 'فندق', 'الحجوزات', 'الالغاء', 'الإلغاء', 'hotel', 'cancellation', 'data analysis'],
    'OS // Algorithms': ['نظام التشغيل', 'الخوارزميات', 'خوارزميات', 'os', 'algorithms', 'scheduler'],
    'GoBike API': ['جوبايك', 'جو بايك', 'الدراجات', 'بايك', 'bike', 'api', 'results.json'],
    'Churn prediction': ['توقع العملاء', 'الشرن', 'شرن', 'churn', 'العملاء', 'retention'],
    'Rock–Paper–Scissors': ['حجرة ورقة مقص', 'اللعبة', 'لعبة', 'game', 'rps'],
    'TODO': ['تودو', 'المهام', 'مهام', 'todo', 'task', 'tasks'],
}

projects = []

# ---- flagship: Stellaris ----
fm = re.search(r'<article class="flagship.*?</article>', s, re.S)
if fm:
    f = fm.group(0)
    desc = clean(re.search(r'<p class="flag-desc">(.*?)</p>', f, re.S).group(1))
    bullets = [clean(b) for b in re.findall(r'<li>(.*?)</li>', f, re.S)]
    chips = [clean(c) for c in re.findall(r'<span class="chip">(.*?)</span>', f, re.S)]
    links = re.findall(r'<a class="link-arrow" href="([^"]+)"[^>]*>\s*([^<]+)', f, re.S)
    projects.append({
        'id': 'stellaris', 'name': 'Stellaris', 'sub': 'LungCare AI — chest X-ray analysis',
        'meta': '2026 · Android · AI · graduation project', 'cat': ['android', 'ai'],
        'desc': desc, 'points': bullets, 'chips': chips,
        'links': [{'label': clean(t), 'href': h} for h, t in links],
        'note': 'Graduation project — the one he leads with.', 'video': None,
        'img': 'assets/img/stellaris/vision.webp', 'featured': True,
    })

# ---- cards ----
for a in re.findall(r'<article class="card.*?</article>', s, re.S):
    name = clean(re.search(r'<h3>(.*?)</h3>', a, re.S).group(1))
    meta = [clean(m) for m in re.findall(r'<span>(.*?)</span>', re.search(r'<p class="card-meta mono">(.*?)</p>', a, re.S).group(1), re.S)]
    body = re.search(r'<div class="card-body">(.*?)</div>', a, re.S).group(1)
    ps = re.findall(r'<p(?![^>]*class)([^>]*)>(.*?)</p>', body, re.S)
    desc = clean(ps[0][1]) if ps else ''
    note_m = re.search(r'<p class="card-note">(.*?)</p>', body, re.S)
    chips = [clean(c) for c in re.findall(r'<span class="chip">(.*?)</span>', body, re.S)]
    links = [{'label': 'Source' if 'github' in h else 'Open', 'href': h} for h in re.findall(r'href="(https?://[^"]+)"', a)]
    vm = re.search(r'data-video="([^"]+)"', a)
    vt = re.search(r'data-vtitle="([^"]+)"', a)
    im = re.search(r'<img src="([^"]+)"', a)
    cat = re.search(r'data-cat="([^"]+)"', a)
    projects.append({
        'id': re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-'),
        'name': name, 'sub': '', 'meta': ' · '.join(meta), 'cat': (cat.group(1).split() if cat else []),
        'desc': desc, 'points': [], 'chips': chips,
        'links': links, 'note': clean(note_m.group(1)) if note_m else '',
        'video': ({'id': vm.group(1).split(':', 1)[1], 'title': html.unescape(vt.group(1))} if vm and vt else None),
        'img': im.group(1) if im else '', 'featured': False,
    })

for p in projects:
    p['aliases'] = ALIASES.get(p['name'], [])

# ---- stacks ----
stacks = []
sm = re.search(r'<div class="stack-grid">(.*?)</div>\s*</div>', s, re.S)
for card in re.findall(r'<article class="stack-card.*?</article>', s, re.S):
    g = clean(re.search(r'<h3>(.*?)</h3>', card, re.S).group(1))
    items = []
    for li in re.findall(r'<li>(.*?)</li>', card, re.S):
        lv = re.search(r'<span class="mono">(.*?)</span>', li, re.S)
        nm = clean(re.sub(r'<span class="mono">.*?</span>', '', li, flags=re.S))
        items.append({'name': nm, 'level': clean(lv.group(1)) if lv else ''})
    stacks.append({'group': g, 'items': items})

# ---- models ----
models = []
mb = re.search(r'<div class="models[^"]*"[^>]*>(.*?)<!-- ============ PATH', s, re.S)
if mb:
    for li in re.findall(r'<li>(.*?)</li>', mb.group(1), re.S):
        b = re.search(r'<b>(.*?)</b>', li, re.S)
        sp = re.search(r'<span>(.*?)</span>', li, re.S)
        models.append({'models': clean(b.group(1)) if b else '', 'used_for': clean(sp.group(1)) if sp else ''})

# ---- path ----
path = {'experience': [], 'education': []}
pm = re.search(r'<section[^>]*id="path".*?</section>', s, re.S).group(0)
cols = re.findall(r'<div class="path-col reveal">(.*?)</div>\s*</div>', pm, re.S)
for col in re.findall(r'<div class="path-col reveal">(.*?)(?=<div class="path-col reveal">|</div>\s*</div>\s*</section>)', pm, re.S):
    head = clean(re.search(r'<h3>(.*?)</h3>', col, re.S).group(1)) if re.search(r'<h3>(.*?)</h3>', col, re.S) else ''
    for li in re.findall(r'<li>(.*?)</li>', col, re.S):
        t = re.search(r'<time[^>]*>(.*?)</time>', li, re.S)
        h = re.search(r'<h4>(.*?)</h4>', li, re.S)
        d = re.search(r'<p>(.*?)</p>', li, re.S)
        entry = {'when': clean(t.group(1)) if t else '', 'title': clean(h.group(1)) if h else '', 'desc': clean(d.group(1)) if d else ''}
        key = 'education' if 'Education' in head else 'experience'
        path[key].append(entry)

# ---- about ----
about = {}
am = re.search(r'<section[^>]*id="about".*?</section>', s, re.S).group(0)
lead = re.search(r'<p class="about-lead">(.*?)</p>', am, re.S) or re.search(r'<p[^>]*>(.*?)</p>', am, re.S)
about['lead'] = clean(lead.group(1)) if lead else ''
about['body'] = [clean(p) for p in re.findall(r'<p>(.*?)</p>', am, re.S)][:4]

# ---- contact ----
contact = {}
cm = re.search(r'<section[^>]*id="contact".*?</section>', s, re.S).group(0)
contact['heading'] = clean(re.search(r'<h2[^>]*>(.*?)</h2>', cm, re.S).group(1)) if re.search(r'<h2[^>]*>(.*?)</h2>', cm, re.S) else ''
contact['sub'] = clean(re.search(r'<p class="sec-sub">(.*?)</p>', cm, re.S).group(1)) if 'class="sec-sub"' in cm else ''
contact['links'] = []
for href, label in re.findall(r'<a[^>]*href="([^"]+)"[^>]*>(.*?)</a>', cm, re.S):
    if href.startswith(('mailto:', 'tel:', 'http', 'assets/')):
        contact['links'].append({'href': href, 'label': clean(label)})

kb = {
    'person': {
        'name': 'Moaz Ragab Kamel', 'short': 'Moaz', 'role': 'Android & AI Engineer',
        'tagline': 'Mobile engineering, with AI underneath.',
        'location': 'Beni Suef, Egypt', 'timezone': 'EET (GMT+2)',
        'email': 'moazragab652@gmail.com', 'phone': '+20 102 558 6813',
        'whatsapp': 'https://wa.me/201025586813',
        'cv': 'assets/Moaz-Ragab-CV.pdf',
        'availability': 'Open to Android work, AI features inside mobile products, and the messy middle where both meet. Answers within a day.',
        'languages': 'Works in Arabic and English (Egyptian Arabic is his first language).',
        'university': 'Beni-Suef National University', 'degree': 'B.Sc. Computer Science — AI track, 2024–2028',
        'social': [
            {'label': 'GitHub', 'href': 'https://github.com/Moaz221'},
            {'label': 'LinkedIn', 'href': 'https://www.linkedin.com/in/moaz-rabab-kamel'},
            {'label': 'Mostaql', 'href': 'https://mostaql.com/u/MoaRagab'},
            {'label': 'Khamsat', 'href': 'https://khamsat.com/user/moaragab'},
        ],
    },
    'about': about, 'projects': projects, 'stacks': stacks, 'models': models, 'path': path, 'contact': contact,
    'counts': {'projects': len(projects)},
}

# fix the linkedin typo defensively by reading the real href from the page
li = re.search(r'href="(https://www\.linkedin\.com/[^"]+)"', s)
if li:
    kb['person']['social'][1]['href'] = li.group(1)

out = ROOT / 'assets/data/kb.js'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text('/* generated from index.html by tools/build-kb.py — the assistant knows only this */\nwindow.MR_KB='
               + json.dumps(kb, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
print('projects:', len(projects), [p['name'] for p in projects])
print('stacks:', [(g['group'], len(g['items'])) for g in stacks])
print('models:', len(models))
print('path:', {k: len(v) for k, v in path.items()})
print('contact links:', len(contact['links']), 'size:', out.stat().st_size)
