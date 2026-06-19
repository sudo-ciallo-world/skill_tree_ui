import { useState } from "react";

/* ─── Palette ──────────────────────────────────────────────────── */
const C = {
  beige:     "#f4f0e4",
  copper:    "#2c7a6a",
  goldBrown: "#8a6020",
  darkGreen: "#2c3520",
  gold:      "#c8b870",
  gray:      "#9a9580",
  accent:    "#5a6a40",
  gridDot:   "#c8bea0",
};

/* ─── Types ────────────────────────────────────────────────────── */
type NodeStatus = "unlocked" | "progress" | "locked" | "mastery" | "sacred";
type EdgeType   = "active" | "progress" | "locked" | "mastery";
type IP = { cx: number; cy: number; color: string };

interface NodeDef {
  id: string; name: string; sub: string;
  lv: number|"MAX"; status: NodeStatus; tier: 1|2|3|4;
  cx: number; cy: number;
  icon: string; progress: number; desc: string;
}
interface EdgeDef { from: string; to: string; type: EdgeType; }
interface TreeConfig { label: string; sub: string; theme: string; nodes: NodeDef[]; edges: EdgeDef[]; }

/* ─── Geometry ─────────────────────────────────────────────────── */
function hexPath(cx: number, cy: number, r: number) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  });
  return `M ${pts.join(" L ")} Z`;
}
function starPts(cx: number, cy: number, outer: number, inner: number, n: number, rotDeg = 0) {
  return Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI / n) * i + (rotDeg * Math.PI / 180) - Math.PI / 2;
    const r = i % 2 === 0 ? outer : inner;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

/* ══════════════════════════════════════════════════════════════════
   ICONS  (sized for tree nodes, r_icon ≈ 14-20)
══════════════════════════════════════════════════════════════════ */
function IconCrosshair({ cx, cy, color }: IP) {
  const r1=20, r2=13, r3=5.5;
  return (
    <g fill="none" stroke={color}>
      <circle cx={cx} cy={cy} r={r1} strokeWidth={1.4}/>
      <circle cx={cx} cy={cy} r={r2} strokeWidth={0.75} opacity={0.6}/>
      <circle cx={cx} cy={cy} r={r3} strokeWidth={1.0}/>
      {[0,90,180,270].map(d => {
        const a = d*Math.PI/180;
        return (
          <g key={d}>
            <line x1={cx+(r3+1.5)*Math.cos(a)} y1={cy+(r3+1.5)*Math.sin(a)}
                  x2={cx+(r2-1.5)*Math.cos(a)} y2={cy+(r2-1.5)*Math.sin(a)} strokeWidth={1.4}/>
            <line x1={cx+(r2+1.5)*Math.cos(a)} y1={cy+(r2+1.5)*Math.sin(a)}
                  x2={cx+r1*Math.cos(a)}        y2={cy+r1*Math.sin(a)}        strokeWidth={1.4}/>
          </g>
        );
      })}
      {[45,135,225,315].map(d => {
        const a = d*Math.PI/180;
        return <circle key={d} cx={cx+r2*Math.cos(a)} cy={cy+r2*Math.sin(a)}
          r={2.2} fill={color} stroke="none" opacity={0.8}/>;
      })}
      <polygon points={`${cx},${cy-r3} ${cx+r3},${cy} ${cx},${cy+r3} ${cx-r3},${cy}`} strokeWidth={0.9}/>
      <circle cx={cx} cy={cy} r={2} fill={color} stroke="none"/>
    </g>
  );
}

function IconDiamond({ cx, cy, color }: IP) {
  const s=16, si=9;
  return (
    <g fill="none" stroke={color}>
      <polygon points={`${cx},${cy-s} ${cx+s},${cy} ${cx},${cy+s} ${cx-s},${cy}`} strokeWidth={1.5}/>
      <polygon points={`${cx},${cy-si} ${cx+si},${cy} ${cx},${cy+si} ${cx-si},${cy}`} strokeWidth={0.8} opacity={0.6}/>
      {[[0,-s],[s,0],[0,s],[-s,0]].map(([dx,dy],i)=>(
        <circle key={i} cx={cx+dx} cy={cy+dy} r={2} fill={color} stroke="none" opacity={0.72}/>
      ))}
      <circle cx={cx} cy={cy} r={2.2} fill={color} stroke="none"/>
    </g>
  );
}

function IconAnchor({ cx, cy, color }: IP) {
  const s=17;
  return (
    <g stroke={color} strokeWidth={1.5} fill="none">
      <circle cx={cx} cy={cy-s*0.55} r={s*0.24}/>
      <line x1={cx} y1={cy-s*0.31} x2={cx} y2={cy+s*0.58}/>
      <line x1={cx-s*0.52} y1={cy-s*0.08} x2={cx+s*0.52} y2={cy-s*0.08}/>
      <path d={`M ${cx-s*0.54} ${cy+s*0.58} A ${s*0.54} ${s*0.54} 0 0 0 ${cx+s*0.54} ${cy+s*0.58}`}/>
      <circle cx={cx-s*0.52} cy={cy-s*0.08} r={1.8} fill={color} stroke="none"/>
      <circle cx={cx+s*0.52} cy={cy-s*0.08} r={1.8} fill={color} stroke="none"/>
    </g>
  );
}

