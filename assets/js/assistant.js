/* =============================================================================
   "Ask about Moaz" — a client-side assistant.
   It knows only what this site says (assets/data/kb.js, generated from
   index.html). No network, no model, no key: keyword retrieval plus written
   answer templates. If the answer is not in the data it says so.
   ========================================================================== */
(function () {
  'use strict';

  var KB = window.MR_KB;
  if (!KB) return;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var P = KB.person;
  var STORE = 'mr-chat-v1';

  /* ---------------------------------------------------------------- text */
  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^\w\u0600-\u06FF]+/g, ' ')
      .trim();
  }
  var STOP = ('a an the is are was were be been do does did i you he she it we they me my your his her its ' +
    'of to in on for with about and or but what who how why when where which that this these those can could ' +
    'would should tell show give please any some more most from at as by if then than so not no yes ' +
    'هو هي انا انت ازاي ازاى ايه إيه في علي على من عن مع ولا و او أو ده دي دا كده كدا يعني اكتر أكتر ' +
    'قول قولي اعرف عايز عاوز ممكن هل فيه فيه؟ كمان بردو كمان ليه لية امتى فين ازاى').split(/\s+/);
  var STOP_SET = {};
  STOP.forEach(function (w) { STOP_SET[norm(w)] = 1; });

  function tokens(s) {
    return norm(s).split(' ').filter(function (t) { return t && t.length > 1 && !STOP_SET[t]; });
  }
  var hasAr = function (s) { return /[\u0600-\u06FF]/.test(String(s || '')); };

  /* ------------------------------------------------------------- documents */
  var DOCS = [];
  function addDoc(kind, id, ref, title, aliases, body, weight) {
    DOCS.push({ kind: kind, id: id, ref: ref, title: title, alias: aliases || [], body: norm(body || ''), weight: weight || 1 });
  }

  KB.projects.forEach(function (p) {
    addDoc('project', p.id, p, p.name, p.aliases || [],
      [p.name, p.sub, p.meta, p.desc, (p.points || []).join(' '), (p.chips || []).join(' '), p.note].join(' '), p.featured ? 1.25 : 1);
  });
  addDoc('about', 'about', KB.about, 'about', ['bio', 'عن معاذ', 'من هو', 'مين معاذ', 'who is moaz'],
    (KB.about.lead || '') + ' ' + (KB.about.body || []).join(' '), 1);
  KB.stacks.forEach(function (g, i) {
    addDoc('stack', 'stack-' + i, g, g.group, [g.group.toLowerCase()],
      g.group + ' ' + g.items.map(function (x) { return x.name + ' ' + x.level; }).join(' '), 1);
  });
  (KB.path.experience || []).forEach(function (e, i) {
    addDoc('path', 'exp-' + i, e, e.title, [e.title.toLowerCase()], e.title + ' ' + e.desc + ' ' + e.when, 1);
  });
  (KB.path.education || []).forEach(function (e, i) {
    addDoc('path', 'edu-' + i, e, e.title, [e.title.toLowerCase()], e.title + ' ' + e.desc + ' ' + e.when, 1);
  });

  /* inverse document frequency so rare words win */
  var DF = {};
  DOCS.forEach(function (d) {
    var seen = {};
    tokens(d.title + ' ' + d.alias.join(' ') + ' ' + d.body).forEach(function (t) { if (!seen[t]) { seen[t] = 1; DF[t] = (DF[t] || 0) + 1; } });
  });
  function idf(t) { return Math.log((DOCS.length + 1) / ((DF[t] || 0) + 0.5)); }

  function search(q) {
    var toks = tokens(q);
    if (!toks.length) return [];
    var scored = DOCS.map(function (d) {
      var title = norm(d.title + ' ' + d.alias.join(' '));
      var body = d.body;
      var s = 0;
      toks.forEach(function (t) {
        var w = idf(t);
        if (title.indexOf(t) >= 0) s += 3.2 * w;
        else if (body.indexOf(t) >= 0) s += 1.0 * w;
        else if (t.length > 3 && body.indexOf(t.slice(0, t.length - 1)) >= 0) s += 0.35 * w;
      });
      if (d.kind === 'project') s *= 1.15;
      return { d: d, s: s * d.weight };
    }).filter(function (x) { return x.s > 0; });
    scored.sort(function (a, b) { return b.s - a.s; });
    return scored;
  }

  /* ------------------------------------------------------------- voice bits */
  function pick(arr, seed) { return arr[Math.abs(seed) % arr.length]; }
  function seedOf(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  var PRAISE_AR = [
    'ده من أقوى اللي عمله',
    'ده شغل بجد مش تجربة',
    'ده واحد من الحاجات اللي بتفرقه',
    'ده شغل خرج للنور واشتغل فعلاً'
  ];
  var PRAISE_EN = [
    'This is one of his strongest builds',
    'This one actually shipped',
    'This is the work that separates him from tutorial projects',
    'A real build, not a demo'
  ];

  function linkList(links, max) {
    return (links || []).slice(0, max || 2).filter(function (l) { return l && l.href; });
  }

  /* --------------------------------------------------------------- answers */
  function projectAnswer(p, lang, seed) {
    var L = [];
    var bits = [];
    if (lang === 'ar') {
      bits.push('**' + p.name + '**' + (p.sub ? ' — ' + p.sub : ''));
      bits.push(pick(PRAISE_AR, seed) + '.');
      if (p.desc) bits.push(p.desc.split(/(?<=\.)\s/)[0]);
      if (p.meta) bits.push('(' + p.meta + ')');
      if (p.chips && p.chips.length) bits.push('الستاك: ' + p.chips.slice(0, 6).join(' · ') + '.');
      if (p.note) bits.push(p.note);
      if (p.video) bits.push('فيه ديمو فيديو على السايت.');
      if (p.links && p.links.length) bits.push('واللينك مفتوح لو عايز تشوف بنفسك.');
      else bits.push('الكود مش منشور، بس الصور والتفاصيل على السايت.');
    } else {
      bits.push('**' + p.name + '**' + (p.sub ? ' — ' + p.sub : ''));
      bits.push(pick(PRAISE_EN, seed) + '.');
      if (p.desc) bits.push(p.desc.split(/(?<=\.)\s/)[0]);
      if (p.meta) bits.push('(' + p.meta + ')');
      if (p.chips && p.chips.length) bits.push('Stack: ' + p.chips.slice(0, 6).join(' · ') + '.');
      if (p.note) bits.push(p.note);
      if (p.video) bits.push('There is a demo video on the site.');
      if (p.links && p.links.length) bits.push('The link is open if you want to look closer.');
      else bits.push('The code is not public, but the screens and details are on the site.');
    }
    L = linkList(p.links, 2);
    return { text: bits.join(' '), links: L };
  }

  function aboutAnswer(lang) {
    var lead = (KB.about.lead || '').replace(/\s+/g, ' ');
    if (lang === 'ar') {
      return {
        text: 'معاذ رجب كامل — مهندس أندرويد وAI، طالب علوم حاسب وذكاء اصطناعي في جامعة بني سويف الوطنية (2024–2028). ' +
          'بيشتغل Kotlin وJetpack Compose قدام، وبايثون وPyTorch وTensorFlow Lite ورا. ' +
          'أغلب اللي بيعمله بينزل على جهاز حد فعلاً — ١٣ مشروع شغّال، منهم مشروع تخرجه ستيلاريس اللي بيقرا أشعة صدر. ' +
          'وبيهتم بالحاجات اللي محدش بيشوفها: عربي وإنجليزي وRTL، رسائل خطأ مفهومة، ودوكيومنتيشن.',
        links: [{ label: 'About', href: '#about' }, { label: 'CV', href: P.cv }]
      };
    }
    return {
      text: 'Moaz Ragab Kamel — Android and AI engineer, computer science and AI student at Beni-Suef National University (2024–2028). ' +
        'Kotlin and Jetpack Compose on the front, Python, PyTorch, TensorFlow Lite and serverless behind it. ' +
        'Thirteen shipped builds, including his graduation project Stellaris, a chest X-ray analyser. ' +
        'He cares about the unglamorous parts too: Arabic and English layouts, error messages a person can act on, and docs.',
      links: [{ label: 'About', href: '#about' }, { label: 'CV', href: P.cv }]
    };
  }

  function contactAnswer(lang) {
    var L = [
      { label: 'WhatsApp', href: P.whatsapp },
      { label: 'Email', href: 'mailto:' + P.email },
      { label: 'LinkedIn', href: (P.social.filter(function (s) { return s.label === 'LinkedIn'; })[0] || {}).href },
      { label: 'GitHub', href: 'https://github.com/Moaz221' }
    ].filter(function (x) { return x.href; });
    if (lang === 'ar') {
      return {
        text: 'أسرع طريق: واتساب على ' + P.phone + '، أو إيميل ' + P.email + '. ' +
          'بيرد في أقل من يوم، ومفتوح لشغل أندرويد وAI جوه تطبيقات الموبايل. ' + P.availability,
        links: L
      };
    }
    return {
      text: 'Fastest route: WhatsApp on ' + P.phone + ', or email ' + P.email + '. ' +
        'He answers within a day and is open to Android work and AI features inside mobile products. ' + P.availability,
      links: L
    };
  }

  function modelsAnswer(lang) {
    var ms = (KB.models || []).map(function (m) { return '• ' + m.models + ' — ' + m.used_for; });
    if (!ms.length) return stackAnswer(lang);
    if (lang === 'ar') {
      return { text: 'الموديلات اللي اشتغل بيها فعلاً، وكل واحد جانب المشروع:\n' + ms.join('\n'),
               links: [{ label: 'Stack', href: '#stack' }, { label: 'Models', href: '#models' }] };
    }
    return { text: 'Models he has actually trained and shipped, each beside the project:\n' + ms.join('\n'),
             links: [{ label: 'Stack', href: '#stack' }, { label: 'Models', href: '#models' }] };
  }

  function stackAnswer(lang) {
    var g = KB.stacks.map(function (s) {
      return s.group + ': ' + s.items.map(function (x) { return x.name + (x.level ? ' (' + x.level + ')' : ''); }).join(', ');
    });
    if (lang === 'ar') {
      return {
        text: 'الستاك اللي بيشتغل بيه فعلاً:\n• ' + g.join('\n• ') +
          '\nكل حاجة مكتوب عليها shipped معناها شغالة في تطبيق حد تاني بيستخدمه.',
        links: [{ label: 'Stack', href: '#stack' }]
      };
    }
    return {
      text: 'What he actually reaches for:\n• ' + g.join('\n• ') +
        '\nAnything marked shipped is running in an app someone else uses.',
      links: [{ label: 'Stack', href: '#stack' }]
    };
  }

  function projectsAnswer(lang) {
    var names = KB.projects.map(function (p) { return p.name; });
    if (lang === 'ar') {
      return {
        text: '١٣ مشروع على السايت: ' + names.join(' · ') + '. ' +
          'ستيلاريس هو مشروع التخرج وأول واحد بيعرضه. قولي اسم أي واحد وأنا أقولك هو إيه والستاك بتاعه.',
        links: [{ label: 'Selected work', href: '#work' }]
      };
    }
    return {
      text: 'Thirteen builds on the site: ' + names.join(' · ') + '. ' +
        'Stellaris is the graduation project and the one he leads with. Name any of them and I will tell you what it is and what it runs on.',
      links: [{ label: 'Selected work', href: '#work' }]
    };
  }

  function pathAnswer(lang) {
    var exp = (KB.path.experience || []).map(function (e) { return e.when + ' — ' + e.title + ': ' + e.desc; });
    var edu = (KB.path.education || []).map(function (e) { return e.when + ' — ' + e.title + ': ' + e.desc; });
    if (lang === 'ar') {
      return {
        text: 'الخبرة:\n• ' + exp.join('\n• ') + '\nالتعليم:\n• ' + edu.join('\n• '),
        links: [{ label: 'Path', href: '#path' }]
      };
    }
    return {
      text: 'Experience:\n• ' + exp.join('\n• ') + '\nEducation:\n• ' + edu.join('\n• '),
      links: [{ label: 'Path', href: '#path' }]
    };
  }

  function unknownAnswer(q, lang) {
    var best = search(q)[0];
    var hint = '';
    if (best && best.s > 1.2) {
      hint = lang === 'ar'
        ? ' يمكن تقصد ' + best.d.title + '؟'
        : ' Did you mean ' + best.d.title + '?';
    }
    if (lang === 'ar') {
      return {
        text: 'الحاجة دي مش موجودة في بياناتي عن معاذ، ومش هخترعها. أنا بعرف اللي على السايت بس: المشاريع الـ١٣، الستاك، الخبرة والتعليم، والكونتاكتس.' +
          hint + ' لو السؤال خاص بحاجة تانية، اسأله هو على واتساب.',
        links: [{ label: 'WhatsApp', href: P.whatsapp }, { label: 'Contact', href: '#contact' }]
      };
    }
    return {
      text: 'That is not in my data about Moaz, and I will not invent it. I only know what is on this site: the thirteen builds, the stack, experience and education, and the contacts.' +
        hint + ' If it is something else, ask him directly on WhatsApp.',
      links: [{ label: 'WhatsApp', href: P.whatsapp }, { label: 'Contact', href: '#contact' }]
    };
  }

  /* ------------------------------------------------------------ intent pass */
  var INTENTS = [
    { id: 'greet', ar: ['سلام', 'اهلا', 'هاي', 'ازيك', 'صباح', 'مساء', 'هلا'], en: ['hi', 'hello', 'hey', 'yo', 'good morning', 'good evening'] },
    { id: 'self', ar: ['انت مين', 'مين انت', 'اسمك'], en: ['who are you', 'what are you', 'your name'] },
    { id: 'about', ar: ['مين معاذ', 'عن معاذ', 'من هو', 'نبذه', 'مين ميزو'], en: ['who is moaz', 'about him', 'about moaz', 'bio', 'background'] },
    { id: 'contact', ar: ['تواصل', 'ايميل', 'ايميله', 'واتساب', 'تليفون', 'رقم', 'كلمه', 'شغل معاه', 'فريلانس', 'وظيفه', 'توظيف'], en: ['contact', 'email', 'phone', 'whatsapp', 'hire', 'reach', 'freelance', 'available for work'] },
    { id: 'cv', ar: ['سيره', 'ريزيومي', 'سي في'], en: ['cv', 'resume'] },
    { id: 'models', ar: ['موديل', 'موديلات', 'نماذج', 'نموذج', 'ذكاء اصطناعي'], en: ['model', 'models', 'resnet', 'yolo', 'mobilenet', 'inception', 'efficientnet', 'grad-cam', 'gradcam', 'vgg', 'alexnet', 'neural net', 'machine learning model'] },
    { id: 'stack', ar: ['ستاك', 'مهارات', 'تقنيات', 'تكنولوجي', 'بيستخدم', 'بتستخدم', 'بيشتغل', 'شغال بايه'], en: ['stack', 'skills', 'tech', 'tools', 'technologies'] },
    { id: 'projects', ar: ['مشاريع', 'اعمال', 'بورتفوليو', 'عمل ايه', 'عمل اكتر'], en: ['projects', 'work', 'portfolio', 'built', 'build', 'made'] },
    { id: 'education', ar: ['جامعه', 'كليه', 'دراسه', 'اتعلم فين', 'بكالوريوس'], en: ['education', 'university', 'study', 'degree', 'college'] },
    { id: 'experience', ar: ['خبره', 'تدريب', 'شغل فين', 'ديبي'], en: ['experience', 'internship', 'depi', 'worked'] },
    { id: 'availability', ar: ['متاح', 'فاضي', 'مشغول', 'وقت'], en: ['available', 'availability', 'free now', 'timeline', 'start'] },
    { id: 'location', ar: ['فين', 'مكان', 'عنوان', 'ساكن', 'بني سويف', 'مصر'], en: ['where', 'location', 'based', 'city', 'country', 'beni suef', 'egypt'] },
    { id: 'languages', ar: ['لغه', 'لغات', 'عربي', 'انجليزي', 'بيتكلم'], en: ['language', 'arabic', 'english', 'speak'] },
    { id: 'price', ar: ['سعر', 'كام', 'تكلفه', 'ميزانيه', 'فلوس', 'اسعار'], en: ['price', 'cost', 'rate', 'budget', 'how much', 'charge'] },
    { id: 'thanks', ar: ['شكرا', 'تسلم', 'مشكور', 'تمام'], en: ['thanks', 'thank you', 'cheers'] }
  ];

  function intentOf(q) {
    var n = ' ' + norm(q) + ' ';
    /* Arabic "ال" prefix: "المشاريع" must still match the keyword "مشاريع" */
    var nAr = n.replace(/(^|\s)ال/g, '$1');
    for (var i = 0; i < INTENTS.length; i++) {
      var it = INTENTS[i];
      var words = it.ar.concat(it.en);
      for (var j = 0; j < words.length; j++) {
        var w = norm(words[j]);
        if (!w) continue;
        if (w.indexOf(' ') === -1) {
          if (n.indexOf(' ' + w + ' ') >= 0) return it.id;
          if (nAr !== n && nAr.indexOf(' ' + w + ' ') >= 0) return it.id;
          if (w.length > 3 && (n.indexOf(' ' + w + 's ') >= 0 || n.indexOf(' ' + w + 'es ') >= 0)) return it.id;
        } else if (n.indexOf(w) >= 0) {
          return it.id;
        }
      }
    }
    return null;
  }

  function respond(q) {
    var lang = hasAr(q) ? 'ar' : 'en';
    var seed = seedOf(norm(q));
    var intent = intentOf(q);
    var hits = search(q);
    var top = hits[0];

    /* a project wins only when the question actually names it */
    var nameHit = false;
    if (top && top.d.kind === 'project') {
      var qt = tokens(q);
      var nm = norm(top.d.title + ' ' + (top.d.alias || []).join(' '));
      nameHit = qt.some(function (w) { return w.length > 2 && nm.indexOf(w) >= 0; });
    }
    if (top && top.d.kind === 'project' && nameHit && top.s >= 2.5 && intent !== 'price' && intent !== 'contact' && intent !== 'cv') {
      return projectAnswer(top.d.ref, lang, seed);
    }

    switch (intent) {
      case 'greet':
        return {
          text: lang === 'ar'
            ? 'أهلاً! أنا مساعد معاذ على السايت. اسألني عن أي مشروع من الـ١٣، أو الستاك، أو إزاي توصله — كل اللي بقوله مأخوذ من السايت نفسه.'
            : 'Hey. I am Moaz\'s assistant on this site. Ask me about any of the thirteen builds, the stack, or how to reach him — everything I say comes from this page.',
          links: []
        };
      case 'self':
        return {
          text: lang === 'ar'
            ? 'أنا مساعد صغير جوه السايت، متدرب على محتوى معاذ هنا بس — مش على الإنترنت. مش هخترع حاجة، ولو السؤال مش عندي هقولك.'
            : 'I am a small assistant inside this site, built only from what is written here — not from the open web. I will not invent anything; if it is not here, I will say so.',
          links: []
        };
      case 'about':
        return aboutAnswer(lang);
      case 'contact':
      case 'availability':
        return contactAnswer(lang);
      case 'cv':
        return {
          text: lang === 'ar'
            ? 'الـCV موجود PDF على السايت — صفحتين، وكل اللي فيه متطابق مع اللي مكتوب هنا.'
            : 'The CV is a two-page PDF on the site, and everything in it matches what is written here.',
          links: [{ label: 'Download CV', href: P.cv }]
        };
      case 'models':
        return modelsAnswer(lang);
      case 'stack':
        return stackAnswer(lang);
      case 'projects':
        return projectsAnswer(lang);
      case 'education':
      case 'experience':
        return pathAnswer(lang);
      case 'location':
        return {
          text: lang === 'ar'
            ? 'معاذ في بني سويف، مصر (' + P.timezone + ')، وبيشتغل بالعربي والإنجليزي. الشغل عن بعد عادي عنده.'
            : 'Moaz is in ' + P.location + ' (' + P.timezone + '), and works in Arabic and English. Remote work is normal for him.',
          links: [{ label: 'Contact', href: '#contact' }]
        };
      case 'languages':
        return {
          text: lang === 'ar'
            ? 'بيشتغل بالعربي والإنجليزي — والعربي هو لغته الأولى، وبيعمل واجهات RTL كاملة في مشاريعه.'
            : 'He works in Arabic and English. Arabic is his first language, and his apps ship full RTL layouts.',
          links: []
        };
      case 'price':
        return {
          text: lang === 'ar'
            ? 'الأسعار مش مكتوبة على السايت، ومش هخترع رقم. ابعتله على واتساب وقوله اللي محتاجه وهيرد عليك في أقل من يوم.'
            : 'Rates are not published on this site, and I will not invent a number. Message him on WhatsApp with what you need and he answers within a day.',
          links: [{ label: 'WhatsApp', href: P.whatsapp }]
        };
      case 'thanks':
        return {
          text: lang === 'ar' ? 'العفو. لو عايز حاجة تانية عن شغله أنا هنا.' : 'Anytime. If you want anything else about his work, I am here.',
          links: []
        };
    }

    if (top && top.s >= 2.2) {
      if (top.d.kind === 'project' && nameHit) return projectAnswer(top.d.ref, lang, seed);
      if (top.d.kind === 'project') return unknownAnswer(q, lang);
      if (top.d.kind === 'stack') {
        var g = top.d.ref;
        return {
          text: (lang === 'ar' ? 'في ' + g.group + ' بيشتغل بـ: ' : 'Under ' + g.group + ' he works with: ') +
            g.items.map(function (x) { return x.name + (x.level ? ' (' + x.level + ')' : ''); }).join(', ') + '.',
          links: [{ label: 'Stack', href: '#stack' }]
        };
      }
      if (top.d.kind === 'path') {
        var e = top.d.ref;
        return {
          text: (lang === 'ar' ? e.when + ' — ' + e.title + ': ' : e.when + ' — ' + e.title + ': ') + e.desc,
          links: [{ label: 'Path', href: '#path' }]
        };
      }
      if (top.d.kind === 'about') return aboutAnswer(lang);
    }

    return unknownAnswer(q, lang);
  }

  /* ------------------------------------------------------------------- ui */
  var fab = document.createElement('button');
  fab.className = 'ai-fab';
  fab.type = 'button';
  fab.setAttribute('aria-label', 'Ask about Moaz');
  fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">' +
    '<path d="M21 12a8 8 0 0 1-8 8H8l-4 3v-4.5A8 8 0 1 1 21 12Z"/><path d="M8.5 11.5h7M8.5 15h4"/></svg>' +
    '<span class="ai-fab-txt">Ask about Moaz</span>';

  var panel = document.createElement('section');
  panel.className = 'ai-panel';
  panel.setAttribute('aria-label', 'Assistant about Moaz');
  panel.innerHTML =
    '<header class="ai-head">' +
      '<span class="ai-ava" aria-hidden="true">M</span>' +
      '<span class="ai-id"><b>Ask about Moaz</b><small class="mono">trained on this site only</small></span>' +
      '<button class="ai-x" type="button" aria-label="Close assistant">&times;</button>' +
    '</header>' +
    '<div class="ai-log" id="aiLog" role="log" aria-live="polite"></div>' +
    '<div class="ai-chips" id="aiChips"></div>' +
    '<form class="ai-form" id="aiForm">' +
      '<input id="aiInput" type="text" autocomplete="off" placeholder="Ask about a project, stack, or contact" aria-label="Your question">' +
      '<button class="ai-send" type="submit" aria-label="Send">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>' +
      '</button>' +
    '</form>';

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  /* keep the launcher clear of the hero buttons on small screens */
  var heroCta = document.querySelector('.hero-cta');
  if (heroCta && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      fab.classList.toggle('is-tucked', entries[0].isIntersecting);
    }, {threshold: 0.15}).observe(heroCta);
  }

  var log = $('#aiLog', panel);
  var input = $('#aiInput', panel);
  var chips = $('#aiChips', panel);

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }
  function fmt(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
  }

  function bubble(who, html) {
    var el = document.createElement('div');
    el.className = 'ai-msg ai-' + who;
    el.innerHTML = html;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function render(ans) {
    var links = (ans.links || []).filter(function (l) { return l && l.href; });
    var html = fmt(ans.text);
    if (links.length) {
      html += '<span class="ai-links">' + links.map(function (l) {
        var ext = /^https?:|^mailto:/.test(l.href) ? ' target="_blank" rel="noopener"' : '';
        return '<a href="' + esc(l.href) + '"' + ext + '>' + esc(l.label) + ' &nearr;</a>';
      }).join('') + '</span>';
    }
    return html;
  }

  var history = [];
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-24))); } catch (e) {} }
  function load() {
    try {
      var raw = sessionStorage.getItem(STORE);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  function ask(q, silent) {
    q = String(q || '').trim();
    if (!q) return;
    bubble('me', esc(q));
    history.push({ r: 'me', t: q });
    save();
    input.value = '';
    var typing = bubble('bot', '<span class="ai-dots"><i></i><i></i><i></i></span>');
    setTimeout(function () {
      var ans = respond(q);
      typing.innerHTML = render(ans);
      history.push({ r: 'bot', h: render(ans) });
      save();
      log.scrollTop = log.scrollHeight;
    }, silent ? 90 : 420);
  }

  var CHIPS = [
    { t: 'Show me Stellaris', ar: 'قولي على ستيلاريس' },
    { t: 'What is his stack?', ar: 'بيشتغل بإيه؟' },
    { t: 'How do I reach him?', ar: 'أوصله إزاي؟' }
  ];
  function paintChips() {
    chips.innerHTML = '';
    CHIPS.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'ai-chip';
      b.textContent = c.t;
      b.addEventListener('click', function () { ask(c.t); });
      chips.appendChild(b);
    });
  }

  function open() {
    panel.classList.add('on');
    fab.classList.add('is-open');
    document.body.classList.add('ai-open');
    setTimeout(function () { input.focus(); }, 220);
  }
  function close() {
    panel.classList.remove('on');
    fab.classList.remove('is-open');
    document.body.classList.remove('ai-open');
  }

  fab.addEventListener('click', function () { panel.classList.contains('on') ? close() : open(); });
  $('.ai-x', panel).addEventListener('click', close);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  $('#aiForm', panel).addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });

  var saved = load();
  if (saved && saved.length) {
    saved.forEach(function (m) {
      if (m.r === 'me') bubble('me', esc(m.t));
      else bubble('bot', m.h);
    });
    history = saved;
  } else {
    var lang = (navigator.language || 'en').toLowerCase().indexOf('ar') === 0;
    bubble('bot', render({
      text: lang
        ? 'أهلاً. أنا مساعد معاذ — متدرب على اللي مكتوب على السايت بس، ومش بضيف من عندي. اسألني عن أي مشروع، الستاك، خبرته، أو إزاي توصله.'
        : 'Hey. I am Moaz\'s assistant, built only from what is written on this site. Ask me about any build, the stack, his path, or how to reach him.',
      links: []
    }));
  }
  paintChips();

  window.MRAssistant = { ask: ask, open: open, close: close, respond: respond };
})();
