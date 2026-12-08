/* RE: — English / 中文 switch.
   The page is written in English. When Chinese is chosen, this file swaps every visible string, label and
   alt text before the other scripts run, and keeps translating any text those scripts add later.
   Switching language reloads the page at the same scroll position. */
(() => {
'use strict';
const KEY = 're-lang';
let saved = null; try { saved = localStorage.getItem(KEY); } catch (e) {}
const LANG = saved === 'zh' ? 'zh' : 'en';
const root = document.documentElement;
root.lang = LANG === 'zh' ? 'zh-CN' : 'en';
root.dataset.lang = LANG;
window.RE_LANG = LANG;

/* ---------- the switch ---------- */
const btn = document.getElementById('langBtn');
if (btn) {
  btn.setAttribute('aria-pressed', String(LANG === 'zh'));
  btn.setAttribute('aria-label', LANG === 'zh' ? 'Switch to English · 切换到英文' : 'Switch to Chinese · 切换到中文');
  btn.addEventListener('click', () => {
    // remember which section you were in (pages are different heights in each language)
    const secs = [...document.querySelectorAll('main > section[id], .footer')];
    let at = null; for (const el of secs) { const t = el.getBoundingClientRect().top + scrollY; if (t <= scrollY + 2) at = { id: el.id || 'footer', off: scrollY - t }; }
    try { localStorage.setItem(KEY, LANG === 'zh' ? 'en' : 'zh'); sessionStorage.setItem('re-scroll', JSON.stringify(at || { id: null, off: scrollY })); } catch (e) {}
    root.classList.add('lang-out');
    setTimeout(() => location.reload(), 220);
  });
}
let y = null; try { y = sessionStorage.getItem('re-scroll'); sessionStorage.removeItem('re-scroll'); } catch (e) {}
if (y !== null) addEventListener('load', () => {
  let s; try { s = JSON.parse(y); } catch (e) { return; }
  let moved = false; const stop = () => { moved = true; };
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, stop, { once: true, passive: true }));
  const go = () => { if (moved) return;
    const el = s.id === 'footer' ? document.querySelector('.footer') : s.id && document.getElementById(s.id);
    scrollTo({ top: el ? el.getBoundingClientRect().top + scrollY + s.off : s.off, behavior: 'instant' }); };
  [60, 400, 900, 1600].forEach(t => setTimeout(go, t)); // re-check while pinned sections and images settle
});

if (LANG !== 'zh') return;

/* ---------- elements whose markup changes (word order differs in Chinese) ---------- */
const TAG = 'RE:THINK 重新定义你的喝法。';
const HTML = [
  ['.rs-h1 .h1-rest', '<span class="serif">重新定义</span>你的喝法。'],
  ['.camp-head h2', 'OPERATION: <span class="serif">RE:</span>'],
  ['.nb-note', '冒号的意思是<span class="serif">“未完待续”</span>。一个品牌，用很多方式重新思考熟悉的东西。'],
  ['#s3Title', '不只是<span class="serif">你看到的样子。</span>'],
  ['.s3-ch[data-a=".76"] p', '<strong>这是我们还需要研究的部分。</strong>配方、溶解速度、剂量、口味和安全性都还未知。颜色变化只是示意。'],
  ['.mission-line', '我们在重新思考吸管。目标不是让日常变得<span class="serif">更复杂</span>，而是看看一件大家本来就在用的东西，能不能让日常变得<span class="serif hl">简单一点。</span>'],
  ['.journey-head h3', '从一根怀旧吸管到 <span class="serif">RE:</span>'],
  ['#fbFlag', '<b>演示表单</b> 本网站没有后台。你输入的内容不会被发送或保存，你只会看到一个预览。'],
  ['.footer-top > div:first-child p', TAG + '<br>HAWKS 26/27 学生项目。'],
];

