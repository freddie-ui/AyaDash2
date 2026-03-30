import { useState, useEffect, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════
// AYA DATA — PERFORMANCE DASHBOARD
// Access codes: aya2026 (company), ayaexec (exec/board)
// ═══════════════════════════════════════════════════════════════════

const SHEET_ID = "2PACX-1vSrgONyNJ1aWr0gSDywIM3A2C82Pv2R48pk-z5kCmcbc9heCh9JkyjCA1Rw1j6Q-Q";
const SHEET_BASE = `https://docs.google.com/spreadsheets/d/e/${SHEET_ID}/pub`;
const TAB_GIDS = { config:0, financials:null, pipeline:null, okr:null, kpis:null, incentives:null, kickers:null, cashflow:null };
const REFRESH_MS = 5 * 60 * 1000;
const USE_LIVE_DATA = false;

// ═══ SAMPLE DATA ═══

const SAMPLE_CONFIG = {
  currentMRR:35000, annotationMRR:33000, aisMRR:2000,
  waterline:50000, stretch:60000, revenueTarget:1000000,
  annTarget:900000, aisTarget:100000,
  cashInBank:40086, monthlyBurn:39000, runway:1.03,
  lastUpdated:"2026-03-29",
};

const SAMPLE_FINANCIALS = [
  { month:"Jan-26", annRev:28000, aisRev:0, total:28000, revTarget:28000, mrrTarget:28000, costs:42000, margin:-0.50, actual:true },
  { month:"Feb-26", annRev:32000, aisRev:2000, total:34000, revTarget:32000, mrrTarget:32000, costs:40000, margin:-0.18, actual:true },
  { month:"Mar-26", annRev:33000, aisRev:2000, total:35000, revTarget:35000, mrrTarget:35000, costs:39000, margin:-0.11, actual:true },
  { month:"Apr-26", annRev:null, aisRev:null, total:null, revTarget:38000, mrrTarget:38000, costs:null, margin:null },
  { month:"May-26", annRev:null, aisRev:null, total:null, revTarget:42000, mrrTarget:42000, costs:null, margin:null },
  { month:"Jun-26", annRev:null, aisRev:null, total:null, revTarget:50000, mrrTarget:50000, costs:null, margin:null },
  { month:"Jul-26", annRev:null, aisRev:null, total:null, revTarget:55000, mrrTarget:50000, costs:null, margin:null },
  { month:"Aug-26", annRev:null, aisRev:null, total:null, revTarget:55000, mrrTarget:55000, costs:null, margin:null },
  { month:"Sep-26", annRev:null, aisRev:null, total:null, revTarget:60000, mrrTarget:55000, costs:null, margin:null },
  { month:"Oct-26", annRev:null, aisRev:null, total:null, revTarget:65000, mrrTarget:60000, costs:null, margin:null },
  { month:"Nov-26", annRev:null, aisRev:null, total:null, revTarget:70000, mrrTarget:65000, costs:null, margin:null },
  { month:"Dec-26", annRev:null, aisRev:null, total:null, revTarget:75000, mrrTarget:70000, costs:null, margin:null },
];

const SAMPLE_PIPELINE = [
  { name:"Saturn Labs", bu:"Annotation", sector:"Medical AI", owner:"Seyram", value:80000, prob:30, weighted:24000, stage:"Scoping" },
  { name:"SANE Group", bu:"Annotation", sector:"Data Annotation", owner:"Seyram", value:120000, prob:15, weighted:18000, stage:"Early" },
  { name:"FI Collar", bu:"Annotation", sector:"Medical AI", owner:"Akhil", value:50400, prob:30, weighted:15120, stage:"Proposal" },
  { name:"Haidata", bu:"Annotation", sector:"Medical AI", owner:"Akhil", value:32500, prob:25, weighted:8125, stage:"Discussion" },
  { name:"TELUS Copilot", bu:"Annotation", sector:"GenAI", owner:"Seyram", value:25920, prob:20, weighted:5184, stage:"Scoping" },
  { name:"Cashew Coast", bu:"AI Solutions", sector:"Agriculture", owner:"Brendon", value:13000, prob:95, weighted:12350, stage:"Delivering" },
  { name:"Nomad Logistics", bu:"AI Solutions", sector:"Logistics", owner:"Brendon", value:10000, prob:70, weighted:7000, stage:"Proposal" },
  { name:"Planting Naturals", bu:"AI Solutions", sector:"Agriculture", owner:"Brendon", value:12000, prob:50, weighted:6000, stage:"Discussion" },
  { name:"Uber AI", bu:"AI Solutions", sector:"Tech", owner:"Brendon", value:7500, prob:60, weighted:4500, stage:"Proposal" },
  { name:"Vivo Energy", bu:"AI Solutions", sector:"Logistics", owner:"Freddie", value:0, prob:30, weighted:0, stage:"Discovery" },
  { name:"BCM Mining", bu:"AI Solutions", sector:"Mining", owner:"Brendon", value:0, prob:20, weighted:0, stage:"Early" },
  { name:"Viamo", bu:"AI Solutions", sector:"Tech", owner:"Brendon", value:0, prob:20, weighted:0, stage:"Early" },
];

const SAMPLE_OKRS = {
  "Akhil Singh": {
    Q1: [
      { obj:"Drive Annotation Revenue", priority:true, krs:[
        { desc:"Achieve $150k annotation revenue in Q1", target:"$150k", actual:"$50k", status:"On Track" },
        { desc:"PoC→SOW conversion >30%", target:">30%", actual:"21%", status:"Off Track" },
        { desc:"Lead-to-PoC conversion >20%", target:">20%", actual:"9%", status:"Off Track" },
        { desc:"Land 1 medical project >$100k", target:"1", actual:"0", status:"Off Track" },
      ]},
      { obj:"Reduce Sales Friction", priority:true, krs:[
        { desc:"Sales cycle ≤8 weeks", target:"≤8 wks", actual:"11 wks", status:"Off Track" },
        { desc:"80%+ on-time PoC completions", target:"≥80%", actual:"0%", status:"Off Track" },
      ]},
      { obj:"Build Q1 pipeline", priority:false, krs:[
        { desc:"$1.2M qualified pipeline for Q2", target:"$1.2M", actual:"$410k", status:"Off Track" },
        { desc:">10 mid-ticket deals in pipeline", target:"10", actual:"2", status:"At Risk" },
      ]},
    ],
    Q2: [
      { obj:"Hit the revenue waterline", priority:true, krs:[
        { desc:"$50k annotation MRR by June", target:"$50k", actual:"$33k", status:"Not Started" },
        { desc:"Q2 revenue $210k", target:"$210k", actual:"$35k", status:"Not Started" },
        { desc:"PoC→SOW >30%", target:">30%", actual:"21%", status:"Off Track" },
      ]},
      { obj:"Build partner supply chain", priority:true, krs:[
        { desc:"5 partners vetted", target:"5", actual:"0", status:"Not Started" },
        { desc:"3 partners delivering", target:"3", actual:"0", status:"Not Started" },
        { desc:"Rate cards and SLAs approved", target:"100%", actual:"—", status:"Not Started" },
      ]},
      { obj:"Medical annotation foundation", priority:false, krs:[
        { desc:"Medical lead posted", target:"Posted", actual:"—", status:"Not Started" },
        { desc:"3+ candidates interviewed", target:"3+", actual:"0", status:"Not Started" },
        { desc:"2 medical partners vetted", target:"2", actual:"0", status:"Not Started" },
      ]},
      { obj:"Accountable culture", priority:false, krs:[
        { desc:"Weekly check-ins 100%", target:"100%", actual:"—", status:"Not Started" },
        { desc:"Weekly scoreboard published", target:"Weekly", actual:"—", status:"Not Started" },
        { desc:"3% pool live from April", target:"Live", actual:"—", status:"Not Started" },
      ]},
    ],
  },
  "Elton M'Rabu": {
    Q1: [
      { obj:"Predictable Delivery", priority:true, krs:[
        { desc:"Gross Margin 48%→>50%", target:"≥50%", actual:"48%", status:"Off Track" },
        { desc:"Ops dashboard 100% projects", target:"100%", actual:"40%", status:"On Track" },
        { desc:"Readiness checklist 100%", target:"100%", actual:"60%", status:"On Track" },
      ]},
      { obj:"Incentive Scheme", priority:true, krs:[
        { desc:"Design incentive scheme", target:"100%", actual:"0%", status:"Off Track" },
        { desc:"Pilot on 2+ projects", target:"2", actual:"0", status:"Off Track" },
      ]},
      { obj:"Workforce Strategy", priority:true, krs:[
        { desc:"Scaling plan documented", target:"100%", actual:"0%", status:"Off Track" },
      ]},
    ],
    Q2: [
      { obj:"Consistent quality across all channels", priority:true, krs:[
        { desc:"50 freelancers active", target:"50", actual:"0", status:"Not Started" },
        { desc:"Freelancer FPY ≥90%", target:"≥90%", actual:"—", status:"Not Started" },
        { desc:"Partner FPY ≥90%", target:"≥90%", actual:"—", status:"Not Started" },
        { desc:"Client NPS ≥8/10", target:"≥8/10", actual:"—", status:"Not Started" },
      ]},
      { obj:"Scalable workforce capacity", priority:true, krs:[
        { desc:"250 freelancers qualified", target:"250", actual:"0", status:"Not Started" },
        { desc:"Kenya pod ≥80% utilisation", target:"≥80%", actual:"—", status:"Not Started" },
        { desc:"Onboarding playbook (≤5d ramp)", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Gross margin ≥55%", target:"≥55%", actual:"—", status:"Not Started" },
      ]},
      { obj:"Ops visibility", priority:false, krs:[
        { desc:"Ops dashboard 100% projects", target:"100%", actual:"40%", status:"On Track" },
        { desc:"Weekly reporting to Akhil", target:"Weekly", actual:"—", status:"Not Started" },
        { desc:"Delivery readiness checklist", target:"100%", actual:"—", status:"Not Started" },
      ]},
      { obj:"Performance infrastructure", priority:false, krs:[
        { desc:"2% freelancer pool live April", target:"Live", actual:"—", status:"Not Started" },
        { desc:"TL/QA roles and KPIs signed off", target:"Done", actual:"—", status:"Not Started" },
      ]},
    ],
  },
  "Henry Quaye": {
    Q2: [
      { obj:"Deliver on time and budget", priority:true, krs:[
        { desc:"≥90% milestones on time", target:"≥90%", actual:"—", status:"Not Started" },
        { desc:"Gross margin ≥55%", target:"≥55%", actual:"—", status:"Not Started" },
        { desc:"Readiness checklist 100%", target:"100%", actual:"—", status:"Not Started" },
        { desc:"Client NPS ≥8/10", target:"≥8/10", actual:"—", status:"Not Started" },
      ]},
      { obj:"Develop orchestration layer", priority:false, krs:[
        { desc:"Weekly 1:1s all TLs/QAs", target:"Weekly", actual:"—", status:"Not Started" },
        { desc:"Monthly performance reviews", target:"Monthly", actual:"—", status:"Not Started" },
      ]},
      { obj:"Freelancer/partner ops", priority:false, krs:[
        { desc:"Zero understaffing >48hrs", target:"<48hrs", actual:"—", status:"Not Started" },
        { desc:"Weekly partner check-ins", target:"Weekly", actual:"—", status:"Not Started" },
        { desc:"Escalation process documented", target:"Done", actual:"—", status:"Not Started" },
      ]},
    ],
  },
  "Brendon Gonouya": {
    Q1: [
      { obj:"First Revenue", priority:true, krs:[
        { desc:"$30k booked revenue", target:"$30k", actual:"$10k", status:"On Track" },
        { desc:"10+ qualified opportunities", target:"10", actual:"2", status:"At Risk" },
      ]},
      { obj:"Build Team", priority:false, krs:[
        { desc:"Package Twi speech product", target:"100%", actual:"30%", status:"At Risk" },
        { desc:"Staff core roles 90-day retention", target:"100%", actual:"55%", status:"At Risk" },
        { desc:"Automate 3 tasks via agents", target:"3", actual:"0", status:"Off Track" },
      ]},
      { obj:"Document Grow IP", priority:false, krs:[
        { desc:"Code/models/datasets documented", target:"100%", actual:"0%", status:"Off Track" },
        { desc:"Lessons-learned doc", target:"100%", actual:"0%", status:"Off Track" },
        { desc:"Deployment playbook", target:"100%", actual:"0%", status:"Off Track" },
      ]},
    ],
    Q2: [
      { obj:"Generate first meaningful revenue", priority:true, krs:[
        { desc:"$30k booked revenue", target:"$30k", actual:"$3k", status:"Not Started" },
        { desc:"3+ engagements in delivery", target:"3+", actual:"0", status:"Not Started" },
        { desc:"$100k+ weighted pipeline H2", target:"$100k", actual:"$32k", status:"Off Track" },
      ]},
      { obj:"Refine the AI Solutions offer", priority:true, krs:[
        { desc:"12 qualified meetings booked", target:"12", actual:"0", status:"Not Started" },
        { desc:"Insurance deck + one-pager", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Logistics deck + one-pager", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Healthcare deck + one-pager", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Discovery→delivery process doc", target:"Done", actual:"—", status:"Not Started" },
      ]},
      { obj:"Build AIS infrastructure", priority:false, krs:[
        { desc:"Pricing for all capabilities", target:"Done", actual:"—", status:"Not Started" },
        { desc:"5% pool designed and launched", target:"Live", actual:"—", status:"Not Started" },
        { desc:"Strategy presented to company", target:"Apr", actual:"—", status:"Not Started" },
      ]},
    ],
  },
  "Freddie Monk": {
    Q1: [
      { obj:"Secure Investment", priority:true, krs:[
        { desc:"$300k additional investment", target:"$300k", actual:"$100k", status:"On Track" },
        { desc:"EIS assurance + investor docs", target:"100%", actual:"0%", status:"Off Track" },
        { desc:"Valuation to $6m", target:"100%", actual:"0%", status:"Off Track" },
        { desc:"12 Angel meetings", target:"12", actual:"0", status:"Off Track" },
        { desc:"6 VC meetings", target:"6", actual:"0", status:"Off Track" },
      ]},
    ],
    Q2: [
      { obj:"Secure financial runway", priority:true, krs:[
        { desc:"Raise $100k bridge", target:"$100k", actual:"$0", status:"Not Started" },
        { desc:"Submit 3 grants", target:"3", actual:"1", status:"On Track" },
        { desc:"EIS assurance secured", target:"Done", actual:"—", status:"Off Track" },
      ]},
      { obj:"Drive AI Solutions pipeline", priority:true, krs:[
        { desc:"18 qualified AIS meetings", target:"18", actual:"0", status:"Not Started" },
        { desc:"1 channel partnership", target:"1", actual:"0", status:"Not Started" },
      ]},
      { obj:"High-performance culture", priority:false, krs:[
        { desc:"Monthly dashboard from April", target:"Live", actual:"—", status:"Not Started" },
        { desc:"Exec incentive framework", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Monthly all-hands from May", target:"Live", actual:"—", status:"Not Started" },
      ]},
      { obj:"PR and positioning", priority:false, krs:[
        { desc:"2 thought leadership pieces", target:"2", actual:"0", status:"Not Started" },
        { desc:"1 speaking engagement", target:"1", actual:"0", status:"Not Started" },
        { desc:"2 podcast appearances", target:"2", actual:"0", status:"Not Started" },
      ]},
    ],
  },
  "Edward Bankas": {
    Q1: [
      { obj:"Drive Leads", priority:true, krs:[
        { desc:"25 leads/mo by Q2", target:"25/mo", actual:"13", status:"On Track" },
        { desc:"Lead scoring system", target:"100%", actual:"0%", status:"Off Track" },
        { desc:"3 exec content pieces", target:"3", actual:"0", status:"Off Track" },
      ]},
      { obj:"Thought Leadership", priority:false, krs:[
        { desc:"15 blogs", target:"15", actual:"5", status:"Off Track" },
        { desc:"2 case studies", target:"2", actual:"2", status:"Achieved" },
        { desc:"1 webinar", target:"1", actual:"0", status:"Off Track" },
      ]},
      { obj:"Organic Visibility", priority:false, krs:[
        { desc:"Keywords 853→1100", target:"1100", actual:"1000", status:"On Track" },
        { desc:"LinkedIn 5800→6500", target:"6500", actual:"6185", status:"On Track" },
        { desc:"Inbound leads +25%", target:"+25%", actual:"0%", status:"Off Track" },
      ]},
    ],
    Q2: [
      { obj:"Drive annotation leads", priority:true, krs:[
        { desc:"25 qualified leads/mo by June", target:"25", actual:"13", status:"On Track" },
        { desc:"Lead scoring in CRM", target:"Done", actual:"—", status:"Not Started" },
        { desc:"3 case studies published", target:"3", actual:"0", status:"Not Started" },
      ]},
      { obj:"Support AI Solutions", priority:false, krs:[
        { desc:"AIS website page live", target:"Live", actual:"—", status:"Not Started" },
        { desc:"1 AIS case study", target:"1", actual:"0", status:"Not Started" },
      ]},
      { obj:"Organic visibility", priority:false, krs:[
        { desc:"Keywords 1000→1200", target:"1200", actual:"1000", status:"On Track" },
        { desc:"LinkedIn 6185→7000", target:"7000", actual:"6185", status:"On Track" },
        { desc:"10 blogs (GenAI/MedAI)", target:"10", actual:"5", status:"On Track" },
        { desc:"Support 2 thought leadership + 2 podcasts", target:"4", actual:"0", status:"Not Started" },
      ]},
    ],
  },
  "Davis Frimpong": {
    Q2: [
      { obj:"Stabilise post-restructure", priority:false, krs:[
        { desc:"Attrition <5%", target:"<5%", actual:"1%", status:"Exceeded" },
        { desc:"90% 1:1 coverage", target:"90%", actual:"0%", status:"Off Track" },
        { desc:"Contracts compliant GH/KE/UK", target:"100%", actual:"—", status:"Not Started" },
      ]},
      { obj:"Freelancer HR infrastructure", priority:false, krs:[
        { desc:"Freelancer contract template", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Onboarding process", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Offboarding process", target:"Done", actual:"—", status:"Not Started" },
      ]},
      { obj:"Culture & incentives", priority:false, krs:[
        { desc:"Exec incentive framework", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Incentive policy documented", target:"Done", actual:"—", status:"Not Started" },
        { desc:"2+ culture initiatives", target:"2", actual:"0", status:"Not Started" },
      ]},
      { obj:"Critical recruitment", priority:false, krs:[
        { desc:"ML Lead/CTO shortlist 3+", target:"3+", actual:"0", status:"Not Started" },
        { desc:"Support medical lead hire", target:"Done", actual:"—", status:"Not Started" },
      ]},
    ],
  },
  "Robert Wekesa": {
    Q2: [
      { obj:"Launch Aya Academy V1", priority:true, krs:[
        { desc:"V1 scope approved", target:"20 Apr", actual:"—", status:"Not Started" },
        { desc:"LMS setup complete", target:"30 Apr", actual:"—", status:"Not Started" },
        { desc:"3 ext. certifications integrated", target:"15 May", actual:"0", status:"Not Started" },
        { desc:"3 learning pathways deployed", target:"20 May", actual:"0", status:"Not Started" },
        { desc:"Aya Scholar certification live", target:"31 May", actual:"—", status:"Not Started" },
        { desc:"10-15 scholars enrolled", target:"31 May", actual:"0", status:"Not Started" },
        { desc:"Skills dashboard live", target:"30 Jun", actual:"—", status:"Not Started" },
      ]},
      { obj:"Orchestration layer development", priority:false, krs:[
        { desc:"TL/QA skills benchmark + gaps", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Training plan developed", target:"Done", actual:"—", status:"Not Started" },
        { desc:"First module delivered", target:"Q2", actual:"—", status:"Not Started" },
      ]},
      { obj:"Upskill leadership", priority:false, krs:[
        { desc:"2+ GenAI sessions for exec", target:"2", actual:"0", status:"Not Started" },
      ]},
    ],
  },
  "Prince Oberko": {
    Q1: [
      { obj:"Strategic Planning", priority:true, krs:[
        { desc:"Board Decision Tracker", target:"100%", actual:"70%", status:"On Track" },
        { desc:"2-year strategy doc", target:"100%", actual:"40%", status:"On Track" },
        { desc:"≥90% check-in compliance", target:"≥90%", actual:"60%", status:"On Track" },
      ]},
      { obj:"Grow IP Suspension", priority:true, krs:[
        { desc:"100% IP chain of title", target:"100%", actual:"60%", status:"On Track" },
        { desc:"Restart-ready asset", target:"100%", actual:"70%", status:"On Track" },
        { desc:"Eliminate legal exposure", target:"100%", actual:"60%", status:"On Track" },
        { desc:"Secure infrastructure", target:"100%", actual:"51%", status:"On Track" },
      ]},
      { obj:"Compliance", priority:false, krs:[
        { desc:"Contracts compliant GH/KE/UK", target:"100%", actual:"40%", status:"On Track" },
        { desc:"Data handling SOPs", target:"100%", actual:"35%", status:"On Track" },
        { desc:"IP chain (employees+freelancers)", target:"100%", actual:"50%", status:"On Track" },
      ]},
    ],
    Q2: [
      { obj:"Protect company IP", priority:false, krs:[
        { desc:"100% IP chain of title", target:"100%", actual:"50%", status:"On Track" },
        { desc:"Freelancer IP clauses", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Grow IP archived", target:"Done", actual:"—", status:"Not Started" },
      ]},
      { obj:"De-risk compliance", priority:false, krs:[
        { desc:"Data handling SOPs", target:"Done", actual:"35%", status:"On Track" },
        { desc:"GDPR for freelancer model", target:"Done", actual:"—", status:"Not Started" },
        { desc:"IT security audit", target:"Done", actual:"—", status:"Not Started" },
      ]},
      { obj:"Cloud & client security", priority:false, krs:[
        { desc:"Deployment env operational", target:"Live", actual:"—", status:"Not Started" },
        { desc:"Data segregation framework", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Security protocols documented", target:"Done", actual:"—", status:"Not Started" },
      ]},
    ],
  },
  "Henry Ahiatsi": {
    Q1: [
      { obj:"Financial Visibility", priority:false, krs:[
        { desc:"3-scenario budget model", target:"100%", actual:"90%", status:"On Track" },
        { desc:"Project P&L 100% projects", target:"100%", actual:"0%", status:"Off Track" },
        { desc:"Monthly GM reviews", target:"4", actual:"0", status:"Off Track" },
      ]},
    ],
    Q2: [
      { obj:"Financial visibility", priority:false, krs:[
        { desc:"3-scenario budget updated monthly", target:"Monthly", actual:"90%", status:"On Track" },
        { desc:"Project P&L 100% projects", target:"100%", actual:"0%", status:"Off Track" },
        { desc:"Monthly margin reviews", target:"Monthly", actual:"0", status:"Not Started" },
      ]},
      { obj:"Reporting", priority:false, krs:[
        { desc:"Mgmt accounts by 5th", target:"Monthly", actual:"—", status:"Not Started" },
        { desc:"BU data for dashboard", target:"Monthly", actual:"—", status:"Not Started" },
      ]},
    ],
  },
  "Ama Larbi-Siaw": {
    Q1: [
      { obj:"Stabilise", priority:false, krs:[
        { desc:"Attrition <5%", target:"<5%", actual:"1%", status:"Exceeded" },
        { desc:"90% monthly 1:1s", target:"90%", actual:"0%", status:"Off Track" },
      ]},
      { obj:"Clinical Partners", priority:true, krs:[
        { desc:"10 staffing partners", target:"10", actual:"4", status:"On Track" },
        { desc:"10 med partners", target:"10", actual:"0", status:"Off Track" },
      ]},
      { obj:"Critical Talent", priority:false, krs:[
        { desc:"Kenya team (1 TL + 10)", target:"11", actual:"8", status:"On Track" },
        { desc:"90% pass probation", target:"90%", actual:"0%", status:"Off Track" },
      ]},
      { obj:"Leadership", priority:false, krs:[
        { desc:"2+ GenAI sessions", target:"2", actual:"0", status:"Off Track" },
        { desc:"Incentive scheme designed", target:"100%", actual:"0%", status:"Off Track" },
      ]},
      { obj:"Academy V1", priority:false, krs:[
        { desc:"10 Scholars identified", target:"10", actual:"0", status:"Off Track" },
        { desc:"Mentors assigned 100%", target:"100%", actual:"100%", status:"Achieved" },
      ]},
    ],
    Q2: [
      { obj:"Remote/hybrid transition", priority:false, krs:[
        { desc:"New office operational", target:"End Apr", actual:"—", status:"Not Started" },
        { desc:"Remote working policy", target:"Done", actual:"—", status:"Not Started" },
        { desc:"Remote collaboration tools + norms", target:"End Apr", actual:"—", status:"Not Started" },
      ]},
      { obj:"Local presence & PR", priority:false, krs:[
        { desc:"3+ Ghana BD meetings", target:"3", actual:"0", status:"Not Started" },
        { desc:"2+ networking events attended", target:"2", actual:"0", status:"Not Started" },
        { desc:"1+ local press mention", target:"1", actual:"0", status:"Not Started" },
      ]},
      { obj:"Culture support", priority:false, krs:[
        { desc:"Oversee Davis on 90% 1:1s", target:"90%", actual:"0%", status:"Not Started" },
        { desc:"Monthly pulse check", target:"Monthly", actual:"—", status:"Not Started" },
      ]},
    ],
  },
};

const SAMPLE_CASHFLOW = {
  months:["Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  receipts:[45000,35000,40000,45000,50000,50000,60000,60000,70000,70000],
  costs:[-108121,-84350,-69641,-74791,-64641,-64641,-71641,-64641,-64641,-71641],
  operating:[-63121,-49350,-29641,-29791,-14641,-14641,-11641,-4641,5359,-1641],
  investment:[7041,96800,20000,65000,15000,0,0,0,0,0],
  netCash:[-56080,47450,-9641,35209,359,-14641,-11641,-4641,5359,-1641],
  cashEnd:[40086,87536,77895,113104,113463,98822,87181,82540,87899,86258],
};

const SAMPLE_EXEC_KICKERS = [
  { name:"Akhil Singh", role:"Annotation BU Lead", value:2000, trigger:"TBD — define at start of quarter" },
  { name:"Brendon Gonouya", role:"AI Solutions BU Lead", value:1500, trigger:"TBD — define at start of quarter" },
  { name:"Elton M'Rabu", role:"Head of Delivery", value:1000, trigger:"TBD — define at start of quarter" },
  { name:"Henry Quaye", role:"Head of Ops", value:750, trigger:"TBD — define at start of quarter" },
  { name:"Edward Bankas", role:"Marketing Lead", value:750, trigger:"TBD — define at start of quarter" },
  { name:"Robert Wekesa", role:"Head of L&D", value:500, trigger:"TBD — define at start of quarter" },
  { name:"Davis Frimpong", role:"Head of HR", value:500, trigger:"TBD — define at start of quarter" },
  { name:"Henry Ahiatsi", role:"Head of Finance", value:500, trigger:"TBD — define at start of quarter" },
  { name:"Prince Oberko", role:"CIO", value:500, trigger:"TBD — define at start of quarter" },
];

const CORE_TEAM = [
  { name:"Seyram Botchie", role:"Sales" },{ name:"Darius Owusu", role:"CS" },
  { name:"Michael Asamoa-Marfo", role:"SA" },{ name:"Olord Bashiru", role:"SA" },
  { name:"Henry Quaye", role:"Ops" },
  { name:"Elijah Aidam", role:"TL" },{ name:"Flavier Lung'anyi", role:"TL" },
  { name:"Kelvin Acquaye", role:"TL" },{ name:"Kevin Jones-Quartey", role:"TL" },
  { name:"Anselm Arthur", role:"QA" },{ name:"Francis Asante", role:"QA" },
  { name:"Edward Bankas", role:"Marketing" },
];

const AIS_TEAM = [
  { name:"Philip Afriyie", role:"Jr MLE" },{ name:"Maxwell Ahiamadzor", role:"Jr MLE" },
  { name:"Sharon Iphy", role:"Product" },{ name:"Yaw Brefo", role:"DS (2d)" },
  { name:"Stephen Owusu", role:"Cloud (2d)" },
];

// ═══ UTILITIES ═══
const $k = (n) => n == null ? "—" : typeof n === "number" ? (n < 0 ? `($${Math.abs(n/1000).toFixed(0)}k)` : `$${(n/1000).toFixed(0)}k`) : n;
const pct = (n) => n == null ? "—" : `${(n*100).toFixed(0)}%`;
const bc = { "Exceeded":"bg-blue-100 text-blue-700","Achieved":"bg-green-100 text-green-700","On Track":"bg-green-100 text-green-700","At Risk":"bg-amber-100 text-amber-700","Off Track":"bg-red-100 text-red-700","Not Started":"bg-gray-100 text-gray-500","Pending":"bg-gray-100 text-gray-500" };
function Badge({ status }) { return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-semibold ${bc[status]||"bg-gray-100 text-gray-500"}`}>{status}</span>; }
function Card({ children, className="", border="" }) { return <div className={`bg-white rounded-xl border border-slate-200 p-4 mb-3 ${border} ${className}`}>{children}</div>; }
function PBar({ value, max, color="#2563eb" }) { const p=max>0?Math.min(100,(value/max)*100):0; return <div className="w-full h-[5px] rounded-full bg-gray-200"><div className="h-full rounded-full transition-all duration-700" style={{width:`${p}%`,background:color}}/></div>; }
function STitle({ title, sub }) { return <div className="mb-1"><div className="text-[15px] font-extrabold tracking-tight text-slate-900">{title}</div>{sub&&<div className="text-[10px] text-slate-500">{sub}</div>}</div>; }
function QToggle({ quarter, setQuarter }) { return <div className="flex gap-1 mb-3">{["Q1","Q2"].map(q=><button key={q} onClick={()=>setQuarter(q)} className={`px-3 py-1 rounded text-[10px] font-bold border transition-colors ${quarter===q?"border-blue-500 bg-blue-50 text-blue-600":"border-slate-200 bg-white text-slate-400"}`}>{q} 2026</button>)}</div>; }

function OKRObj({ obj, priority, krs }) {
  const [open, setOpen] = useState(true);
  return <div className="mb-2">
    <button onClick={()=>setOpen(!open)} className={`w-full flex justify-between items-center px-3 py-2 rounded-md font-bold text-xs cursor-pointer ${priority?"bg-amber-100 text-amber-900":"bg-slate-100 text-slate-800"}`}>
      <span>{priority?"⭐ ":""}{obj}</span><span className="text-[10px]">{open?"▾":"▸"}</span>
    </button>
    {open&&<div className="ml-1">{krs.map((kr,i)=><div key={i} className="grid grid-cols-[1fr_70px_70px_90px] gap-1 px-3 py-1.5 text-[11px] items-center border-b border-slate-50">
      <span className="text-slate-700">{kr.desc}</span><span className="text-right text-slate-500">{kr.target}</span><span className="text-right font-medium">{kr.actual||"—"}</span><span className="text-right"><Badge status={kr.status}/></span>
    </div>)}</div>}
  </div>;
}

function OKRBlock({ owner, title, okrs, quarter }) {
  const data=okrs?.[quarter];
  if(!data||data.length===0) return null;
  return <Card><div className="text-[13px] font-bold mb-2">{owner} — {title}</div>{data.map((o,i)=><OKRObj key={i} obj={o.obj} priority={o.priority} krs={o.krs}/>)}</Card>;
}

// ═══ ACCESS SCREEN ═══
function AccessScreen({ onAccess }) {
  const [code,setCode]=useState("");const [error,setError]=useState(false);
  const check=()=>{if(code==="ayaexec")onAccess("exec");else if(code==="aya2026")onAccess("company");else setError(true);};
  return <div className="min-h-screen flex items-center justify-center" style={{background:"linear-gradient(135deg,#0f172a,#1e3a5f,#0f172a)"}}>
    <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
      <div className="text-center mb-6"><div className="text-[10px] font-bold text-blue-500 tracking-widest uppercase mb-1">Aya Data</div><div className="text-xl font-extrabold text-slate-900 tracking-tight">Performance Dashboard</div><div className="text-xs text-slate-400 mt-1">Enter your access code to continue</div></div>
      <input type="password" value={code} onChange={e=>{setCode(e.target.value);setError(false);}} onKeyDown={e=>e.key==="Enter"&&check()} placeholder="Access code" className={`w-full px-4 py-3 rounded-lg border text-sm font-medium outline-none ${error?"border-red-400 bg-red-50":"border-slate-200"}`}/>
      {error&&<div className="text-red-500 text-[10px] font-semibold mt-1">Invalid code. Try again.</div>}
      <button onClick={check} className="w-full mt-3 py-3 rounded-lg bg-slate-900 text-white font-bold text-sm hover:bg-slate-800 transition cursor-pointer">Enter Dashboard</button>
    </div>
  </div>;
}

// ═══ TAB: OVERVIEW ═══
function OverviewTab({ config:c, financials, pipeline, isExec }) {
  const mx=72000,mp=(c.currentMRR/mx)*100,wp=(c.waterline/mx)*100,sp=(c.stretch/mx)*100;
  const ap=pipeline.filter(d=>d.bu==="Annotation").sort((a,b)=>b.weighted-a.weighted).slice(0,3);
  const ip=pipeline.filter(d=>d.bu==="AI Solutions").sort((a,b)=>b.weighted-a.weighted).slice(0,3);
  const at=pipeline.filter(d=>d.bu==="Annotation").reduce((s,d)=>s+d.weighted,0);
  const it=pipeline.filter(d=>d.bu==="AI Solutions").reduce((s,d)=>s+d.weighted,0);
  return <div>
    <Card>
      <div className="text-[15px] font-extrabold tracking-tight">Financial Overview</div><div className="text-[10px] text-slate-500">BU-level revenue · Updated monthly</div>
      <div className="relative mt-5 mb-2">
        <div className="w-full h-[18px] rounded-full bg-slate-800 relative overflow-hidden"><div className="h-full rounded-full transition-all duration-1000" style={{width:`${mp}%`,background:"linear-gradient(90deg,rgba(217,119,6,0.4),#d97706)"}}/></div>
        <div className="absolute top-[-3px] w-[2px] h-[24px] rounded-sm bg-amber-500" style={{left:`${wp}%`}}><div className="absolute top-[-16px] left-1/2 -translate-x-1/2 text-[8px] font-bold text-amber-500 whitespace-nowrap">Waterline $50k</div></div>
        <div className="absolute top-[-3px] w-[2px] h-[24px] rounded-sm bg-green-600" style={{left:`${sp}%`}}><div className="absolute top-[-16px] left-1/2 -translate-x-1/2 text-[8px] font-bold text-green-600 whitespace-nowrap">Stretch $60k</div></div>
        <div className="flex justify-between text-[9px] text-slate-400 mt-1"><span>$0</span><span>$72k</span></div>
        <div className="text-center text-[15px] font-black text-amber-600 mt-1">${(c.currentMRR/1000).toFixed(0)}k <span className="text-[11px] font-normal text-slate-500">current MRR</span></div>
      </div>
      <div className="grid grid-cols-2 gap-3 my-3">
        <div className="bg-slate-50 rounded-lg p-3 text-center border-l-[3px] border-blue-600"><div className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Annotation MRR</div><div className="text-xl font-black text-blue-600">${(c.annotationMRR/1000).toFixed(0)}k</div><div className="text-[9px] text-slate-400">Target: $50k by July</div></div>
        <div className="bg-slate-50 rounded-lg p-3 text-center border-l-[3px] border-red-600"><div className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">AI Solutions MRR</div><div className="text-xl font-black text-red-600">${(c.aisMRR/1000).toFixed(0)}k</div><div className="text-[9px] text-slate-400">Project-based · ramping</div></div>
      </div>
      {isExec&&<div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-slate-50 rounded-lg p-3 text-center border-l-[3px] border-purple-600"><div className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Cash in Bank</div><div className="text-xl font-black text-purple-600">${(c.cashInBank/1000).toFixed(0)}k</div></div>
        <div className="bg-slate-50 rounded-lg p-3 text-center border-l-[3px] border-purple-600"><div className="text-[9px] font-bold text-slate-500 uppercase tracking-wide">Runway</div><div className="text-xl font-black text-purple-600">{c.runway.toFixed(1)} mo</div></div>
      </div>}
      <div className="overflow-x-auto"><table className="w-full text-[11px] border-collapse">
        <thead><tr className="border-b-2 border-slate-200">{["Month","Ann. Rev","AIS Rev","Total","Rev Target","MRR Target","Costs","Margin"].map(h=><th key={h} className={`py-1.5 px-1.5 text-[9px] font-bold text-slate-500 uppercase tracking-wide ${h!=="Month"?"text-right":"text-left"}`}>{h}</th>)}</tr></thead>
        <tbody>{financials.map((r,i)=><tr key={i} className="border-b border-slate-50">
          <td className="py-1.5 px-1.5 font-bold">{r.month}{r.actual?" ✓":""}</td>
          <td className={`py-1.5 px-1.5 text-right ${r.annRev==null?"text-slate-300":""}`}>{r.annRev!=null?$k(r.annRev):"—"}</td>
          <td className={`py-1.5 px-1.5 text-right ${r.aisRev==null?"text-slate-300":""}`}>{r.aisRev!=null?$k(r.aisRev):"—"}</td>
          <td className="py-1.5 px-1.5 text-right font-bold">{r.total!=null?$k(r.total):"—"}</td>
          <td className="py-1.5 px-1.5 text-right text-slate-500">{$k(r.revTarget)}</td>
          <td className="py-1.5 px-1.5 text-right text-slate-500">{$k(r.mrrTarget)}</td>
          <td className={`py-1.5 px-1.5 text-right ${r.costs!=null?"text-red-600":"text-slate-300"}`}>{r.costs!=null?$k(r.costs):"—"}</td>
          <td className={`py-1.5 px-1.5 text-right ${r.margin!=null&&r.margin<0?"text-red-600":r.margin!=null?"text-green-600":""}`}>{r.margin!=null?pct(r.margin):"—"}</td>
        </tr>)}</tbody>
      </table></div>
    </Card>
    <div className="grid grid-cols-2 gap-3">
      {[{t:"Annotation Pipeline — Top 3",d:ap,total:at,cl:"text-blue-600"},{t:"AI Solutions Pipeline — Top 3",d:ip,total:it,cl:"text-red-600"}].map(p=><Card key={p.t}>
        <div className="text-[13px] font-extrabold">{p.t}</div><div className="text-[10px] text-slate-500 mb-2">By weighted revenue</div>
        {p.d.map((d,i)=><div key={i} className="flex justify-between items-center px-3 py-2 rounded-md mb-1 bg-slate-50">
          <div><div className="font-bold text-xs">{d.name}</div><div className="text-[10px] text-slate-500">{d.sector} · ${(d.value/1000).toFixed(0)}k · {d.prob}%</div></div>
          <div className={`font-extrabold text-xs ${p.cl}`}>${(d.weighted/1000).toFixed(1)}k</div>
        </div>)}
        <div className="text-right text-[10px] text-slate-500 mt-1">Total weighted: ${(p.total/1000).toFixed(0)}k</div>
      </Card>)}
    </div>
    <div className="mt-2"><STitle title="Company Scorecard" sub="Q2 2026 functional progress"/>
      <div className="grid grid-cols-3 gap-3 mt-2">
        {[{l:"ANNOTATION BU",s:"Akhil Singh · $900k target",co:"#2563eb",bc:"border-t-blue-600",tc:"text-blue-600",c1l:"Q2 Revenue",c1v:"$35k",c1s:"of $210k",c2l:"PoC Conv.",c2v:"21%",c2s:"Target: >30%",pv:35000,pm:210000,pp:"17% of Q2 target"},
          {l:"AI SOLUTIONS BU",s:"Brendon Gonouya · $100k target",co:"#dc2626",bc:"border-t-red-600",tc:"text-red-600",c1l:"Q2 Revenue",c1v:"$3k",c1s:"of $30k",c2l:"Deals",c2v:"0",c2s:"Target: 3+",pv:3000,pm:30000,pp:"10% of Q2 target"},
          {l:"SUPPORT FUNCTIONS",s:"CEO, Marketing, HR, L&D, Finance, CIO",co:"#059669",bc:"border-t-green-600",tc:"text-green-600",c1l:"Leads/mo",c1v:"13",c1s:"Target: 25",c2l:"Attrition",c2v:"1%",c2s:"Target: <5%",pv:45,pm:100,pp:"45% avg progress"}
        ].map(s=><Card key={s.l} border={`border-t-[3px] ${s.bc}`}>
          <div className={`text-xs font-extrabold ${s.tc}`}>{s.l}</div><div className="text-[10px] text-slate-500">{s.s}</div>
          <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="bg-slate-50 rounded-lg p-2 text-center"><div className="text-[9px] font-bold text-slate-500 uppercase">{s.c1l}</div><div className="text-base font-black">{s.c1v}</div><div className="text-[9px] text-slate-400">{s.c1s}</div></div>
            <div className="bg-slate-50 rounded-lg p-2 text-center"><div className="text-[9px] font-bold text-slate-500 uppercase">{s.c2l}</div><div className={`text-base font-black ${s.c2v==="1%"?"text-green-600":""}`}>{s.c2v}</div><div className="text-[9px] text-slate-400">{s.c2s}</div></div>
          </div>
          <div className="mt-2"><PBar value={s.pv} max={s.pm} color={s.co}/><div className="text-[9px] text-slate-500 mt-1">{s.pp}</div></div>
        </Card>)}
      </div>
    </div>
  </div>;
}

// ═══ TAB: ANNOTATION BU ═══
function AnnotationTab({ okrs, isExec }) {
  const [q,setQ]=useState("Q2");const q1=q==="Q1";
  return <div><STitle title="Annotation BU" sub="Revenue, individual KPIs, and exec OKRs"/><QToggle quarter={q} setQuarter={setQ}/>
    <Card className={`border-l-[3px] ${q1?"border-l-slate-400":"border-l-blue-600"}`}>
      {q1?<div><div className="text-sm font-extrabold">Q1 2026 — Final Scorecard</div><div className="text-[11px] text-slate-500 mt-1">Annotation revenue: $93k of $150k target (62%). Pipeline built: $410k of $1.2M target.</div></div>
        :<div className="flex justify-between items-center"><div><div className="text-sm font-extrabold">Q2 Revenue: $35k of $210k</div><div className="text-[11px] text-slate-500">MRR: $33k · Partners delivering: 0/3 · Freelancers active: 0/50</div></div><Badge status="At Risk"/></div>}
    </Card>
    {isExec&&<><OKRBlock owner="Akhil Singh" title="Annotation BU Lead" okrs={okrs["Akhil Singh"]} quarter={q}/><OKRBlock owner="Elton M'Rabu" title="Head of Delivery" okrs={okrs["Elton M'Rabu"]} quarter={q}/>{!q1&&<OKRBlock owner="Henry Quaye" title="Head of Operations" okrs={okrs["Henry Quaye"]} quarter={q}/>}</>}

    <Card><div className="text-[13px] font-bold mb-3">Team Leads — Monthly KPIs</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200">{["Name","Loc","Freelancer Retention","Project NPS","Team Quality","Team TPT","Pool?"].map((h,i)=><th key={h} className={`py-1.5 px-1 text-[9px] font-bold text-slate-500 uppercase ${i>1?"text-center":"text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{[{n:"Elijah Aidam",f:"🇬🇭"},{n:"Flavier Lung'anyi",f:"🇰🇪"},{n:"Kelvin Acquaye",f:"🇬🇭"},{n:"Kevin Jones-Quartey",f:"🇬🇭"}].map(p=><tr key={p.n} className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">{p.n}</td><td className="py-1.5 px-1">{p.f}</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center"><Badge status="Pending"/></td></tr>)}</tbody>
      <tfoot><tr className="border-t-2 border-slate-200"><td colSpan={2} className="py-1 px-1 text-[9px] text-green-600 font-bold">TARGET</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">≥85%</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">≥8/10</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">≥95%</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">On bench</td><td></td></tr></tfoot></table></Card>

    <Card><div className="text-[13px] font-bold mb-3">QA Leads — Monthly KPIs</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200">{["Name","Loc","Defect Escape Rate","Project NPS","Pool?"].map((h,i)=><th key={h} className={`py-1.5 px-1 text-[9px] font-bold text-slate-500 uppercase ${i>1?"text-center":"text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{["Anselm Arthur","Francis Asante"].map(n=><tr key={n} className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">{n}</td><td className="py-1.5 px-1">🇬🇭</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center"><Badge status="Pending"/></td></tr>)}</tbody>
      <tfoot><tr className="border-t-2 border-slate-200"><td colSpan={2} className="py-1 px-1 text-[9px] text-green-600 font-bold">TARGET</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">≤2%</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">≥8/10</td><td></td></tr></tfoot></table></Card>

    <Card><div className="text-[13px] font-bold mb-3">Solutions Architects — Monthly KPIs</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200">{["Name","Inbound PoC Conv.","Partner PoC Conv.","Margin Accuracy","Pool?"].map((h,i)=><th key={h} className={`py-1.5 px-1 text-[9px] font-bold text-slate-500 uppercase ${i>0?"text-center":"text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{["Michael Asamoa-Marfo","Olord Bashiru"].map(n=><tr key={n} className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">{n}</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center"><Badge status="Pending"/></td></tr>)}</tbody>
      <tfoot><tr className="border-t-2 border-slate-200"><td className="py-1 px-1 text-[9px] text-green-600 font-bold">TARGET</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">≥20%</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">≥50%</td><td className="py-1 text-center text-[9px] text-green-600 font-bold">≥70%</td><td></td></tr></tfoot></table></Card>

    <Card><div className="text-[13px] font-bold mb-3">Sales & Customer Success</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200">{["Name","Role","Rev Target","Actual","Other KPIs","Pool?"].map((h,i)=><th key={h} className={`py-1.5 px-1 text-[9px] font-bold text-slate-500 uppercase ${i>=2&&i<=3?"text-right":i>=4?"text-center":"text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>
        <tr className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">Seyram Botchie</td><td>Sales</td><td className="text-right">$35k/mo</td><td className="text-right">—</td><td className="text-center text-[10px]">Leads: —/10 · Pipeline: —/$400k</td><td className="text-center"><Badge status="Pending"/></td></tr>
        <tr className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">Darius Owusu</td><td>CS</td><td className="text-right">$20k/mo</td><td className="text-right">—</td><td className="text-center text-[10px]">Retention: — · NPS: —</td><td className="text-center"><Badge status="Pending"/></td></tr>
      </tbody></table></Card>

    <Card><div className="text-[13px] font-bold mb-3">Marketing — Edward Bankas</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200"><th className="py-1.5 px-1 text-left text-[9px] font-bold text-slate-500 uppercase">KPI</th><th className="py-1.5 px-1 text-center text-[9px] font-bold text-slate-500 uppercase">Target (Apr)</th><th className="py-1.5 px-1 text-center text-[9px] font-bold text-slate-500 uppercase">Actual</th><th className="py-1.5 px-1 text-center text-[9px] font-bold text-slate-500 uppercase">Pool?</th></tr></thead>
      <tbody><tr className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">Qualified leads</td><td className="text-center">15</td><td className="text-center">—</td><td className="text-center"><Badge status="Pending"/></td></tr></tbody>
      <tfoot><tr><td colSpan={4} className="py-1 px-1 text-[9px] text-slate-500">Ramping gate: Apr 15 → May 20 → Jun 25 leads/month</td></tr></tfoot></table></Card>
  </div>;
}

// ═══ TAB: AI SOLUTIONS BU ═══
function AISolutionsTab({ okrs, isExec }) {
  const [q,setQ]=useState("Q2");const q1=q==="Q1";
  return <div><STitle title="AI Solutions BU" sub="Revenue, pipeline, team KPIs, and exec OKRs"/><QToggle quarter={q} setQuarter={setQ}/>
    <Card className={`border-l-[3px] ${q1?"border-l-slate-400":"border-l-red-600"}`}>
      {q1?<div><div className="text-sm font-extrabold">Q1 2026 — Final Scorecard</div><div className="text-[11px] text-slate-500 mt-1">AIS revenue: $4k. $10k booked of $30k target. 2 qualified opportunities of 10 target.</div></div>
        :<div className="flex justify-between items-center"><div><div className="text-sm font-extrabold">Q2 Revenue: $3k of $30k</div><div className="text-[11px] text-slate-500">Deals closed: 0/3 · Pipeline: $32k weighted · Client NPS: —</div></div><Badge status="At Risk"/></div>}
    </Card>
    {isExec&&<OKRBlock owner="Brendon Gonouya" title="AI Solutions BU Lead" okrs={okrs["Brendon Gonouya"]} quarter={q}/>}
    <Card><div className="text-[13px] font-bold mb-2">AI Solutions Team — Monthly KPIs</div><div className="text-[10px] text-slate-500 mb-3">Team gate: Client NPS ≥8/10 to unlock 5% pool</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200">{["Name","Role","KPI 1","KPI 2","KPI 3","Pool?"].map((h,i)=><th key={h} className={`py-1.5 px-1 text-[9px] font-bold text-slate-500 uppercase ${i>=2?"text-center":"text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{[{n:"Philip Afriyie",r:"Jr MLE",k1:"On-time: —/≥90%",k2:"Code quality: —/≥90%",k3:"—"},{n:"Maxwell Ahiamadzor",r:"Jr MLE",k1:"On-time: —/≥90%",k2:"Code quality: —/≥90%",k3:"—"},{n:"Sharon Iphy",r:"Product",k1:"Materials: —/100%",k2:"Turnaround: —/≤5d",k3:"Demos: —/100%"},{n:"Yaw Brefo",r:"DS (2d)",k1:"On-time: —/≥90%",k2:"Grants: 0/2",k3:"—"},{n:"Stephen Owusu",r:"Cloud (2d)",k1:"Envs: —/100%",k2:"Uptime: —/≥99%",k3:"Security: —/100%"}].map(p=><tr key={p.n} className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">{p.n}</td><td className="py-1.5 px-1">{p.r}</td><td className="py-1.5 px-1 text-center text-[10px]">{p.k1}</td><td className="py-1.5 px-1 text-center text-[10px]">{p.k2}</td><td className="py-1.5 px-1 text-center text-[10px]">{p.k3}</td><td className="py-1.5 px-1 text-center"><Badge status="Pending"/></td></tr>)}</tbody></table></Card>
  </div>;
}

// ═══ TAB: SUPPORT FUNCTIONS ═══
function SupportTab({ okrs, isExec }) {
  const [q,setQ]=useState("Q2");const q1=q==="Q1";
  return <div><STitle title="Support Functions" sub="CEO, Marketing, HR, L&D, Finance, Governance"/><QToggle quarter={q} setQuarter={setQ}/>
    {isExec&&<>
      <OKRBlock owner="Freddie Monk" title="CEO" okrs={okrs["Freddie Monk"]} quarter={q}/>
      <OKRBlock owner="Ama Larbi-Siaw" title="CPO & Co-Founder" okrs={okrs["Ama Larbi-Siaw"]} quarter={q}/>
      <OKRBlock owner="Edward Bankas" title="Marketing Lead" okrs={okrs["Edward Bankas"]} quarter={q}/>
      {!q1&&<OKRBlock owner="Davis Frimpong" title="Head of HR" okrs={okrs["Davis Frimpong"]} quarter={q}/>}
      {!q1&&<OKRBlock owner="Robert Wekesa" title="Head of L&D" okrs={okrs["Robert Wekesa"]} quarter={q}/>}
      <OKRBlock owner="Prince Oberko" title="CIO (3d/wk)" okrs={okrs["Prince Oberko"]} quarter={q}/>
      <OKRBlock owner="Henry Ahiatsi" title="Finance (3d/wk)" okrs={okrs["Henry Ahiatsi"]} quarter={q}/>
    </>}
    <div className="grid grid-cols-2 gap-3">
      <Card><div className="text-xs font-bold">Marketing — Edward Bankas</div><div className="text-[10px] text-slate-500 mb-2">Leads, content, SEO, CRM</div><table className="w-full text-[11px]"><tbody>{[["Qualified leads/mo","13 / 25","On Track"],["Case studies","0 / 3","Not Started"],["Blogs","5 / 10","On Track"],["LinkedIn","6,185 / 7,000","On Track"]].map(([k,v,s])=><tr key={k}><td className="py-1">{k}</td><td className="py-1 text-right font-bold">{v}</td><td className="py-1 text-center"><Badge status={s}/></td></tr>)}</tbody></table></Card>
      <Card><div className="text-xs font-bold">People & HR — Davis Frimpong</div><div className="text-[10px] text-slate-500 mb-2">Stabilisation, freelancer HR</div><table className="w-full text-[11px]"><tbody>{[["Attrition","1% / <5%","Exceeded"],["1:1 coverage","0% / 90%","Off Track"],["ML Lead shortlist","0 / 3","Not Started"]].map(([k,v,s])=><tr key={k}><td className="py-1">{k}</td><td className="py-1 text-right font-bold">{v}</td><td className="py-1 text-center"><Badge status={s}/></td></tr>)}</tbody></table></Card>
      <Card><div className="text-xs font-bold">L&D — Robert Wekesa</div><div className="text-[10px] text-slate-500 mb-2">Aya Academy, TL/QA development</div><table className="w-full text-[11px]"><tbody>{[["Academy V1 scope","Due 20 Apr","Not Started"],["Scholars enrolled","0 / 15","Not Started"],["GenAI exec training","0 / 2","Not Started"]].map(([k,v,s])=><tr key={k}><td className="py-1">{k}</td><td className="py-1 text-right font-bold">{v}</td><td className="py-1 text-center"><Badge status={s}/></td></tr>)}</tbody></table></Card>
      <Card><div className="text-xs font-bold">Finance — Henry Ahiatsi (3d/wk)</div><div className="text-[10px] text-slate-500 mb-2">Budget, P&L, reporting</div><table className="w-full text-[11px]"><tbody>{[["Budget model","90%","On Track"],["Project P&L","0%","Off Track"],["Mgmt accounts by 5th","—","Not Started"]].map(([k,v,s])=><tr key={k}><td className="py-1">{k}</td><td className="py-1 text-right font-bold">{v}</td><td className="py-1 text-center"><Badge status={s}/></td></tr>)}</tbody></table></Card>
    </div>
  </div>;
}

// ═══ TAB: INCENTIVES ═══
function IncentivesTab({ config:c, isExec }) {
  const cp=c.annotationMRR*0.03,ap=c.aisMRR*0.05;
  return <div><STitle title="Incentive Dashboard" sub="Core Team (3%) and AI Solutions Team (5%) · Monthly payouts"/>
    <div className="grid grid-cols-2 gap-3 mb-3">
      <Card border="border-t-[3px] border-t-blue-600"><div className="text-2xl font-black text-blue-600">3%</div><div className="text-[13px] font-bold">Core Team Pool</div><div className="text-[10px] text-slate-500">of Annotation Revenue</div><div className="text-[11px] mt-2"><strong>Who:</strong> Sales, Ops, TLs, QAs, SAs, Edward (Marketing)</div><div className="text-[11px]"><strong>Gate:</strong> Monthly KPI ≥95% composite</div></Card>
      <Card border="border-t-[3px] border-t-red-600"><div className="text-2xl font-black text-red-600">5%</div><div className="text-[13px] font-bold">AI Solutions Pool</div><div className="text-[10px] text-slate-500">of AI Solutions Revenue</div><div className="text-[11px] mt-2"><strong>Who:</strong> Philip, Maxwell, Sharon, Yaw, Stephen</div><div className="text-[11px]"><strong>Gate:</strong> Client NPS ≥8/10 + individual KPIs</div></Card>
    </div>
    <Card><div className="text-[13px] font-bold mb-1">Core Team — April 2026</div><div className="text-[10px] text-slate-500 mb-3">3% of ${(c.annotationMRR/1000).toFixed(0)}k = ${cp.toFixed(0)} pool · 12 eligible · ${(cp/12).toFixed(2)} per qualifier</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200">{["Name","Role","KPI Score","Qualified?","Payout"].map((h,i)=><th key={h} className={`py-1.5 px-1 text-[9px] font-bold text-slate-500 uppercase ${i>=2&&i<=3?"text-center":i===4?"text-right":"text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{CORE_TEAM.map(p=><tr key={p.name} className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">{p.name}</td><td className="py-1.5 px-1">{p.role}</td><td className="py-1.5 px-1 text-center">{p.name==="Edward Bankas"?"—/15 leads":"—"}</td><td className="py-1.5 px-1 text-center"><Badge status="Pending"/></td><td className="py-1.5 px-1 text-right">—</td></tr>)}</tbody></table>
      <div className="text-[9px] text-slate-500 mt-1">Edward's gate ramps: Apr 15 → May 20 → Jun 25 leads/month</div></Card>
    <Card><div className="text-[13px] font-bold mb-1">AI Solutions Team — April 2026</div><div className="text-[10px] text-slate-500 mb-3">5% of ${(c.aisMRR/1000).toFixed(0)}k = ${ap.toFixed(0)} pool · 5 eligible · ${(ap/5).toFixed(2)} per qualifier · Team NPS gate: —</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200">{["Name","Role","KPI Score","Qualified?","Payout"].map((h,i)=><th key={h} className={`py-1.5 px-1 text-[9px] font-bold text-slate-500 uppercase ${i>=2&&i<=3?"text-center":i===4?"text-right":"text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{AIS_TEAM.map(p=><tr key={p.name} className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">{p.name}</td><td className="py-1.5 px-1">{p.role}</td><td className="py-1.5 px-1 text-center">—</td><td className="py-1.5 px-1 text-center"><Badge status="Pending"/></td><td className="py-1.5 px-1 text-right">—</td></tr>)}</tbody></table></Card>
    <Card><div className="text-[13px] font-bold mb-2">Payout History</div><div className="text-[10px] text-slate-500 mb-2">Monthly record of who qualified and earned</div><div className="text-[11px] text-slate-500 bg-slate-50 p-3 rounded-md">No payouts yet — first payouts April 2026</div></Card>
    {isExec&&<Card><div className="text-[13px] font-bold mb-1">Executive Performance Kickers</div><div className="text-[10px] text-slate-500 mb-3">Starting Q3 2026. Q2 is the "prove it" quarter — no payouts.</div>
      <table className="w-full text-[11px] border-collapse"><thead><tr className="border-b-2 border-slate-200">{["Name","Role","Kicker Trigger","Value","Achieved?"].map((h,i)=><th key={h} className={`py-1.5 px-1 text-[9px] font-bold text-slate-500 uppercase ${i===3?"text-right":i===4?"text-center":"text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{SAMPLE_EXEC_KICKERS.map(k=><tr key={k.name} className="border-b border-slate-50"><td className="py-1.5 px-1 font-bold">{k.name}</td><td className="py-1.5 px-1">{k.role}</td><td className="py-1.5 px-1 text-slate-500">{k.trigger}</td><td className="py-1.5 px-1 text-right font-bold">${k.value.toLocaleString()}</td><td className="py-1.5 px-1 text-center"><Badge status="Pending"/></td></tr>)}</tbody>
      <tfoot><tr className="border-t-2 border-slate-200"><td colSpan={3} className="py-1.5 px-1 font-extrabold">TOTAL</td><td className="py-1.5 px-1 text-right font-extrabold">${SAMPLE_EXEC_KICKERS.reduce((s,k)=>s+k.value,0).toLocaleString()}</td><td></td></tr></tfoot></table></Card>}
  </div>;
}

// ═══ TAB: ORG STRUCTURE (fixed indentation via pixel margins) ═══
const os={blue:"bg-blue-50 border border-blue-200",red:"bg-red-50 border border-red-200",green:"bg-green-50 border border-green-200",purple:"bg-purple-50 border border-purple-200",pink:"bg-fuchsia-50 border border-fuchsia-300",dashed:"border border-dashed border-gray-300 bg-gray-50",faded:"opacity-60"};
function ON({name,role,flag,style,ml=0}){return<div className={`flex items-center gap-1.5 py-[3px] px-2 rounded text-[11px] mb-[2px] ${os[style]||""}`} style={{marginLeft:ml}}><span className="font-semibold" style={{minWidth:125}}>{name}</span>{role&&<span className="text-[10px] text-slate-500 flex-1">{role}</span>}{flag&&<span className="text-[10px]">{flag}</span>}</div>;}
function OL({text,ml=0}){return<div className="text-[9px] font-bold uppercase tracking-wide text-slate-400 mt-2 mb-[2px] pl-0.5" style={{marginLeft:ml}}>{text}</div>;}

function OrgTab(){return<div><STitle title="Organisation Structure" sub="Q2 2026 · All reporting lines shown"/>
  <div className="grid grid-cols-3 gap-3 mt-2" style={{alignItems:"start"}}>
    <Card border="border-t-[3px] border-t-blue-600">
      <div className="text-xs font-extrabold text-blue-600 uppercase tracking-wide">Annotation BU</div><div className="text-[10px] text-slate-500 mb-3">$900k target</div>
      <ON name="Akhil Singh" role="BU Lead → Freddie" style="blue"/>
      <OL text="Delivery → Akhil" ml={16}/><ON name="Elton M'Rabu" role="Head of Delivery" flag="🇰🇪" style="blue" ml={16}/>
      <ON name="Henry Quaye" role="Head of Ops" flag="🇬🇭" ml={32}/>
      <OL text="TLs → Henry" ml={48}/><ON name="Elijah Aidam" flag="🇬🇭" ml={48}/><ON name="Flavier Lung'anyi" flag="🇰🇪" ml={48}/><ON name="Kelvin Acquaye" flag="🇬🇭" ml={48}/><ON name="Kevin Jones-Quartey" flag="🇬🇭" ml={48}/>
      <OL text="QAs → Henry" ml={48}/><ON name="Anselm Arthur" flag="🇬🇭" ml={48}/><ON name="Francis Asante" flag="🇬🇭" ml={48}/>
      <OL text="Via TLs" ml={48}/><ON name="Anita · Asare · Samuel" role="PoC" ml={48} style="faded"/><ON name="Freelancers · Partners · KE Pod" ml={48} style="dashed"/>
      <OL text="SAs → Akhil" ml={16}/><ON name="Michael Asamoa-Marfo" ml={16}/><ON name="Olord Bashiru" ml={16}/>
      <OL text="Sales → Akhil" ml={16}/><ON name="Seyram Botchie" role="Sales" ml={16}/><ON name="Darius Owusu" role="CS" ml={16}/>
    </Card>
    <Card border="border-t-[3px] border-t-red-600">
      <div className="text-xs font-extrabold text-red-600 uppercase tracking-wide">AI Solutions BU</div><div className="text-[10px] text-slate-500 mb-3">$100k target</div>
      <ON name="Brendon Gonouya" role="BU Lead → Freddie" style="red"/>
      <OL text="Core → Brendon" ml={16}/><ON name="Philip Afriyie" role="Jr MLE" ml={16}/><ON name="Maxwell Ahiamadzor" role="Jr MLE" ml={16}/><ON name="Sharon Iphy" role="Product" ml={16}/>
      <OL text="Part-time → Brendon" ml={16}/><ON name="Yaw Brefo" role="DS 2d/wk" ml={16} style="dashed"/><ON name="Stephen Owusu" role="Cloud 2d/wk" ml={16} style="dashed"/>
    </Card>
    <Card border="border-t-[3px] border-t-green-600">
      <div className="text-xs font-extrabold text-green-600 uppercase tracking-wide">Leadership & Shared Services</div><div className="text-[10px] text-slate-500 mb-3">Report to Freddie or Ama</div>
      <ON name="Freddie Monk" role="CEO" style="purple"/><ON name="Ama Larbi-Siaw" role="CPO & Co-Founder" style="pink"/>
      <OL text="Marketing → Freddie" ml={16}/><ON name="Edward Bankas" ml={16} style="green"/><ON name="Augustine Noi" role="Web Dev" ml={32}/>
      <OL text="L&D → Ama" ml={16}/><ON name="Robert Wekesa" ml={16} style="green"/><ON name="Kevin Aholou" role="Training" ml={32}/>
      <OL text="HR → Ama" ml={16}/><ON name="Davis Frimpong" ml={16} style="green"/><ON name="Emmanuel Aggrey" role="HR" ml={32}/>
      <OL text="Governance (3d/wk) → Freddie" ml={16}/><ON name="Prince Oberko" role="CIO" ml={16} style="dashed"/><ON name="Isaac Kondo" role="Data Protection" ml={32}/><ON name="Caleb Darfour" role="Process" ml={32}/>
      <OL text="Finance (3d/wk) → Freddie" ml={16}/><ON name="Henry Ahiatsi" role="Finance" ml={16} style="dashed"/><ON name="Dennis Banahene" role="Finance" ml={32}/>
    </Card>
  </div>
</div>;}

// ═══ TAB: CASHFLOW ═══
function CashflowTab({cashflow:cf}){
  const f=(v)=>v==null?"—":v<0?`($${Math.abs(v/1000).toFixed(0)}k)`:`$${(v/1000).toFixed(0)}k`;
  return<div><STitle title="Cash Flow Projection" sub="March–December 2026 · Exec/Board only"/>
    <Card className="border-l-[3px] border-l-red-600"><div className="overflow-x-auto">
      <table className="w-full text-[10px] border-collapse" style={{minWidth:800}}>
        <thead><tr className="border-b-2 border-slate-200"><th className="py-1.5 px-1 text-left"></th>{cf.months.map(m=><th key={m} className="py-1.5 px-1 text-right font-bold text-slate-500">{m}</th>)}</tr></thead>
        <tbody>
          <tr className="bg-green-50"><td className="py-1.5 px-1 font-bold">Receipts</td>{cf.receipts.map((v,i)=><td key={i} className={`py-1.5 px-1 text-right ${i===4?"font-bold text-green-600":""}`}>{f(v)}</td>)}</tr>
          <tr><td className="py-1.5 px-1 font-bold text-red-600">Total Costs</td>{cf.costs.map((v,i)=><td key={i} className="py-1.5 px-1 text-right">{f(v)}</td>)}</tr>
          <tr className="border-t-2 border-slate-200"><td className="py-1.5 px-1 font-bold">Operating</td>{cf.operating.map((v,i)=><td key={i} className={`py-1.5 px-1 text-right ${v<0?"text-red-600":"text-green-600"}`}>{f(v)}</td>)}</tr>
          <tr className="bg-blue-50"><td className="py-1.5 px-1 font-bold text-blue-600">Investment</td>{cf.investment.map((v,i)=><td key={i} className={`py-1.5 px-1 text-right ${i===1?"font-bold":""}`}>{f(v)}</td>)}</tr>
          <tr className="bg-amber-50 font-bold"><td className="py-1.5 px-1 font-extrabold">Cash at End</td>{cf.cashEnd.map((v,i)=><td key={i} className={`py-1.5 px-1 text-right ${v<15000?"text-red-600 font-extrabold":""}`}>{f(v)}</td>)}</tr>
        </tbody></table></div>
      {cf.cashEnd.some(v=>v<15000)&&<div className="mt-3 bg-red-100 px-3 py-2 rounded text-red-700 font-bold text-[10px]">⚠ Cash critically low in some months. Investment assumptions must hold.</div>}
      <div className="mt-2 text-[10px] text-slate-500"><strong>Key:</strong> $97k in Apr (board/angels + grant) · $20k Demeter May · $65k Jun · Revenue ramps to $70k by Nov · Costs stabilise $65–72k/mo</div>
    </Card></div>;
}

// ═══ MAIN DASHBOARD ═══
const TABS_CO=["Overview","Annotation BU","AI Solutions BU","Support Functions","Incentives","Org Structure"];
const TABS_EX=[...TABS_CO,"Cashflow"];

export default function AyaDashboard() {
  const [access,setAccess]=useState(null);
  const [tab,setTab]=useState("Overview");
  const [showVision,setShowVision]=useState(false);
  const [lastRefresh,setLastRefresh]=useState(new Date());
  const [config,setConfig]=useState(SAMPLE_CONFIG);
  const [financials]=useState(SAMPLE_FINANCIALS);
  const [pipeline]=useState(SAMPLE_PIPELINE);
  const [okrs]=useState(SAMPLE_OKRS);
  const [cashflow]=useState(SAMPLE_CASHFLOW);

  const isExec=access==="exec";
  const tabs=isExec?TABS_EX:TABS_CO;

  // When switching from exec→company while on Cashflow tab, redirect
  useEffect(()=>{if(!isExec&&tab==="Cashflow")setTab("Overview");},[isExec,tab]);

  if(!access) return <AccessScreen onAccess={setAccess}/>;

  return <div className="min-h-screen bg-slate-100" style={{fontFamily:"'Segoe UI',system-ui,-apple-system,sans-serif",fontSize:13}}>
    <div className="max-w-[1080px] mx-auto px-5 py-5">

      {/* BANNER */}
      <div className="relative overflow-hidden rounded-xl mb-4 px-7 pt-6 pb-5" style={{background:"linear-gradient(135deg,#0f172a,#1e3a5f,#0f172a)"}}>
        <div className="absolute top-0 right-0 w-[250px] h-[250px] pointer-events-none" style={{background:"radial-gradient(circle,rgba(59,130,246,0.12),transparent 70%)"}}/>
        <div className="text-[10px] font-bold text-blue-400 tracking-[1.5px] uppercase">Aya Data · Performance Dashboard</div>
        <h1 className="text-[22px] font-extrabold text-white tracking-tight mt-0.5 mb-2">Path to $1M · 2026</h1>
        <div className="text-xs text-slate-300 leading-relaxed max-w-[680px]">We build trusted decision-making AI systems from and for Africa, turning real-world data into action — powered by a generation of talent we discover, train and retain across the continent.</div>
        <button onClick={()=>setShowVision(!showVision)} className="mt-2 px-3 py-1.5 rounded-md text-[10px] font-semibold text-blue-300 border border-white/15 bg-white/5 hover:bg-white/10 cursor-pointer transition">2030 Objectives {showVision?"▴":"▾"}</button>
        {showVision&&<div className="grid grid-cols-2 gap-1.5 mt-3">{["Build a leading practice in decision-making AI solutions for critical industries, from and for Africa","Support with a trusted, ethical data annotation business focused on high-value domains, especially Medical","Develop a generation of technical talent in Africa, using annotation as the on-ramp into higher-skilled roles","Build a value-focused AI business with fundamentals to underpin a >$200M exit within 5 years"].map((v,i)=><div key={i} className="bg-white/5 rounded-md px-3 py-2 text-[11px] text-slate-200 leading-snug border-l-[3px] border-blue-500"><strong>{i+1}.</strong> {v}</div>)}</div>}
      </div>

      {/* NAV */}
      <div className="flex gap-1 mb-3 flex-wrap items-center">
        {tabs.map(t=><button key={t} onClick={()=>setTab(t)} className={`px-3 py-1.5 rounded-md text-[11px] font-semibold border-none cursor-pointer transition ${tab===t?"bg-slate-900 text-white":"bg-white text-slate-600 shadow-sm hover:bg-slate-50"}`}>{t}</button>)}
        <div className="flex-1"/>
        <div className="flex gap-1">
          <button onClick={()=>setAccess("company")} className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wide border cursor-pointer transition ${access==="company"?"border-blue-500 bg-blue-50 text-blue-600":"border-slate-200 bg-white text-slate-400"}`}>Company</button>
          <button onClick={()=>setAccess("exec")} className={`px-2 py-1 rounded text-[9px] font-bold uppercase tracking-wide border cursor-pointer transition ${access==="exec"?"border-blue-500 bg-blue-50 text-blue-600":"border-slate-200 bg-white text-slate-400"}`}>Exec / Board</button>
        </div>
      </div>

      {tab==="Overview"&&<OverviewTab config={config} financials={financials} pipeline={pipeline} isExec={isExec}/>}
      {tab==="Annotation BU"&&<AnnotationTab okrs={okrs} isExec={isExec}/>}
      {tab==="AI Solutions BU"&&<AISolutionsTab okrs={okrs} isExec={isExec}/>}
      {tab==="Support Functions"&&<SupportTab okrs={okrs} isExec={isExec}/>}
      {tab==="Incentives"&&<IncentivesTab config={config} isExec={isExec}/>}
      {tab==="Org Structure"&&<OrgTab/>}
      {tab==="Cashflow"&&isExec&&<CashflowTab cashflow={cashflow}/>}

      <div className="text-center py-5 text-[10px] text-slate-400">Aya Data Performance Dashboard · Last refreshed: {lastRefresh.toLocaleTimeString()} · Auto-refreshes every 5 min</div>
    </div>
  </div>;
}

// ═══════════════════════════════════════════════════════════════════
// NETLIFY DEPLOYMENT — STEP BY STEP
// ═══════════════════════════════════════════════════════════════════
//
// 1. CREATE PROJECT
//    npm create vite@latest aya-dashboard -- --template react
//    cd aya-dashboard
//    npm install
//    npm install papaparse
//
// 2. ADD TAILWIND
//    npm install -D tailwindcss @tailwindcss/vite
//
//    Edit vite.config.js:
//      import tailwindcss from '@tailwindcss/vite'
//      export default defineConfig({ plugins: [react(), tailwindcss()] })
//
//    Replace src/index.css with:
//      @import "tailwindcss";
//
// 3. ADD THIS FILE
//    Replace src/App.jsx with this entire file
//    Delete src/App.css (or empty it)
//
// 4. TEST LOCALLY
//    npm run dev
//    Open http://localhost:5173
//    Enter code: aya2026 or ayaexec
//
// 5. DEPLOY TO NETLIFY
//    npm run build
//    Go to https://app.netlify.com/drop
//    Drag the "dist" folder onto the page
//    Done — you'll get a live URL immediately
//
//    OR for auto-deploy from GitHub:
//    - Push to GitHub
//    - In Netlify: New Site → Import from Git → select repo
//    - Build command: npm run build
//    - Publish directory: dist
//    - Deploy
//
// 6. CONNECT LIVE DATA (optional — do this later)
//    a) In Google Sheets: File → Share → Publish to web
//    b) Select "Entire Document" → CSV → Publish
//    c) Then also publish each tab individually to get the GID
//       (the &gid=XXXXXXX in each tab's published URL)
//    d) Update TAB_GIDS at the top of this file with those numbers
//    e) Set USE_LIVE_DATA = true
//    f) Uncomment the fetchAllData block in the main component
//    g) Redeploy (push to GitHub, Netlify rebuilds automatically)
//
// ═══════════════════════════════════════════════════════════════════