function IconSquares({ cx, cy, color }: IP) {
  return (
    <g fill="none" stroke={color}>
      <rect x={cx-19} y={cy-19} width={38} height={38} strokeWidth={1.6}/>
      <polygon points={`${cx},${cy-15} ${cx+15},${cy} ${cx},${cy+15} ${cx-15},${cy}`} strokeWidth={0.7} opacity={0.5}/>
      <rect x={cx-11} y={cy-11} width={22} height={22} strokeWidth={1.1}/>
      <polygon points={`${cx},${cy-7} ${cx+7},${cy} ${cx},${cy+7} ${cx-7},${cy}`} strokeWidth={0.85} opacity={0.7}/>
      <rect x={cx-4} y={cy-4} width={8} height={8} strokeWidth={1.0}/>
      {[[-19,-19],[19,-19],[19,19],[-19,19]].map(([dx,dy],i)=>{
        const sx=dx>0?-1:1, sy=dy>0?-1:1, L=4;
        return (
          <g key={i} strokeWidth={1.1}>
            <line x1={cx+dx} y1={cy+dy} x2={cx+dx+sx*L} y2={cy+dy}/>
            <line x1={cx+dx} y1={cy+dy} x2={cx+dx} y2={cy+dy+sy*L}/>
          </g>
        );
      })}
      {[[0,-7],[7,0],[0,7],[-7,0]].map(([dx,dy],i)=>(
        <circle key={i} cx={cx+dx} cy={cy+dy} r={1.8} fill={color} stroke="none" opacity={0.7}/>
      ))}
      <circle cx={cx} cy={cy} r={2} fill={color} stroke="none"/>
    </g>
  );
}

