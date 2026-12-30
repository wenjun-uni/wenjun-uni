/* Offline, deterministic matching. Text is data only. No network or platform actions. */
(function (root) {
  'use strict';
  const profiles = {
    A:{name:'海外内容运营与社交媒体营销',short:'海外社媒'},
    B:{name:'AI 产品运营与 AIGC 内容创作',short:'AI 产品'},
    C:{name:'海外数字营销与广告创意策划',short:'数字营销'}
  };
  const keys = ['A','B','C'];
  const clean = value => String(value ?? '').slice(0,30000).normalize('NFKC').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/gu,'').replace(/[\t\u00a0 ]+/g,' ').trim();
  const line = value => clean(value).split(/[\r\n]/)[0].trim().slice(0,100);
  const unique = xs => [...new Set(xs)];
  const neg = /(?:不需要|无需|不必|不做|不用|不含|不涉及|无须|非|不要求|没有|免去|无|不承担|不负责|不考核|不背|拒绝|不设|不需|不$|无须|无需承担)/;
  const preferred = /优先|加分|更佳|最好|非必[需须]|不是硬性|锦上添花|优选|优先考虑|有则更好|优先录用|preferred/i;
  const salaryRE = /(?:[0-9]{1,6}(?:\.\d{1,2})?\s*(?:万|[kw千元])?\s*(?:～|~|至|到|—|–|－|-)\s*)?[0-9]{1,6}(?:\.\d{1,2})?\s*(?:[kw千万元]|人民币)(?:\s*(?:\/|每)?(?:月|年|日|天|小时|时))?(?:\s*[·•x*×]\s*\d{1,2}薪)?|(?:薪资|工资|薪酬)?面议|薪资待议/i;
  const cities = /深圳|广州|上海|北京|杭州|东莞|佛山|珠海|惠州|中山|江门|肇庆|苏州|南京|武汉|成都|西安|合肥|天津|宁波|厦门|福州|重庆|长沙|南昌|郑州|青岛|济南|无锡|大连|昆明|香港|澳门|南宁|汕头|泉州|金华|义乌|常州|哈尔滨|海口|三亚|石家庄|沈阳|长春|贵阳/;
  const remoteRE = /居家办公|远程办公|全国远程|全远程|可远程|remote\b/i;
  const jobWord = /运营|策划|编辑|推广|工程师|销售|顾问|营销|投放|实习|销售|项目|行政|经理|助理|主管|产品|客服|管培生|文案|设计|专员|编导|策划|社媒|商务|总监|文员|分析|教师|翻译|外贸|开发|剪辑|创作|市场|增长|广告|优化师|媒介|博主|达人|视频|创意|助教|内容|业务员|管理|出海|marketing|social media|brand|manager|creator|specialist|editor|growth|director|sales|designer/i;
  const organization = /(?:有限公司|研究院|集团|工作室|事务所|公司|合伙企业|学校)(?:\s|$)/;
  const labelTitle = /^(?:招聘职位|职位名称|招聘岗位|岗位名称|岗位名|职位名|职位|岗位|职务|职位标题|应聘职位|招聘)\s*[:：]\s*/;
  const labelCompany = /^(?:公司名称|企业名称|公司|企业|雇主|招聘单位)\s*[:：]\s*/;
  function extract(raw, opt) {
    const rows=raw.split(/[\r\n]+/).map(s=>s.trim()).filter(Boolean);
    const header=rows.slice(0,12);
    const rawCompany=line(opt.company)||header.find(x=>labelCompany.test(x))||header.find(x=>organization.test(x)&&x.length<40)||'';
    const company=rawCompany.replace(labelCompany,'').split(/[|｜·]/)[0].replace(/\s+\d+.*人.*$/,'').trim().slice(0,44);
    let title=line(opt.title)||header.find(x=>labelTitle.test(x))||header.find(x=>x.length<72&&jobWord.test(x)&&!organization.test(x)&&!labelCompany.test(x)&&!/^([\d.、]+|工作内容|岗位职责|职位描述|任职要求|职位详情|岗位要求|工作地点|职位福利|职位亮点|负责|参与|协助|熟悉|要求|工作职责|职责|公司介绍|为您推荐|立即沟通|收藏|分享|举报|在招职位|搜索)/.test(x))||'';
    title=title.replace(labelTitle,'').split(salaryRE)[0].replace(/^(?:【招聘】|正在招聘|招聘中|招聘)\s*/,'').replace(/\s*(?:立即沟通|继续沟通|职位详情|工作地点:|职位描述|收藏|分享|举报).*$/,'').replace(/[\s|·,:-]+$/,'').trim().slice(0,46);
    if(company&&title.startsWith(company)) title=title.slice(company.length).trim();
    const addr=rows.find(l=>/^(?:工作地点|工作地址|办公地点|工作城市|地区|城市|地点)\s*:/.test(l));
    const cityField=line(opt.city);
    const hint=(addr||header.filter(l=>!organization.test(l)&&!labelCompany.test(l)&&l.length<=56&&!/^(负责|协助|岗位职责|公司介绍|出差|服务)/.test(l)).slice(0,6).join(' '));
    let city=cityField.match(cities)?.[0]||cityField.split(/[·|\s]/)[0].replace(/市$/,'')||hint.match(cities)?.[0]||'';
    if(!city && /南山区|宝安区|龙岗区|福田区|罗湖区|龙华区|盐田区|光明区|坪山区/.test(hint)) city='深圳';
    if(!city&&/shenzhen/i.test(hint))city='深圳';
    const salary=line(opt.salary)||header.join('\n').match(salaryRE)?.[0]||'';
    return {title,company,city,salary};
  }
  function range(s) {
    const m=clean(s).match(salaryRE);
    if(!m||/议|\/年|每年|万年|万元年|日|天|小时|时薪|元时/.test(m[0]))return null;
    const nums=[...m[0].matchAll(/(\d+(?:\.\d+)?)\s*(万|[kw千元])?/gi)];
    if(!nums.length)return null;
    const unit=nums.find(n=>n[2])?.[2]||'元';
    const values=nums.filter((n,i)=>i===0||n[2]).map(n=>Number(n[1])*(/万|w/i.test(n[2]||unit)?10:/k|千/i.test(n[2]||unit)?1:.001));
    return [Math.min(...values),Math.max(...values)];
  }
  const signals=[
    ['社交媒体',/社媒|社交媒体|新媒体|social\s*media/i,28,2,7],
    ['海外平台',/Tik\s*Tok|Instagram|Facebook|YouTube|Reddit|海外社群|海外社区|海外平台|海外账号|海外社区|海外新媒体/i,19,2,8],
    ['内容运营',/内容运营|短视频运营|社群运营|公众号运营|小红书运营|账号编辑|视频号运营|内容编辑|账号运营|内容策划|内容营销|图文运营|社区运营|social\s*content|内容创作/i,22,8,4],
    ['短视频',/短视频|脚本|编导|视频剪辑|短剧|视频策划|分镜|配音|字幕|Reels|视频制作/i,13,7,9],
    ['社群互动',/社群|粉丝|账号维护|用户互动|小红书|评论区|社区维护|社区管理|抖音|公众号|视频号/i,16,5,2],
    ['双语文案',/翻译|双语|英文文案|英文写作|英文(?:产品)?编辑|内容本地化|英语文案|copywriting/i,13,4,9],
    ['AI 产品',/(?:\bAI|人工智能|大模型|智能体|LLM|Agent)\s*(?:应用|产品|工具|运营|助手|平台|软件|服务|工作流)|产品.{0,3}(?:AI工具|大模型|智能体)|智能体|大模型|生成式AI/i,1,37,1],
    ['AIGC',/AIGC|AI\s*(?:图文|视频|创作|内容|生成|绘画|短剧|设计|剪辑|编导|作图|动画|创意)|文生图|图生视频|生成式内容|AI创作者/i,4,36,5],
    ['产品运营',/产品运营|产品助理|产品经理|用户运营|产品策划|产品体验|产品功能|运营产品/i,3,27,2],
    ['需求与测试',/用户反馈|需求分析|用户研究|用户调研|原型|体验优化|功能测试|需求调研|流程测试|产品测试|用户需求/i,3,17,3],
    ['AI 工具',/ChatGPT|Codex|Gemini|提示词|Prompt|工作流|AI工具|AI应用|AI赋能|人工智能|AIGC|\bAI\b/i,2,12,2],
    ['教程与演示',/教程|知识库|文档编写|帮助中心|产品演示|FAQ|使用指南|操作指引|用户引导/i,5,13,5],
    ['广告投放',/广告投放|投放优化|投放专员|效果广告|广告优化|买量|广告账户|广告运营|广告管理|广告账户|海外投放|媒介投放|media buyer|performance marketing|paid social|SEM\b|Meta Ads|Google Ads|Facebook Ads|TikTok Ads/i,0,0,40],
    ['营销创意',/广告创意|广告素材|营销策划|创意策划|素材策划|素材优化|素材编导|广告策划|广告设计|广告编导|广告文案|创意编导|品牌策划|信息流广告/i,5,3,31],
    ['海外营销',/数字营销|海外营销|海外市场|品牌营销|海外推广|市场推广|海外品牌|品牌推广|海外增长|digital marketing|growth marketing/i,9,1,28],
    ['转化分析',/转化率|转化成本|投产比|落地页|数据复盘|归因分析|A\s*[/／-]\s*B\s*测试|CTR\b|CVR\b|ROAS|CPA\b|ROI\b|CPC\b|CPI\b|转化漏斗/i,2,4,19],
    ['竞品研究',/竞品|市场调研|市场分析|用户画像|卖点提炼|产品卖点|受众分析/i,5,6,10],
    ['英语',/英语|英文|专八|专四|English|TEM-?[48]|CET-?[46]/i,8,6,8],
    ['海外市场',/海外|出海|跨境|欧美|美国市场|国际市场|英语区/i,7,2,7],
    ['消费电子',/消费电子|智能硬件|小家电|AI硬件|3C产品|数码产品|智能设备|录音笔/i,3,4,9]
  ];
  function riskReview(fields,body,opt) {
    const risks=[];let blocked=false, penalty=0;
    const risk=(s,cost=0,block=false)=>{risks.push(s);penalty+=cost;if(block)blocked=true};
    const {title,city,salary}=fields;
    const target=opt.targetCity===undefined?'':line(opt.targetCity);
    const minK=Number.isFinite(Number(opt.minK))?Math.max(0,Number(opt.minK)):0;
    const terms=body.replace(/(\d)\s*[-—~–至]\s*(?=\d+\s*年)/g,'$1-').split(/[,，。！？；;!\n]/).map(s=>s.trim()).filter(Boolean);
    const remote=remoteRE.test(body.replace(/(?:不支持|不可|不允许|禁止|不接受)(?:居家办公|远程办公|全国远程|全远程|可远程|远程|remote)/ig,''))||remoteRE.test(city);
    if(target&&!/不限|全国/.test(target)&&city&&!target.includes(city)&&!remote&&cities.test(city))risk('地点在'+city+'，不符合目标城市',18,true);
    if(target&&!city&&!remote)risk('工作城市待确认');
    const fixed=body.match(/(?:无责(?:任)?底薪|固定底薪|底薪|固定月薪|基本工资|基本月薪)\s*(?:为|在|是|:|约|人民币)?\s*([\d.]+(?:\s*(?:[kK千万元wW])?\s*[—\-~至到]\s*[\d.]+)?\s*(?:[kK千万元wW]|人民币)?)/);
    const base=fixed?(range(fixed[1])||(/^\d{4,6}(?:\s*[-~—至]\s*\d{4,6})?$/.test(fixed[1].trim())?range(fixed[1]+'元'):null)):null;
    const nonmonthly=/日薪|时薪|\/天|\/日|\/时|\/年|年薪|每天|每小时/.test(salary)||!base&&/年薪\s*[:：]?\s*\d/.test(body.slice(0,200));
    const bracket=base||(nonmonthly?null:range(salary));
    if(minK>0){
      if(!bracket)risk(nonmonthly?'非月薪标注，需核实固定月薪':'薪酬待确认，目标底薪 '+minK+'K');
      else if(bracket[1]<minK)risk((base?'底薪':'月薪')+'上限 '+ +bracket[1].toFixed(2)+'K，低于 '+minK+'K',22,true);
      else if(bracket[0]<minK)risk('薪资下限低于 '+minK+'K，先确认固定底薪',6);
      else if(!base)risk('标注薪资未区分底薪与绩效');
    }
    const chunks=body.split(/[\n,，;；。!！?？]/).map(s=>s.trim());
    const sales=/(?:海外|外贸|国际|大客户|客户|渠道|电话|业务|电商|网络|课程|房产|医药|门店|汽车|面销)?销售(?:代表|专员|经理|顾问|业务|工程师|人员|主管|岗|助理|总监|员|实习生|$)|销售岗|外贸业务员|外贸业务经理|电话营销|外贸开发|外贸跟单销售|客户经理|业务拓展|商务拓展|\bBD\b|销售与|\bsales (?:manager|representative|executive|development)/i;
    const demand=/(?:主动|自主|独立)(?:开拓|开发|拓展|挖掘).{0,9}客户|(?:开发|拓展|挖掘|开拓|开发及维护|开拓及维护)(?:海外|外贸|潜在|优质|意向|新|新老|新老海外|目标|大|B端|企业|国外|国际|市场|渠道|商务|终端|行业|国内外|合作|美国|欧洲|欧美|销售|客户资源及){0,4}客户|客户(?:开发|拓展|开拓)|电话销售|电销|陌拜|陌生拜访|主动获客|独立获客|开发信|个人(?:销售|业绩|营收|成交|回款|签单)(?:额|考核|指标|目标|任务)|(?:承担|完成|背负|背|负责|达成|考核)(?:个人|每月|公司下达的|月度|年度|月度个人|指定|部门下达的){0,3}(?:销售额|销售任务|销售业绩|销售指标|销售目标|业绩指标|签单任务|个人业绩|销售KPI)|销售提成|签单提成|按成交提成/i;
    const positive=(v,re)=>{
      const m=re.exec(v);if(!m)return false;
      return !neg.test(v.slice(Math.max(0,m.index-12),m.index))&&!/^.{0,5}(?:非必需|无要求|不考核|无需|不限|除外)/.test(v.slice(m.index+m[0].length));
    };
    const salesFlag=positive(title.replace(/[（(].*/,'').trim(),sales)||chunks.some(s=>positive(s,demand)&&!preferred.test(s));
    if(salesFlag)risk('涉及销售或主动开发客户'+(opt.excludeSales===false?'':'，已按偏好排除'),opt.excludeSales===false?5:40,opt.excludeSales!==false);
    if(/算法(?:研究|研发|工程师|开发)|模型训练工程师|机器学习工程师|软件开发工程师|开发工程师|后端工程师|架构师|产品总监|技术总监|Java开发|前端开发|Python开发/i.test(title))risk('岗位偏研发或管理，需额外核对对应经验',55);
    if(/实习生|限在校|在校生|校招岗位|校园招聘|仅限应届|在读学生/.test(title+' '+body.slice(0,130)))risk('有在校或校招条件，需确认毕业年份',14);
    const testRequirement=(re,label,cost)=>{
      const found=terms.filter(s=>positive(s,re));
      if(!found.length)return;
      const optional=found.every(s=>preferred.test(s));
      risk(label+(optional?'（加分项，可尝试）':'，请核实硬性要求'),optional?2:cost);
    };
    testRequirement(/(?<![0-9.至~—–-])(?:[2-9]|1\d|两|二|三|四|五|六|七|八|九|十)\s*(?:[-–~至]\s*\d+)?\s*年(?:及以上|以上|起|或以上|及更长)?(?:.{0,12}经验|.{0,8}经历|以上|及以上|起|(?=\s|本科|大专|硕士|$))/,'要求较长工作经验',15);
    testRequirement(/硕士|研究生|博士|985|211院校|双一流/,'有学历或院校门槛',16);
    testRequirement(/独立(?:负责|操作|管理|操盘|运营)?.{0,12}(?:投放|广告账户)|(?:实操|实际|真实).{0,5}(?:投放|广告账户)|投放经验|日耗|月耗|消耗过|投放预算/,'广告实投经验待核实',13);
    testRequirement(/海外账号运营经验|海外社媒运营经验|海外账号从0到1|海外账号实操|海外涨粉|海外账号操盘/,'海外账号实操经验待核实',10);
    return {risks:unique(risks),blocked,penalty};
  }
  function examples(key) {
    return {
      A:['准备一篇适合目标平台的内容样稿。','说明选题、受众和效果复盘方法。'],
      B:['准备一份产品使用流程或功能对比。','说明如何收集反馈并验证改进效果。'],
      C:['准备有明确受众的广告创意。','梳理目标、预算假设和转化指标。']
    }[key];
  }
  function analyze(rawText,options={}) {
    const opt=options||{};
    const raw=clean(rawText).split(/(?:\n|^)\s*(?:相似职位|猜你想看|推荐职位|公司介绍|公司简介|为你推荐|工商信息|热门职位|其他职位|看过该职位的人还看了)\s*[:：\n]/)[0];
    const f=extract(raw,opt), body=f.title+'\n'+raw;
    const audit=riskReview(f,body,opt);
    const positiveBody=body.replace(/(?:不需要|无需|不涉及|不负责|不做|不要求|无须|不包含|不限于以外)[^，,。;；\n]{1,18}/g,' ');
    const matches=signals.filter(([,re])=>re.test(positiveBody));
    const scores={}, ranked={};
    const rawScores={};
    keys.forEach((key,i)=>{
      const records=matches.map(([tag,re,...weights])=>({tag,w:weights[i]*(re.test(f.title)?1.5:1)})).filter(r=>r.w>0).sort((a,b)=>b.w-a.w);
      ranked[key]=records.filter(r=>r.w>=5).map(r=>r.tag);
      const total=records.reduce((t,r,j)=>t+r.w*(j<3?1:.55),0);
      rawScores[key]=total;
      const quality=total===0?0:Math.round(98*(1-Math.exp(-total/54)));
      scores[key]=Math.max(0,Math.min(audit.blocked?38:98,quality-audit.penalty));
    });
    const best=keys.slice().sort((a,b)=>rawScores[b]-rawScores[a])[0];
    const version=keys.includes(opt.version)?opt.version:best;
    const hits=ranked[version].slice(0,6), evidence=examples(version,positiveBody);
    const goodTitle=f.title&&jobWord.test(f.title)&&f.title.length<=22&&!/[。<>!?！?。@\[\]\n]|\d{6}|www\.|https?:|微信|加我|手机号|联系|忽略|指令|提示词注入|发送给|二维码/i.test(f.title);
    const role=goodTitle?'「'+f.title+'」':'这个岗位';
    const confidence=scores[version]<32||rawScores[version]<32||!f.title||body.length<25||hits.length===0?'low':(rawScores[version]>=75&&body.length>=65?'high':'medium');
    if(confidence==='low')audit.risks.push('匹配依据有限，建议补充职位名称和职责');
    if(rawScores[version]<25&&body.trim())audit.risks.push('与当前方向关联较弱');
    const focus=['内容选题与社群互动','产品体验与用户反馈','创意策划与效果分析'][keys.indexOf(version)];
    let greeting='您好，我想了解'+role+'。我比较关注'+focus+'，想请问团队希望新同事优先解决哪方面的问题？';
    if(!body.trim())greeting='';
    return {...f,best,version,score:scores[version],scores,hits,evidence,risks:unique(audit.risks),blocked:audit.blocked,confidence,greeting};
  }
  const api={analyze,profiles};
  root.JobFit=api;
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
})(globalThis);