/* ---------- plain strings ---------- */
const T = {
  // page + navigation
  'RE: | Rethink the way you drink.': 'RE: | 重新定义你的喝法',
  'Campaign': '宣传片', 'Collection': '产品系列', 'Inside RE:': 'RE: 内部', 'How it works': '原理', 'Our story': '我们的故事', 'FAQ': '常见问题', 'Team': '团队',
  'Share feedback': '留下反馈', 'Main navigation': '主菜单', 'Open navigation': '打开菜单', 'Close navigation': '关闭菜单', 'RE: home': 'RE: 首页',
  'Skip': '跳过', 'RE:THINK THE WAY YOU DRINK.': TAG,
  'Top': '顶部', 'Film': '短片', 'Feedback': '反馈', 'Page sections': '页面板块',
  // hero
  'The three RE: straw concepts': '三款 RE: 吸管概念', 'RE:THINK the way you drink.': TAG, 'Choose a concept': '选择概念',
  'Vitamin concept · Everyday routine': '维生素概念 · 日常习惯', 'Electrolyte concept · Active lifestyle': '电解质概念 · 活力生活', 'Collagen concept · Adult wellness': '胶原蛋白概念 · 成人生活方式',
  'WATCH THE FILM': '观看短片', 'LOOK INSIDE': '看看里面', 'Previous concept': '上一款', 'Next concept': '下一款',
  'Pause slideshow': '暂停轮播', 'Play slideshow': '播放轮播', 'SCROLL': '向下滚动', '3D concept render': '3D 概念渲染图',
  // campaign
  '01 / The campaign': '01 / 宣传片',
  'A classified briefing… about a drinking straw. Declassify the file to play the film. Move your cursor over the flashlight scene.': '一份机密简报……关于一根吸管。解密文件就能播放短片。到了手电筒场景，试着移动鼠标。',
  'OPERATION: RE: animated campaign preview': 'OPERATION: RE: 动画宣传片预览',
  'TOP SECRET · FILE 001': '绝密 · 档案 001', '≈ 18 SEC · ORIGINAL ANIMATED PREVIEW': '约 18 秒 · 原创动画预览', 'Play campaign preview': '播放宣传片预览',
  'INCOMING BRIEFING · 03:00 HRS': '简报传入 · 03:00', 'CASE FILE 001': '案件档案 001', 'CLASSIFIED': '机密', 'DECLASSIFIED': '已解密',
  'SUBJECT': '对象', 'AN EVERYDAY OBJECT': '一件日常物品', 'LOCATION': '地点', 'HANGZHOU': '杭州', 'STATUS': '状态', 'PROTOTYPE': '原型',
  'Agent, take a closer look.': '特工，请仔细看看。', 'SUBJECT IDENTIFIED: THREE CONCEPTS.': '目标确认：三款概念。',
  'It\'s… a straw.': '这……是一根吸管。', 'Not as you know it.': '但不是你认识的那种。',
  'Play': '播放', 'Pause': '暂停', 'Replay': '重播', 'Replay from start': '从头重播', 'Turn sound on': '打开声音', 'Turn sound off': '关闭声音',
  'Jump to scene': '跳到场景', 'Placeholder animation · not the filmed commercial': '占位动画 · 不是正式拍摄的广告',
  'Open the film in the fullscreen player': '全屏播放短片', 'Fullscreen': '全屏', 'Close the fullscreen player': '关闭全屏', 'OPERATION: RE: fullscreen player': 'OPERATION: RE: 全屏播放器',
  'Briefing': '简报', 'Case file': '档案', 'Flashlight': '手电筒', 'Reveal': '揭晓', 'Twist': '反转', 'Watch the film': '观看短片',
  'Generated ambient sound (off by default)': '生成的环境音（默认关闭）',
  'CASE FILE 001 · RE:': '案件档案 001 · RE:', 'OPERATION': '行动代号', 'A DRINKING STRAW': '一根吸管', 'FEATURE': '特征', 'A BEAD CHAMBER INSIDE': '内置珠粒腔',
  'VARIANTS': '款式', 'STUDENT PROTOTYPE CONCEPT': '学生原型概念', 'CLEARANCE': '权限', 'PUBLIC · HAWKS 26/27': '公开 · HAWKS 26/27', 'EXHIBIT A': '证物 A',
  'DECLASSIFY & PLAY': '解密并播放',
    'Click to play both films': '点击播放两支影片',
  // v14: two films in one player
  'A classified briefing… about a drinking straw. Declassify the file to watch our 33-second advert, then the animated briefing that came first.': '一份机密简报……关于一根吸管。解密文件，先看我们 33 秒的广告片，再看最早做的动画简报。',
  'FILE 001-A': '档案 001-A', 'FILE 001-B': '档案 001-B', 'The advert': '广告片', 'The briefing': '动画简报', 'Filmed · 0:33': '实拍 · 0:33', 'Animated · 0:20': '动画 · 0:20',
  'Play the animated briefing': '播放动画简报', 'Play the advert': '播放广告片',
  'The advert could not load. Please check your connection and try again.': '广告片加载失败。请检查网络后再试一次。',
  'The rush': '忙碌', 'The idea': '想法', 'The range': '三款概念', 'In real life': '日常场景',
  'Filmed by the RE: team · product shots are 3D concept renders': '由 RE: 团队拍摄 · 产品画面为 3D 概念渲染图',
  'Animated teaser, built in code for this website': '动画预告 · 用代码为本网站制作',
  'Two films inside: our 33-second advert and a 20-second animated briefing. Both play with sound. Product shots are 3D concept renders.': '里面有两段短片：33 秒的广告片和 20 秒的动画简报，都有声音。产品画面为 3D 概念渲染图。',
  'RE: films: the advert and the animated briefing': 'RE: 短片：广告片和动画简报', 'Choose a film': '选择短片', 'Film position': '播放进度', 'RE: fullscreen film player': 'RE: 全屏播放器',
  'The RE: advert. Three people with busy routines, then the RE: straw: tiny beads sealed inside, sip as normal, three concepts.': 'RE: 广告片。三个生活忙碌的人，然后是 RE: 吸管：小珠粒封在里面，像平常一样吸，一共三款概念。',
  '/ Everyday': '/ 日常', '/ Active': '/ 活力', '/ Wellness': '/ 放松',
  '3D concept renders · not manufactured products': '3D 概念渲染图 · 不是量产产品',
  'Plays an ≈18-second animated placeholder. The filmed commercial is not available yet. No sound unless you turn it on.': '播放一段约 18 秒的占位动画。正式拍摄的广告还没完成。除非你打开声音，否则没有声音。',
  'RE:THINK THE WAY YOU DRINK': 'RE:THINK 重新定义你的喝法', 'RE:IMAGINE THE EVERYDAY': 'RE:IMAGINE 重新想象日常', 'DESIGNED WITH CURIOSITY': '用好奇心设计',
  // collection
  '02 / The collection': '02 / 产品系列', 'One idea.': '一个想法。', 'Three expressions.': '三种表达。',
  'Three colour-coded concepts share one RE: identity. Each has its own world: the packaging, the straw and the everyday moment it was designed around. They are design concepts, not finished supplement products.': '三款用颜色区分的概念，共用同一个 RE: 品牌形象。每一款都有自己的世界：包装、吸管，以及它所对应的日常时刻。它们是设计概念，不是成品营养补充剂。',
  'Keep scrolling': '继续滚动', '3D concept render · not a manufactured product': '3D 概念渲染图 · 不是量产产品',
  '01 / EVERYDAY': '01 / 日常', '02 / ACTIVE': '02 / 活力', '03 / WELLNESS': '03 / 放松',
  'Olive and cream, the closest to the parent brand. Imagined beside a glass of water on a desk as part of an ordinary morning.': '橄榄绿和奶油色，最接近母品牌的配色。想象它出现在书桌上的一杯水旁边，成为普通早晨的一部分。',
  'A fresh blue connected to water and movement. Imagined with a water bottle in a gym bag, after a walk, class or training session.': '清新的蓝色，联系着水和运动。想象它和水瓶一起放在运动包里，在散步、上课或训练之后使用。',
  'Soft rose for a calmer, refined identity. Imagined with a glass of water in an evening wind-down. We make no skin or appearance claims.': '柔和的玫瑰色，带来更安静、更精致的感觉。想象它在晚上放松的时候，配一杯水。我们不做任何皮肤或外貌方面的宣称。',
  'Desk': '书桌', 'Glass of water': '一杯水', 'Morning routine': '早晨习惯', 'Water bottle': '水瓶', 'After activity': '运动之后', 'On the go': '随身携带', 'Evening': '晚上', 'Wind-down': '放松时光',
  'Look inside VITA': '看看 VITA 内部', 'Look inside HYDRATE': '看看 HYDRATE 内部', 'Look inside GLOW': '看看 GLOW 内部',
  'Olive green RE:VITA pack and straw, 3D concept render': '橄榄绿色的 RE:VITA 包装和吸管，3D 概念渲染图',
  'Blue RE:HYDRATE pack and straw, 3D concept render': '蓝色的 RE:HYDRATE 包装和吸管，3D 概念渲染图',
  'Rose pink RE:GLOW pack and straw, 3D concept render': '玫瑰粉色的 RE:GLOW 包装和吸管，3D 概念渲染图',
  'What RE: stands for': 'RE: 代表什么',
  // inside (3D story)
  '03 / Inside RE:': '03 / RE: 内部', 'Change the concept': '切换概念',
  'Mouthpiece': '吸口', 'Upper retaining filter': '上过滤片', 'Lower retaining filter': '下过滤片', 'Cornstarch-based shell': '玉米淀粉基外管', 'Inlet': '进液口', 'Model beads · proposed': '模型珠粒 · 提案',
  '01 · The object': '01 · 物品', 'Meet the straw.': '认识这根吸管。',
  'A single-use straw inspired by the flavoured milk straws many of us grew up with. Same shape, same sip. The difference is inside.': '一根一次性吸管，灵感来自很多人小时候用过的调味牛奶吸管。同样的形状，同样的吸法，不同之处在里面。',
  '02 · Material': '02 · 材料', 'A cornstarch-based shell.': '玉米淀粉基外管。',
  'Slightly frosted and translucent. The exact composition, strength in liquid, food-contact safety and end-of-life behaviour have not been tested yet.': '微微磨砂、半透明。具体成分、在液体中的强度、食品接触安全性和废弃后的表现都还没有经过测试。',
  '03 · Structure': '03 · 结构', 'Two filters, three parts.': '两片过滤片，三个部分。',
  'Retaining filters split the straw into the mouthpiece, the bead chamber and the inlet. They are meant to keep the beads inside while liquid passes. Material and hole size are undecided.': '过滤片把吸管分成吸口、珠粒腔和进液口三部分，目的是在液体通过时把珠粒留在里面。材料和孔径还没有确定。',
  '04 · The chamber': '04 · 珠粒腔', 'The beads.': '珠粒。',
  'Coloured model beads stand for the proposed nutrient concept. No ingredient, formula or dose has been confirmed.': '彩色模型珠粒代表提议中的营养概念。成分、配方和剂量都还没有确定。',
  'Green model beads stand for the proposed vitamin concept. No ingredient, formula or dose has been confirmed.': '绿色模型珠粒代表提议中的维生素概念。成分、配方和剂量都还没有确定。',
  'Blue model beads stand for the proposed electrolyte concept. Composition and performance have not been confirmed.': '蓝色模型珠粒代表提议中的电解质概念。成分和效果都还没有确认。',
  'Rose model beads stand for the proposed collagen concept. This is not a verified formula and makes no appearance claim.': '玫瑰色模型珠粒代表提议中的胶原蛋白概念。这不是经过验证的配方，也不做任何外貌方面的宣称。',
  '05 · How it works': '05 · 原理', 'Sip as normal.': '像平常一样吸。',
  'Place it in an ordinary drink and sip. Liquid enters the open lower end, passes the first filter, moves around the beads and leaves through the upper filter. Nothing to measure, open or mix.': '把它放进普通饮料里吸就行。液体从下端进入，经过第一片过滤片，流过珠粒，再从上面的过滤片出来。不用称量、打开或搅拌。',
  '06 · Proposed': '06 · 提案', 'The beads dissolve gradually.': '珠粒逐渐溶解。',
  '07 · Back to simple': '07 · 回归简单', 'Still just a straw.': '依然只是一根吸管。',
  'If it adds effort, it has failed. That is the test every part of RE: has to pass.': '如果它让事情变麻烦，那就失败了。这是 RE: 每个部分都必须通过的测试。',
  'Conceptual demonstration · not to scale · nothing here has been measured or tested': '概念演示 · 非实际比例 · 这里的内容都没有经过测量或测试',
  '3D concept render of the RE: straw pulled apart: a see-through shell, two retaining filters and olive model beads in the middle chamber': 'RE: 吸管拆解的 3D 概念渲染图：透明外管、两片过滤片，以及中间腔体里的橄榄绿模型珠粒',
  // story
  '05 / Our mission & story': '05 / 我们的使命与故事',
  'Innovation': '创新', 'We are giving an ordinary object a new function through an internal bead compartment, while the way people drink stays the same.': '我们通过内部珠粒腔给一件普通物品加入新功能，而人们喝东西的方式保持不变。',
  'Convenience': '便利', 'This is our main emotional selling point. Nothing to measure, carry separately or mix. If it adds effort, it has failed.': '这是我们最主要的情感卖点。不用称量、不用另外携带、不用搅拌。如果它让事情变麻烦，那就失败了。',
  'Responsible materials': '负责任的材料', 'We are exploring cornstarch-based materials, but we won\'t call the straw biodegradable, compostable or "greener" until real evidence supports it.': '我们正在探索玉米淀粉基材料，但在有真实证据之前，我们不会说这根吸管可生物降解、可堆肥或“更环保”。',
  'RE: started in the HAWKS 26/27 student entrepreneurship programme in Hangzhou.': 'RE: 诞生于杭州的 HAWKS 26/27 学生创业项目。',
  'Done': '已完成', 'Now': '进行中', 'Next': '下一步',
  'The spark': '灵感', 'Flavoured milk straws from childhood. Could that format work for adults?': '小时候的调味牛奶吸管。这种形式适合成年人吗？',
  'Market research': '市场调研', 'Looking at adult consumers in urban Mainland China, competitors and alternatives.': '研究中国大陆城市里的成年消费者、竞争对手和替代产品。',
  'Rebrand to RE:': '更名为 RE:', 'RE:VITA became the parent brand RE:, with three product lines under one identity.': 'RE:VITA 变成母品牌 RE:，旗下三条产品线共用同一个品牌形象。',
  'Prototype concept': '原型概念', 'Developing the form, branding and non-consumable mock-ups.': '正在设计外形、品牌和不可食用的模型。',
  'Verify & test': '验证与测试', 'Materials, food-contact safety, regulations and customer feedback.': '材料、食品接触安全、法规和用户反馈。',
  // team
  '06 / Meet the team': '06 / 认识我们的团队', 'Six students.': '六个学生，', 'One straw.': '一根吸管。',
  'The people behind RE:, from the HAWKS 26/27 programme in Hangzhou.': 'RE: 背后的团队，来自杭州的 HAWKS 26/27 项目。',
  'CEO': '首席执行官', 'Product Design': '产品设计', 'IT': '信息技术', 'Finance': '财务', 'Marketing': '市场营销', 'Operations': '运营',
  // FAQ
  '07 / Good to know': '07 / 你可能想知道', 'Curious?': '好奇吗？', 'Good.': '很好。',
  'Straight answers about RE: and where the prototype is right now.': '关于 RE: 和原型目前进展的直接回答。',
  'What is RE:?': 'RE: 是什么？',
  'RE: is a student-led design and entrepreneurship concept from HAWKS 26/27. It explores a cornstarch-based drinking straw with a visible internal bead compartment, sold as three colour-coded product concepts under one parent brand.': 'RE: 是来自 HAWKS 26/27 的学生设计与创业概念。它探索一种玉米淀粉基吸管，内部有看得见的珠粒腔，以一个母品牌下的三款颜色区分的产品概念呈现。',
  'How would the proposed design work?': '这个设计会怎样运作？',
  'When you sip, liquid enters the bottom of the straw, passes a retaining filter, flows around the beads in the middle chamber and leaves through a second filter. The idea is that the beads would gradually dissolve into the drink. This mechanism has not been built or tested yet.': '吸的时候，液体从吸管底部进入，经过一片过滤片，流过中间腔体里的珠粒，再从第二片过滤片出来。设想是珠粒会逐渐溶解到饮料里。这个结构还没有被做出来或测试过。',
  'What are the three product concepts?': '三款产品概念是什么？',
  'RE:VITA (vitamin concept, olive green), RE:HYDRATE (electrolyte concept, blue) and RE:GLOW (collagen concept, rose pink). The names and colours are design directions. They are not tested formulations, and we make no health, beauty or performance claims.': 'RE:VITA（维生素概念，橄榄绿）、RE:HYDRATE（电解质概念，蓝色）和 RE:GLOW（胶原蛋白概念，玫瑰粉）。名字和颜色是设计方向，不是经过测试的配方，我们不做任何健康、美容或功效方面的宣称。',
  'What materials are you exploring?': '你们在研究哪些材料？',
  'A cornstarch-based outer straw and a food-safe retaining filter. We still need to confirm the exact material composition, strength, how it holds up in liquid, food-contact safety and how it would be manufactured.': '玉米淀粉基外管和食品安全级的过滤片。我们还需要确认具体的材料成分、强度、在液体里的表现、食品接触安全性，以及怎样生产。',
  'Are the straws biodegradable or compostable?': '这些吸管可以生物降解或堆肥吗？',
  'We can\'t confirm that. "Cornstarch-based" does not automatically mean a finished product breaks down in normal conditions. Disposal conditions, packaging and the relevant standards all need to be checked before we make any environmental claim.': '我们无法确认。“玉米淀粉基”并不代表成品在普通环境下就能分解。在做任何环保宣称之前，处理条件、包装和相关标准都需要先核实。',
  'Has it been tested for safety?': '它做过安全测试吗？',
  'No. Ingredient safety, dose, dissolving speed, food-contact material compliance and labelling rules in Mainland China would all need proper testing and official review. Our prototypes are non-consumable mock-ups and should not be drunk from.': '没有。成分安全、剂量、溶解速度、食品接触材料合规以及中国大陆的标签规定，都需要正式测试和官方审查。我们的原型是不可食用的模型，请不要用它们喝东西。',
  'What stage is the product at?': '产品现在到了哪个阶段？',
  'It is a prototype concept. We are developing the form, the brand and the market research. The next stages are material research, safety and regulatory checks, and customer feedback.': '它是一个原型概念。我们正在设计外形、品牌，并做市场调研。下一步是材料研究、安全与法规检查，以及收集用户反馈。',
  'Can I buy RE:?': '我可以买 RE: 吗？',
  'Not yet, and not through this website. RE: is not a commercial product, and this site is not a store.': '现在还不能，也不能通过这个网站购买。RE: 不是商业产品，这个网站也不是商店。',
  'What is HAWKS?': 'HAWKS 是什么？',
  'HAWKS is a cross-disciplinary school entrepreneurship project. Teams develop a product, a brand and a business concept across Product Design, Visual Arts and Individuals & Societies, then present it in a Shark Tank-style format.': 'HAWKS 是一个跨学科的学校创业项目。各个团队在产品设计、视觉艺术和个人与社会课程中开发产品、品牌和商业概念，最后以类似《创智赢家》（Shark Tank）的形式进行展示。',
  // feedback
  '08 / Let\'s rethink together': '08 / 一起重新思考', 'What do': '你觉得', 'you think?': '怎么样？',
  'Tell us which concept interests you and whether you would actually use it. Honest feedback helps us more than compliments.': '告诉我们你对哪款概念感兴趣，以及你会不会真的用它。诚实的反馈比夸奖更有帮助。',
  'Which concept interests you most?': '你对哪款概念最感兴趣？', 'The brand': '品牌本身',
  'What would you like to tell us?': '你想告诉我们什么？', 'Brand feedback': '品牌反馈', 'Collaborate with us': '与我们合作',
  'Your thoughts on the RE: brand': '你对 RE: 品牌的看法', 'Tell us about your idea': '说说你的想法',
  'The name, the logo, the colours, the campaign… what works and what doesn’t?': '名字、标志、颜色、宣传片……哪些好，哪些不好？',
  'Who are you, and how would you like to work with RE:? (e.g. a café, a club, a school event)': '你是谁？想怎样和 RE: 合作？（例如咖啡店、社团、学校活动）',
  'How can we reach you?': '我们怎么联系你？', '(optional, e.g. school email)': '（选填，例如学校邮箱）',
  'How interesting is the idea?': '这个想法有多有趣？', 'Would it fit into your routine?': '它适合你的日常吗？',
  'Yes': '会', 'Maybe': '也许', 'Not really': '不太会',
  'Anything else?': '还有别的吗？', '(optional, no personal information)': '（选填，请不要填写个人信息）',
  'What stands out? What would stop you trying it?': '什么让你印象深刻？什么会让你不想尝试？',
  'Preview my feedback': '预览我的反馈', 'Send my feedback': '发送我的反馈',
  'Please choose an option first.': '请先选择一个选项。', 'Please write a short message first.': '请先写一句简短的留言。',
  'Preview · not sent': '预览 · 未发送', 'Sending…': '发送中……', 'Sent · thank you!': '已发送 · 谢谢！', 'Not sent': '未发送',
  'Concept': '概念', 'Interest': '兴趣', 'Routine fit': '适合日常', 'Comment': '评论', 'Topic': '主题', 'Message': '留言', 'Contact': '联系方式',
  'General feedback': '品牌反馈', 'Collaboration enquiry': '合作咨询',
  'This is a demonstration. Your feedback has not been sent or saved anywhere. Please share it with the RE: team in person.': '这只是演示。你的反馈没有被发送或保存到任何地方。请当面告诉 RE: 团队。',
  'The RE: team will read every message.': 'RE: 团队会阅读每一条留言。',
  // footer
  'Explore': '探索', 'The collection': '产品系列', 'RE: Collection': 'RE: 系列',
  'Concept website · Not a commercial store · No health or environmental claims are made': '概念网站 · 不是商店 · 不做任何健康或环保宣称',
  'BACK TO TOP ↑': '回到顶部 ↑', 'Back to top': '回到顶部', 'RE: water effect off': 'RE: 水波效果已关闭',
};
const RATE = { 'Not for me': '不适合我', 'Slightly': '有一点', 'Somewhat': '还可以', 'Very': '很有趣', 'Extremely': '非常有趣' };
const RULES = [
  [/^· (.+)$/, m => RATE[m[1]] ? '· ' + RATE[m[1]] : undefined],
  [/^(\d) \/ 5 · (.+)$/, m => RATE[m[2]] ? `${m[1]} / 5 · ${RATE[m[2]]}` : undefined],
  [/^(\d) of 5$/, m => `${m[1]} / 5`],
  [/^Look inside RE:(VITA|HYDRATE|GLOW)$/, m => `看看 RE:${m[1]} 内部`],
  [/^RE:(VITA|HYDRATE|GLOW), (\d) of 3$/, m => `RE:${m[1]}，第 ${m[2]} 款，共 3 款`],
];
const tr = s => {
  const t = s.trim(); if (!t) return null;
  let z = T[t];
  if (z === undefined) for (const [re, f] of RULES) { const m = t.match(re); if (m) { z = f(m); if (z !== undefined) break; } }
  return z === undefined || z === t ? null : s.replace(t, z);
};
const ATTRS = ['aria-label', 'placeholder', 'alt', 'title', 'data-roll'];
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'NOSCRIPT']);
const doText = n => { const p = n.parentNode; if (!p || SKIP.has(p.nodeName) || (p.closest && p.closest('svg'))) return; const z = tr(n.nodeValue); if (z !== null) n.nodeValue = z; };
const doEl = el => { ATTRS.forEach(a => { const v = el.getAttribute(a); if (v) { const z = tr(v); if (z !== null) el.setAttribute(a, z); } }); };
const walk = node => {
  if (node.nodeType === 3) return doText(node);
  if (node.nodeType !== 1 || SKIP.has(node.nodeName)) return;
  doEl(node);
  const it = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  let n; while ((n = it.nextNode())) n.nodeType === 3 ? doText(n) : doEl(n);
};

HTML.forEach(([sel, html]) => document.querySelectorAll(sel).forEach(el => { el.innerHTML = html; }));
document.title = T[document.title] || document.title;
const md = document.querySelector('meta[name="description"]');
if (md) md.content = 'RE: —— 重新定义你的喝法。了解来自 HAWKS 26/27 的 RE: 吸管设计概念。';
walk(document.body);

/* keep translating anything the other scripts write later */
new MutationObserver(list => {
  for (const m of list) {
    if (m.type === 'characterData') doText(m.target);
    else if (m.type === 'attributes') doEl(m.target);
    else m.addedNodes.forEach(walk);
  }
}).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
})();