function IconHexagram({ cx, cy, color }: IP) {
  const s=17;
  const tri=(off:number)=>Array.from({length:3},(_,i)=>{
    const a=(Math.PI*2/3)*i+off;
    return `${(cx+s*Math.cos(a)).toFixed(2)},${(cy+s*Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <g fill="none" stroke={color} strokeWidth={1.4}>
      <polygon points={tri(-Math.PI/2)}/>
      <polygon points={tri(Math.PI/2)}/>
      <circle cx={cx} cy={cy} r={5} strokeWidth={0.8} opacity={0.65}/>
      {Array.from({length:6},(_,i)=>{
        const a=(Math.PI/3)*i - Math.PI/2;
        return <circle key={i} cx={cx+s*Math.cos(a)} cy={cy+s*Math.sin(a)}
          r={2} fill={color} stroke="none" opacity={0.72}/>;
      })}
    </g>
  );
}

function IconStar8({ cx, cy, color }: IP) {
  return (
    <g fill="none" stroke={color}>
      <polygon points={starPts(cx,cy,19,10,8)} strokeWidth={1.5}/>
      <polygon points={starPts(cx,cy,11,6,8,22.5)} strokeWidth={0.9} opacity={0.65}/>
      <circle cx={cx} cy={cy} r={6} strokeWidth={0.75} opacity={0.6}/>
      {[0,90,180,270].map(d=>{
        const a=d*Math.PI/180;
        return <circle key={d} cx={cx+6*Math.cos(a)} cy={cy+6*Math.sin(a)}
          r={1.8} fill={color} stroke="none" opacity={0.72}/>;
      })}
      <circle cx={cx} cy={cy} r={2} fill={color} stroke="none"/>
    </g>
  );
}

function IconCompass({ cx, cy, color }: IP) {
  return (
    <g fill="none" stroke={color}>
      <polygon points={starPts(cx,cy,20,11,8)} strokeWidth={1.7}/>
      <polygon points={starPts(cx,cy,14,9,8,22.5)} strokeWidth={1.0} opacity={0.65}/>
      <circle cx={cx} cy={cy} r={16} strokeWidth={0.5} opacity={0.38}/>
      <circle cx={cx} cy={cy} r={9}  strokeWidth={0.8} opacity={0.6}/>
      {Array.from({length:8},(_,i)=>{
        const a=(Math.PI/4)*i-Math.PI/2;
        return <line key={i}
          x1={cx+13*Math.cos(a)} y1={cy+13*Math.sin(a)}
          x2={cx+16*Math.cos(a)} y2={cy+16*Math.sin(a)}
          strokeWidth={1.0} opacity={0.6}/>;
      })}
      {[0,90,180,270].map(d=>{
        const a=d*Math.PI/180;
        return <circle key={d} cx={cx+9*Math.cos(a)} cy={cy+9*Math.sin(a)}
          r={2} fill={color} stroke="none" opacity={0.75}/>;
      })}
      <polygon points={starPts(cx,cy,4.5,2.2,4)} strokeWidth={1.0}/>
      <circle cx={cx} cy={cy} r={1.8} fill={color} stroke="none"/>
    </g>
  );
}

function IconLock({ cx, cy, color }: IP) {
  const s=13;
  return (
    <g stroke={color} strokeWidth={1.5} fill="none">
      <rect x={cx-s*0.68} y={cy-s*0.05} width={s*1.36} height={s*1.05} rx={2.5}/>
      <path d={`M ${cx-s*0.42} ${cy-s*0.05} A ${s*0.42} ${s*0.55} 0 0 1 ${cx+s*0.42} ${cy-s*0.05}`}/>
      <circle cx={cx} cy={cy+s*0.42} r={3} strokeWidth={1.2}/>
      <line x1={cx} y1={cy+s*0.3} x2={cx} y2={cy+s*0.55} strokeWidth={1.5}/>
    </g>
  );
}

const ICON_MAP: Record<string, React.ComponentType<IP>> = {
  crosshair: IconCrosshair, diamond: IconDiamond, anchor: IconAnchor,
  squares: IconSquares,     hexagram: IconHexagram, star8: IconStar8,
  compass: IconCompass,     lock: IconLock,
};

/* ══════════════════════════════════════════════════════════════════
   TREE DATA  (3 branches)
══════════════════════════════════════════════════════════════════ */
const TREE_A: TreeConfig = {
  label:"专注核心", sub:"FOCUS CORE", theme:C.copper,
  nodes:[
    {id:"a1",name:"专注启动",sub:"FOCUS INIT · 校准完成",lv:3,status:"unlocked",tier:1,cx:120,cy:265,icon:"crosshair",progress:100,desc:"初始化专注状态，设定任务锚点。激活后进入专注协议，建立高效认知通道。"},
    {id:"a2",name:"缓冲冲期",sub:"BUFFER PERIOD · 充能中",lv:2,status:"progress",tier:1,cx:360,cy:148,icon:"diamond",progress:72,desc:"任务间的缓冲区间管理。减少上下文切换损耗，当前充能 72%。"},
    {id:"a3",name:"心流触发",sub:"FLOW TRIGGER · 激活",lv:2,status:"unlocked",tier:1,cx:360,cy:382,icon:"anchor",progress:100,desc:"识别并触发心流状态的入口条件。建立触发仪式，降低进入门槛。"},
    {id:"a4",name:"深度潜入",sub:"DEEP DIVE · 精通",lv:4,status:"mastery",tier:3,cx:608,cy:265,icon:"squares",progress:100,desc:"进入心流状态的核心技能。完全屏蔽外部输入，达到最高专注密度。已完全精通。"},
    {id:"a5",name:"抗干扰",sub:"ANTI-NOISE · 训练中",lv:2,status:"progress",tier:2,cx:870,cy:148,icon:"hexagram",progress:45,desc:"构建认知防护结界，对抗通知、噪音与情绪波动。当前抗性系数：45%。"},
    {id:"a6",name:"连续执行",sub:"CONTINUOUS EXEC · 激活",lv:3,status:"unlocked",tier:2,cx:870,cy:382,icon:"star8",progress:100,desc:"维持长时间不间断的任务执行链。激活专注续航模式。"},
    {id:"a7",name:"深度锁定",sub:"DEPTH LOCK · 待解锁",lv:0,status:"locked",tier:2,cx:1110,cy:148,icon:"lock",progress:0,desc:"最高级的专注锁定协议。需先精通「抗干扰」LV.4 方可解锁。"},
    {id:"a8",name:"神圣领域",sub:"SACRED DOMAIN · 神圣",lv:"MAX",status:"sacred",tier:4,cx:1110,cy:382,icon:"compass",progress:100,desc:"超越专注的最终境界——完全沉浸于任务宇宙。时间感消失，创造力绝对顶峰。"},
  ],
  edges:[
    {from:"a1",to:"a2",type:"active"},   {from:"a1",to:"a3",type:"active"},
    {from:"a2",to:"a4",type:"active"},   {from:"a3",to:"a4",type:"active"},
    {from:"a4",to:"a5",type:"progress"}, {from:"a4",to:"a6",type:"active"},
    {from:"a5",to:"a7",type:"locked"},   {from:"a6",to:"a8",type:"mastery"},
  ],
};

const TREE_B: TreeConfig = {
  label:"时间主权", sub:"TIME SOVEREIGNTY", theme:C.goldBrown,
  nodes:[
    {id:"b1",name:"时间觉察",sub:"TIME AWARENESS · 已激活",lv:3,status:"unlocked",tier:1,cx:120,cy:265,icon:"crosshair",progress:100,desc:"建立对时间流逝的精细感知系统。时间不再模糊，每分钟都有坐标。"},
    {id:"b2",name:"时间压缩",sub:"TIME COMPRESS · 进行中",lv:2,status:"progress",tier:1,cx:360,cy:148,icon:"diamond",progress:68,desc:"通过专注提升时间利用密度，在相同时长内完成更多工作。当前压缩率 68%。"},
    {id:"b3",name:"节奏控制",sub:"RHYTHM CTRL · 已激活",lv:3,status:"unlocked",tier:2,cx:360,cy:265,icon:"hexagram",progress:100,desc:"掌握个人工作节律，建立可持续的高效工作—恢复周期。"},
    {id:"b4",name:"缓冲优化",sub:"BUFFER OPT · 待解锁",lv:0,status:"locked",tier:1,cx:360,cy:382,icon:"lock",progress:0,desc:"优化任务间的缓冲时段，需先解锁「时间压缩」才能激活此路径。"},
    {id:"b5",name:"深度锚定",sub:"DEEP ANCHOR · 进行中",lv:2,status:"progress",tier:2,cx:614,cy:148,icon:"anchor",progress:35,desc:"将深度工作锚定到固定时间窗口，形成条件反射式的专注启动机制。"},
    {id:"b6",name:"流态融合",sub:"FLOW FUSION · 精通",lv:4,status:"mastery",tier:3,cx:614,cy:265,icon:"squares",progress:100,desc:"将时间意识与心流状态完美融合。时间既是资源，也是体验的载体。已精通。"},
    {id:"b7",name:"时间主宰",sub:"TIME MASTER · 待解锁",lv:0,status:"locked",tier:2,cx:868,cy:148,icon:"lock",progress:0,desc:"对时间的最终掌控形态。需先精通「深度锚定」和「流态融合」才可解锁。"},
    {id:"b8",name:"无限时间",sub:"INFINITE TIME · 神圣",lv:"MAX",status:"sacred",tier:4,cx:1060,cy:265,icon:"compass",progress:100,desc:"时间感知的神圣境界。在任务中体验时间膨胀，每一秒都充满无限可能。"},
  ],
  edges:[
    {from:"b1",to:"b2",type:"active"},   {from:"b1",to:"b3",type:"active"},
    {from:"b1",to:"b4",type:"locked"},   {from:"b2",to:"b5",type:"progress"},
    {from:"b3",to:"b6",type:"active"},   {from:"b2",to:"b6",type:"progress"},
    {from:"b4",to:"b6",type:"locked"},   {from:"b5",to:"b7",type:"locked"},
    {from:"b6",to:"b8",type:"mastery"},
  ],
};

const TREE_C: TreeConfig = {
  label:"深度心流", sub:"DEEP FLOW", theme:C.gold,
  nodes:[
    {id:"c1",name:"心流基础",sub:"FLOW BASE · 已激活",lv:3,status:"unlocked",tier:1,cx:100,cy:265,icon:"diamond",progress:100,desc:"建立进入心流状态的基础条件。理解心流的触发机制与维持规律。"},
    {id:"c2",name:"感知锐化",sub:"SENSE SHARPEN · 进行中",lv:2,status:"progress",tier:1,cx:320,cy:148,icon:"hexagram",progress:55,desc:"锐化对环境与任务的感知精度，使心流更容易被识别和捕捉。当前进度 55%。"},
    {id:"c3",name:"深度沉浸",sub:"DEEP IMMERSE · 精通",lv:4,status:"mastery",tier:3,cx:320,cy:265,icon:"squares",progress:100,desc:"完全沉浸于任务世界的核心技能。外界刺激无法穿透专注场域。已精通。"},
    {id:"c4",name:"情绪调频",sub:"EMOTION TUNE · 进行中",lv:2,status:"progress",tier:1,cx:320,cy:382,icon:"anchor",progress:80,desc:"将情绪状态调节至最适合深度工作的区间，消除情绪对专注的负面影响。"},
    {id:"c5",name:"超级感知",sub:"ULTRA SENSE · 进行中",lv:2,status:"progress",tier:2,cx:580,cy:148,icon:"star8",progress:25,desc:"感知能力的进阶形态，能够提前识别心流消退信号并及时干预。当前 25%。"},
    {id:"c6",name:"无界心流",sub:"UNBOUNDED FLOW · 激活",lv:3,status:"unlocked",tier:2,cx:580,cy:265,icon:"star8",progress:100,desc:"突破时间与精力限制的心流状态。专注的密度与时长均达到个人巅峰。"},
    {id:"c7",name:"预知消退",sub:"FADE PREDICT · 待解锁",lv:0,status:"locked",tier:2,cx:840,cy:148,icon:"lock",progress:0,desc:"预测心流消退的精确时机，需先精通「超级感知」才能解锁此能力。"},
    {id:"c8",name:"神圣心流",sub:"SACRED FLOW · 神圣",lv:"MAX",status:"sacred",tier:4,cx:960,cy:265,icon:"compass",progress:100,desc:"心流的神圣终态。创造力、专注力与时间感知同步升华至极点。"},
  ],
  edges:[
    {from:"c1",to:"c2",type:"active"},   {from:"c1",to:"c3",type:"active"},
    {from:"c1",to:"c4",type:"active"},   {from:"c2",to:"c5",type:"progress"},
    {from:"c5",to:"c7",type:"locked"},   {from:"c3",to:"c6",type:"active"},
    {from:"c2",to:"c6",type:"progress"}, {from:"c4",to:"c6",type:"active"},
    {from:"c6",to:"c8",type:"mastery"},
  ],
};

const TREES = [TREE_A, TREE_B, TREE_C];

/* ─── Node metrics ─────────────────────────────────────────────── */
function nodeR(s: NodeStatus): number {
  if (s==="sacred")  return 62;
  if (s==="mastery") return 54;
  return 46;
}
function nodeColor(s: NodeStatus, tier: number): string {
  if (s==="locked")                        return C.gray;
  if (s==="sacred" || s==="mastery")       return C.gold;
  if (tier >= 2)                           return C.goldBrown;
  return C.copper;
}

/* ══════════════════════════════════════════════════════════════════
   SKILL NODE  — full atmospheric rendering
══════════════════════════════════════════════════════════════════ */
function SkillNode({ node, isActive, onClick }: {
  node: NodeDef; isActive: boolean; onClick: () => void;
}) {
  const r      = nodeR(node.status);
  const color  = nodeColor(node.status, node.tier);
  const innerR = r - 11;
  const isMastery = node.status === "mastery";
  const isSacred  = node.status === "sacred";
  const isLocked  = node.status === "locked";
  const isProgress = node.status === "progress";

  const hatchId = isLocked          ? "hatch-gray"
    : (isMastery || isSacred)        ? "hatch-gold"
    : node.tier >= 2                  ? "hatch-brown"
    :                                   "hatch-copper";

  const circ = 2 * Math.PI * innerR;
  const dash  = (node.progress / 100) * circ;
  const Icon  = ICON_MAP[node.icon];

  const badgeFill = isLocked ? "#1a1e14" : color;
  const badgeTxt  = isLocked ? C.gray    : C.beige;
  const lvLabel   = isLocked ? "LOCKED"  : `∠ LV.${node.lv}`;
  const nameClr   = isLocked ? "#7a7868" : C.darkGreen;

  return (
    <g onClick={onClick} style={{ cursor: "pointer" }}>

      {/* ── 1. Atmospheric radial glow ── */}
      {!isLocked && ([52,40,28,18,8] as const).map((off, i) => (
        <circle key={off} cx={node.cx} cy={node.cy} r={r + off}
          fill={color} opacity={[0.01, 0.018, 0.032, 0.052, 0.072][i]}/>
      ))}

      {/* ── 2. Fine theodolite rings outside hex ── */}
      {!isLocked && Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx={node.cx} cy={node.cy} r={r + (i + 1) * 10}
          fill="none" stroke={color} strokeWidth={0.32}
          opacity={Math.max(0.05, 0.2 - i * 0.035)}/>
      ))}

      {/* ── 3. Nested hex rings (mastery / sacred) ── */}
      {isSacred && <>
        <path d={hexPath(node.cx,node.cy,r+18)} fill="none" stroke={color} strokeWidth={0.44} opacity={0.26}/>
        <path d={hexPath(node.cx,node.cy,r+11)} fill="none" stroke={color} strokeWidth={0.64} opacity={0.38}/>
        <path d={hexPath(node.cx,node.cy,r+5)}  fill="none" stroke={color} strokeWidth={0.86} opacity={0.5}/>
      </>}
      {isMastery && <>
        <path d={hexPath(node.cx,node.cy,r+10)} fill="none" stroke={color} strokeWidth={0.6} opacity={0.36}/>
        <path d={hexPath(node.cx,node.cy,r+5)}  fill="none" stroke={color} strokeWidth={0.82} opacity={0.46}/>
      </>}
      {!isMastery && !isSacred && (
        <path d={hexPath(node.cx,node.cy,r+5)} fill="none" stroke={color} strokeWidth={0.4} opacity={0.24}/>
      )}

      {/* ── 4. Hex: base fill ── */}
      <path d={hexPath(node.cx,node.cy,r)} fill={C.beige}/>

      {/* ── 5. Warm inner depth fill (radial, on top of beige) ── */}
      {!isLocked && ([0.85, 0.62, 0.38] as const).map((ratio, i) => (
        <circle key={i} cx={node.cx} cy={node.cy} r={r * ratio}
          fill={color} opacity={[0.055, 0.072, 0.05][i]}/>
      ))}

      {/* ── 6. Diagonal hatch ── */}
      <path d={hexPath(node.cx,node.cy,r)} fill={`url(#${hatchId})`}/>

      {/* ── 7. Hex border ── */}
      <path d={hexPath(node.cx,node.cy,r)} fill="none" stroke={color}
        strokeWidth={(isMastery||isSacred) ? 2.8 : 2.2}/>

      {/* ── 8. Inner deco rings ── */}
      <circle cx={node.cx} cy={node.cy} r={innerR}
        fill="none" stroke={color} strokeWidth={0.78} opacity={0.42}/>
      {isMastery && <>
        <circle cx={node.cx} cy={node.cy} r={innerR-7}  fill="none" stroke={color} strokeWidth={0.55} opacity={0.3}/>
        <circle cx={node.cx} cy={node.cy} r={innerR-14} fill="none" stroke={color} strokeWidth={0.42} opacity={0.22}/>
      </>}
      {isSacred && <>
        <circle cx={node.cx} cy={node.cy} r={innerR-7}  fill="none" stroke={color} strokeWidth={0.6} opacity={0.34}/>
        <circle cx={node.cx} cy={node.cy} r={innerR-14} fill="none" stroke={color} strokeWidth={0.45} opacity={0.26}/>
        <circle cx={node.cx} cy={node.cy} r={innerR-21} fill="none" stroke={color} strokeWidth={0.34} opacity={0.18}/>
      </>}

      {/* ── 9. XP progress arc ── */}
      {node.progress > 0 && (
        <circle cx={node.cx} cy={node.cy} r={innerR}
          fill="none" stroke={color}
          strokeWidth={isProgress ? 3.4 : 2.8}
          strokeDasharray={`${dash.toFixed(2)} ${circ.toFixed(2)}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${node.cx} ${node.cy})`}
          className={isProgress ? "progress-arc" : ""}/>
      )}

      {/* ── 10. 20-tick perimeter (10 major + 10 minor) ── */}
      {Array.from({ length: 20 }, (_, i) => {
        const isMaj = i % 2 === 0;
        const len   = isMaj ? 7 : 3.5;
        const sw    = isMaj ? 1.3 : 0.5;
        const a = (Math.PI * 2 / 20) * i - Math.PI / 2;
        const r1 = r + 1.5, r2 = r + 1.5 + len;
        return <line key={i}
          x1={node.cx+r1*Math.cos(a)} y1={node.cy+r1*Math.sin(a)}
          x2={node.cx+r2*Math.cos(a)} y2={node.cy+r2*Math.sin(a)}
          stroke={color} strokeWidth={sw} opacity={isLocked ? 0.28 : 0.72}/>;
      })}

      {/* ── 11. Crosshair guide ── */}
      <line x1={node.cx-r+7} y1={node.cy} x2={node.cx+r-7} y2={node.cy}
        stroke={color} strokeWidth={0.38} opacity={0.18}/>
      <line x1={node.cx} y1={node.cy-r+7} x2={node.cx} y2={node.cy+r-7}
        stroke={color} strokeWidth={0.38} opacity={0.18}/>

      {/* ── 12. Active selection ring ── */}
      {isActive && <path d={hexPath(node.cx,node.cy,r+4)} fill="none"
        stroke={color} strokeWidth={1.8} opacity={0.65} strokeDasharray="5 3"/>}

      {/* ── 13. Icon ── */}
      {Icon && <Icon cx={node.cx} cy={node.cy} color={color}/>}

      {/* ── 14. Badge ── */}
      <rect x={node.cx-36} y={node.cy+r+11} width={72} height={17} fill={badgeFill}/>
      <text x={node.cx} y={node.cy+r+23}
        textAnchor="middle" fontFamily="'Space Mono',monospace"
        fontSize={9} fontWeight={700} fill={badgeTxt}>{lvLabel}</text>

      {/* ── 15. Name + sub ── */}
      <text x={node.cx} y={node.cy+r+39}
        textAnchor="middle" fontFamily="'Space Mono',monospace"
        fontSize={10.5} fontWeight={700} fill={nameClr}>{node.name}</text>
      <text x={node.cx} y={node.cy+r+53}
        textAnchor="middle" fontFamily="'Space Mono',monospace"
        fontSize={7} fill={isLocked ? "#7a7868" : C.accent} opacity={0.85}>
        {node.sub}
      </text>
    </g>
  );
}

/* ─── Edge ─────────────────────────────────────────────────────── */
function Edge({ edge, nodeMap }: { edge: EdgeDef; nodeMap: Map<string,NodeDef> }) {
  const from = nodeMap.get(edge.from)!;
  const to   = nodeMap.get(edge.to)!;
  const dx = to.cx-from.cx, dy = to.cy-from.cy;
  const dist = Math.sqrt(dx*dx+dy*dy);
  const ux = dx/dist, uy = dy/dist;
  const r1 = nodeR(from.status)+10, r2 = nodeR(to.status)+10;
  const x1 = from.cx+ux*r1, y1 = from.cy+uy*r1;
  const x2 = to.cx-ux*r2,   y2 = to.cy-uy*r2;

  if (edge.type==="active") return (
    <line x1={x1} y1={y1} x2={x2} y2={y2}
      stroke={C.copper} strokeWidth={1.6} markerEnd="url(#arrowCopper)"/>
  );
  if (edge.type==="progress") {
    const segLen = Math.sqrt((x2-x1)**2+(y2-y1)**2);
    const steps = Math.max(3, Math.floor(segLen/8));
    return (
      <g>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.copper} strokeWidth={0.8} opacity={0.3}/>
        {Array.from({length:steps},(_,i)=>{
          const t=(i+0.5)/steps;
          return <circle key={i} cx={x1+(x2-x1)*t} cy={y1+(y2-y1)*t}
            r={2.5} fill={C.copper} opacity={0.68}/>;
        })}
      </g>
    );
  }
  if (edge.type==="locked") return (
    <line x1={x1} y1={y1} x2={x2} y2={y2}
      stroke={C.gray} strokeWidth={0.85} strokeDasharray="4 3" opacity={0.48}/>
  );
  if (edge.type==="mastery") return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.gold} strokeWidth={5} opacity={0.22}/>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.gold} strokeWidth={1.6} markerEnd="url(#arrowGold)"/>
    </g>
  );
  return null;
}

/* ─── Info panel ───────────────────────────────────────────────── */
function InfoPanel({ node, onClose }: { node: NodeDef; onClose: () => void }) {
  const color = nodeColor(node.status, node.tier);
  const STATUS: Record<NodeStatus,string> = {
    unlocked:"已解锁  UNLOCKED", progress:"进行中  IN-PROGRESS",
    locked:"未解锁  LOCKED",   mastery:"精通    MASTERY", sacred:"神圣    SACRED",
  };
  return (
    <div style={{ position:"absolute", right:20, bottom:20, width:252,
      background:C.darkGreen, border:`1px solid ${color}`,
      fontFamily:"'Space Mono',monospace" }}>
      <div style={{ background:color, padding:"6px 14px",
        display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <span style={{ color:C.darkGreen, fontSize:7.5, fontWeight:700, letterSpacing:2 }}>
          {STATUS[node.status]}
        </span>
        <button onClick={onClose} style={{ background:"none", border:"none",
          cursor:"pointer", color:C.darkGreen, fontSize:14, lineHeight:1, padding:0, fontWeight:700 }}>×</button>
      </div>
      <div style={{ padding:"14px 16px" }}>
        <div style={{ color:C.beige, fontSize:15, fontWeight:700, marginBottom:2 }}>{node.name}</div>
        <div style={{ color, fontSize:6.8, letterSpacing:1.5, marginBottom:12, opacity:0.85 }}>{node.sub}</div>
        <div style={{ color:"#a8b890", fontSize:8.5, lineHeight:1.75, marginBottom:14 }}>{node.desc}</div>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
          <span style={{ color:C.gridDot, fontSize:7.5, letterSpacing:1 }}>XP PROGRESS</span>
          <span style={{ color, fontSize:8, fontWeight:700 }}>{node.progress}%</span>
        </div>
        <div style={{ height:2, background:"#3a4030", marginBottom:14 }}>
          <div style={{ height:"100%", width:`${node.progress}%`, background:color, transition:"width 0.4s" }}/>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
          {[["TIER",`${node.tier}`],["LEVEL",node.lv==="MAX"?"∞ MAX":`LV.${node.lv}`]].map(([k,v])=>(
            <div key={k} style={{ border:"1px solid #3a4030", padding:"6px 8px" }}>
              <div style={{ color:C.gridDot, fontSize:6.5, letterSpacing:1.5, marginBottom:2 }}>{k}</div>
              <div style={{ color, fontSize:10, fontWeight:700 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Legend ───────────────────────────────────────────────────── */
function Legend() {
  return (
    <div style={{ position:"absolute", left:16, bottom:16,
      fontFamily:"'Space Mono',monospace", color:C.darkGreen, opacity:0.6 }}>
      <div style={{ fontSize:7, letterSpacing:2, marginBottom:6, fontWeight:700 }}>CONNECTION TYPES</div>
      {([
        {color:C.copper,  type:"solid",  label:"已解锁  ACTIVE"      },
        {color:C.copper,  type:"dots",   label:"进行中  IN-PROGRESS" },
        {color:C.gray,    type:"dash",   label:"锁定    LOCKED"      },
        {color:C.gold,    type:"double", label:"精通    MASTERY"     },
      ] as const).map(({color,type,label})=>(
        <div key={label} style={{ display:"flex", alignItems:"center", gap:9, marginBottom:4 }}>
          <svg width={32} height={8} style={{ flexShrink:0 }}>
            {type==="solid"  && <line x1={0} y1={4} x2={32} y2={4} stroke={color} strokeWidth={1.5}/>}
            {type==="dots"   && [4,10,16,22,28].map(x=><circle key={x} cx={x} cy={4} r={2.2} fill={color}/>)}
            {type==="dash"   && <line x1={0} y1={4} x2={32} y2={4} stroke={color} strokeWidth={0.85} strokeDasharray="4 3"/>}
            {type==="double" && <>
              <line x1={0} y1={3} x2={32} y2={3} stroke={color} strokeWidth={4} opacity={0.25}/>
              <line x1={0} y1={5} x2={32} y2={5} stroke={color} strokeWidth={1.4}/>
            </>}
          </svg>
          <span style={{ fontSize:7, letterSpacing:0.5 }}>{label}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Branch stats ─────────────────────────────────────────────── */
function BranchStats({ tree }: { tree: TreeConfig }) {
  const unlocked = tree.nodes.filter(n=>["unlocked","mastery","sacred"].includes(n.status)).length;
  const avg = Math.round(tree.nodes.reduce((s,n)=>s+n.progress,0)/tree.nodes.length);
  return (
    <div style={{ position:"absolute", top:16, right:20, width:160,
      background:C.darkGreen, border:`1px solid #3a4828`,
      fontFamily:"'Space Mono',monospace", padding:"10px 14px" }}>
      <div style={{ color:C.gold, fontSize:7, letterSpacing:2, marginBottom:8, fontWeight:700 }}>
        BRANCH STATS
      </div>
      {([
        ["已解锁", unlocked],
        ["精通",   tree.nodes.filter(n=>n.status==="mastery").length],
        ["神圣",   tree.nodes.filter(n=>n.status==="sacred").length],
        ["待解锁", tree.nodes.filter(n=>n.status==="locked").length],
      ] as const).map(([k,v])=>(
        <div key={k} style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
          <span style={{ color:C.gridDot, fontSize:7.5 }}>{k}</span>
          <span style={{ color:tree.theme, fontSize:8, fontWeight:700 }}>{v}</span>
        </div>
      ))}
      <div style={{ marginTop:8, height:1, background:"#3a4028" }}/>
      <div style={{ marginTop:8 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
          <span style={{ color:C.gridDot, fontSize:7.5 }}>总进度</span>
          <span style={{ color:tree.theme, fontSize:8, fontWeight:700 }}>{avg}%</span>
        </div>
        <div style={{ height:2, background:"#3a4030" }}>
          <div style={{ height:"100%", width:`${avg}%`, background:tree.theme }}/>
        </div>
      </div>
    </div>
  );
}

/* ─── SVG Defs ─────────────────────────────────────────────────── */
function SvgDefs() {
  return (
    <defs>
      <pattern id="dotGrid" patternUnits="userSpaceOnUse" width={14} height={14}>
        <circle cx={0} cy={0} r={0.42} fill={C.gridDot} opacity={0.5}/>
      </pattern>
      {([
        {id:"hatch-copper",s:C.copper},{id:"hatch-brown",s:C.goldBrown},
        {id:"hatch-gold",s:C.gold},   {id:"hatch-gray",s:C.gray},
      ]).map(({id,s})=>(
        <pattern key={id} id={id} patternUnits="userSpaceOnUse" width={8} height={8} patternTransform="rotate(45)">
          <line x1={0} y1={0} x2={0} y2={8} stroke={s} strokeWidth={0.55} opacity={0.3}/>
        </pattern>
      ))}
      <marker id="arrowCopper" markerWidth={7} markerHeight={7} refX={5.5} refY={3} orient="auto">
        <path d="M0,0.5 L0,5.5 L7,3 z" fill={C.copper}/>
      </marker>
      <marker id="arrowGold" markerWidth={7} markerHeight={7} refX={5.5} refY={3} orient="auto">
        <path d="M0,0.5 L0,5.5 L7,3 z" fill={C.gold}/>
      </marker>
      <style>{`
        @keyframes arcPulse { 0%,100%{opacity:1} 50%{opacity:0.38} }
        .progress-arc { animation: arcPulse 2.4s ease-in-out infinite; }
      `}</style>
    </defs>
  );
}

/* ─── App ──────────────────────────────────────────────────────── */
export default function App() {
  const [treeIdx, setTreeIdx] = useState(0);
  const [activeId, setActiveId] = useState<string|null>(null);

  const tree    = TREES[treeIdx];
  const nodeMap = new Map(tree.nodes.map(n => [n.id, n]));
  const activeNode = activeId ? nodeMap.get(activeId) : null;

  const allX = tree.nodes.map(n => n.cx);
  const minX = Math.min(...allX) - 90;
  const maxX = Math.max(...allX) + 90;

  return (
    <div style={{ background:C.beige, fontFamily:"'Space Mono',monospace" }}
      className="size-full flex flex-col overflow-hidden">

      {/* ── Nav bar ── */}
      <div style={{ background:C.darkGreen, flexShrink:0 }}
        className="h-9 flex items-center gap-5 px-5">
        <span style={{ color:C.beige, fontSize:13, fontWeight:900, letterSpacing:"3px" }}>
          AIFOCUS FLOW
        </span>
        <div style={{ width:1, height:18, background:"#3a4828" }}/>
        <span style={{ color:C.gold, fontSize:8, letterSpacing:"1.5px", opacity:0.75 }}>
          专注力技能树  ·  SKILL TREE SYSTEM
        </span>
        <div className="flex-1"/>
        {[{l:"TIER I  基础",c:C.copper},{l:"TIER II 进阶",c:C.goldBrown},{l:"TIER III 精通",c:C.gold},{l:"TIER IV 神圣",c:C.gold}]
          .map(({l,c})=>(
            <span key={l} style={{ color:c, fontSize:7.2, letterSpacing:"0.8px", opacity:0.85 }}>● {l}</span>
          ))}
      </div>

      {/* ── Tab bar ── */}
      <div style={{ background:C.darkGreen, borderBottom:"1px solid #3a4828",
        display:"flex", alignItems:"stretch", flexShrink:0 }}>
        <div style={{ padding:"0 14px", display:"flex", alignItems:"center",
          borderRight:"1px solid #3a4828", flexShrink:0 }}>
          <span style={{ color:C.gridDot, fontSize:6.5, letterSpacing:2, opacity:0.5 }}>BRANCH</span>
        </div>
        {TREES.map((t, i) => {
          const active = i === treeIdx;
          return (
            <button key={i} onClick={()=>{ setTreeIdx(i); setActiveId(null); }}
              style={{ background:active?"#3a4828":"transparent",
                border:"none", borderRight:"1px solid #3a4828",
                padding:"8px 20px", cursor:"pointer",
                fontFamily:"'Space Mono',monospace",
                display:"flex", flexDirection:"column", alignItems:"flex-start", gap:2 }}>
              <span style={{ color:active?t.theme:C.gray, fontSize:9, fontWeight:700, letterSpacing:1.5 }}>
                {active?"▸ ":""}{t.label}
              </span>
              <span style={{ color:active?C.accent:"#555a44", fontSize:6.5, letterSpacing:1 }}>
                {t.sub}
              </span>
            </button>
          );
        })}
        <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"flex-end", padding:"0 16px" }}>
          <span style={{ color:C.gold, fontSize:7.5, letterSpacing:"1.5px", opacity:0.7 }}>
            AiFocus Flow · 技能树 v1.0
          </span>
        </div>
      </div>

      {/* ── Canvas ── */}
      <div className="flex-1 relative overflow-hidden">
        <svg viewBox={`${minX} 50 ${maxX-minX} 500`}
          width="100%" height="100%"
          preserveAspectRatio="xMidYMid meet"
          style={{ display:"block" }}>
          <SvgDefs/>

          <rect x={minX} y={0} width={maxX-minX} height={600} fill={C.beige}/>
          <rect x={minX} y={0} width={maxX-minX} height={600} fill="url(#dotGrid)"/>

          {/* Tier column separators */}
          {(() => {
            const cols = [...new Set(tree.nodes.map(n=>n.cx))].sort((a,b)=>a-b);
            return cols.slice(0,-1).map((cx,i)=> {
              const sep = (cx + cols[i+1]) / 2;
              return <line key={sep} x1={sep} y1={55} x2={sep} y2={520}
                stroke={C.gold} strokeWidth={0.5} strokeDasharray="3 6" opacity={0.28}/>;
            });
          })()}

          {/* Column tier labels */}
          {[...new Map(tree.nodes.map(n=>[n.cx,n])).values()]
            .sort((a,b)=>a.cx-b.cx)
            .map(n=>(
              <text key={n.cx} x={n.cx} y={72} textAnchor="middle"
                fontFamily="'Space Mono',monospace"
                fontSize={7.5} fontWeight={700} letterSpacing={1.8}
                fill={C.darkGreen} opacity={0.38}>
                TIER {n.tier}
              </text>
            ))
          }

          {/* Edges (behind nodes) */}
          {tree.edges.map((e,i) => (
            <Edge key={i} edge={e} nodeMap={nodeMap}/>
          ))}

          {/* Nodes */}
          {tree.nodes.map(n => (
            <SkillNode key={n.id} node={n}
              isActive={activeId === n.id}
              onClick={() => setActiveId(p => p===n.id ? null : n.id)}/>
          ))}
        </svg>

        {activeNode && <InfoPanel node={activeNode} onClose={()=>setActiveId(null)}/>}
        <BranchStats tree={tree}/>
        <Legend/>
      </div>
    </div>
  );
}
