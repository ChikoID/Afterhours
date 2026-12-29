import { memo, useEffect, useRef } from "react";
import { commonsShop, skinColors, tile, type Player } from "@afterhours/matrix";
import { Walker } from "@/features/commons/movement";

function bindSprite(root: SVGGElement, walker: Walker) {
  const part = (name: string) => root.querySelector<SVGGElement>("[data-part="+name+"]")!;
  const body = part("body"), face = part("face"), shadow = part("shadow");
  const feet = [part("leftFoot"), part("rightFoot")];
  const arms = [part("leftArm"), part("rightArm")];
  let resting = false;
  let previousReduced: boolean | undefined;
  return (now: number, dt: number, reduced: boolean, lite: boolean) => {
    walker.advance(now, dt);
    const {x,y,speed,phase,turn,back} = walker;
    const idle = speed < 0.035;
    const settled = idle && Math.abs(turn - Math.round(turn)) < 0.01 && Math.abs(back - Math.round(back)) < 0.01;
    const sameMotionPreference = previousReduced === reduced;
    previousReduced = reduced;
    if (resting && settled && sameMotionPreference) {
      if (!reduced && !lite) {
        const breath = Math.sin(now / 570 + Number(root.dataset.player)) * 0.32;
        body.style.transform = `translateY(${breath}px)`;
      }
      return;
    }
    resting = settled;
    root.style.transform = `translate(${(x*16).toFixed(3)}px,${(y*16).toFixed(3)}px)`;
    const walk = Math.min(speed / 3, 1);
    const run = Math.max(0, Math.min(1, (speed - 4.2)/1.4));
    const stride = Math.sin(phase) * walk;
    const bounce = reduced ? 0 : Math.abs(stride) * (0.7 + run * 0.65);
    const breath = reduced || lite ? 0 : Math.sin(now/570 + Number(root.dataset.player)) * 0.32 * (1-walk);
    const lean = reduced ? 0 : turn * run * 0.8;
    body.style.transform = `translate(${lean}px,${breath-bounce}px)`;
    face.style.transform = `translateX(${turn*2}px)`;
    face.style.opacity = String(1-back);
    shadow.style.opacity = String(1-bounce*0.18);
    for (let i=0;i<2;i++) {
      const swing = stride * (i ? 1 : -1);
      const reach = reduced ? 0 : turn * swing * (2 + run);
      const lift = Math.max(0,swing) * (reduced ? 0.65 : 1.8+run);
      feet[i].style.transform = `translate(${reach}px,${-lift}px)`;
      arms[i].style.transform = reduced ? "" : `translate(${-reach}px,${swing*(1+run)}px)`;
    }
  };
}

interface MapProps { players: Player[]; self: number; walkers?: Map<number,Walker> }

const Landscape = memo(function Landscape() {
  return (
    <g shapeRendering="crispEdges">
      <defs>
        <radialGradient id="halo">
          <stop stopColor="#ffa649" stopOpacity=".4" />
          <stop offset="1" stopColor="#ffcd69" stopOpacity="0" />
        </radialGradient>
        <g id="pine">
          <path fill="#161932" d="M2 15h14v3H2zM7 9h3v7H7z"/>
          <path fill="#23465a" d="M7 -2h3v4h2v4h2v4h2v4H1v-4h2V6h2V2h2z"/>
          <path fill="#438080" d="M7 -2h3v3H7v3H5v3H3V4h2V1h2zM1 10h5v2H1z"/>
          <path fill="#2d626d" d="M6 6h6v2H6zM8 10h6v2H8z"/>
        </g>
        <g id="lamp">
          <circle cx="8" cy="4" r="30" fill="url(#halo)"/>
          <path fill="#19182e" d="M4 16v-2h3V6H4v-8h2v-2h4v2h2v8H9v8h3v2z"/>
          <path fill="#ffc676" d="M5 0h6v5H5z"/><path fill="#fffad2" d="M7 0h2v4H7z"/>
        </g>
      </defs>
      {Array.from({length:425}, (_,i) => {
        const x=i%25, y=Math.floor(i/25), kind=tile(x,y);
        const shade=(i*73+x*y)%7;
        const fill=kind==="water"?"#264e79":kind==="path"?"#655471":shade<3?"#263954":"#283b57";
        return <g key={i} transform={`translate(${x*16} ${y*16})`}>
          <rect width="16" height="16" fill={fill}/>
          {kind==="water" ? <path fill="#579ab3" d={`M${shade} 4h6v1h-6zM8 12h4v1H8z`}/> :
            kind==="path" ? <path fill="#816987" d="M1 1h7v2H1zM9 10h6v2H9z"/> :
            shade===2 ? <path fill="#ce9bde" d="M4 5h2v2H4zM9 9h1v1H9z"/> :
            <path fill="#38556c" d="M3 6h2v3H3zM6 5h1v3H6z"/>}
        </g>;
      })}
      {Array.from({length:425},(_,i)=>{
        const x=i%25,y=Math.floor(i/25),kind=tile(x,y);
        return kind==="tree" || kind==="lamp" ?
          <use key={i} href={kind==="tree"?"#pine":"#lamp"} x={x*16} y={y*16}/> : null;
      })}
      <path fill="#ffdf96" d="M189 91h5v6h8v-3h3v5h-3v3h-10v-3h-3z"/>
    </g>
  );
});

export function CommonsMap({players, self, walkers}: MapProps) {
  const map = useRef<SVGSVGElement>(null);
  const roster = players.map(p=>p.id).sort((a,b)=>a-b).join(",");
  useEffect(()=>{
    if (!walkers || !map.current || !roster) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sprites = Array.from(map.current.querySelectorAll<SVGGElement>("[data-player]")).flatMap(node=>{
      const walker = walkers.get(Number(node.dataset.player));
      return walker ? [bindSprite(node, walker)] : [];
    });
    const lite = navigator.hardwareConcurrency <= 4 || sprites.length > 28;
    let frame = 0, previous = performance.now();
    function animate(now: number) {
      const dt = now - previous;
      if (dt >= (lite ? 31 : 15)) {
        for (const draw of sprites) draw(now, dt, media.matches, lite);
        previous = now;
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return ()=>cancelAnimationFrame(frame);
  },[roster,walkers]);
  return (
    <svg ref={map} viewBox="0 0 400 272" className="w-full overflow-hidden rounded-2xl border border-white/10 bg-midnight" aria-label="Moonlit Commons" role="img">
      <Landscape />
      {[...players].sort((a,b)=>a.y-b.y).map(p=>{
        const mine=p.id===self;
        const shirt=commonsShop.find(i=>i.id===p.outfit)?.color;
        const skin=skinColors[p.skin];
        return <g key={p.id} data-player={p.id} transform={`translate(${16*p.x} ${16*p.y})`}>
          <ellipse data-part="shadow" cx="8" cy="14" rx="8" ry="3" fill="#151128" stroke={mine?"#ffe09a":"none"}/>
          <g fill="#241937">
            <path data-part="leftFoot" d="M4 10h3v5H4z"/>
            <path data-part="rightFoot" d="M9 10h3v5H9z"/>
          </g>
          <g data-part="body">
            <path fill="#241937" d="M3 -4h10v2h2V6h-3v6H4V6H1v-8h2z"/>
            <g data-part="face">
              <path fill={skin} d="M3 0h10v6H3z"/>
              <path fill="#281c38" d="M5 1h1v2H5zM10 1h1v2h-1zM3 -1h5v2H3z"/>
            </g>
            <path fill={shirt} d="M3 6h10v4h-2v2H5v-2H3z"/>
            <path fill="#fff" opacity=".55" d="M5 6h5v1H5zM9 7h1v3H9z"/>
            <g data-part="leftArm"><path fill={skin} d="M1 8h2v3H1z"/><path fill={shirt} d="M1 6h3v3H1z"/></g>
            <g data-part="rightArm"><path fill={skin} d="M13 8h2v3h-2z"/><path fill={shirt} d="M12 6h3v3h-3z"/></g>
            {p.hat==="beanie" && <path fill="#ff9366" d="M1 0v-3h2v-3h4v-2h3v2h3v3h2v3z"/>}
            {p.hat==="crown" && <path fill="#ffdc78" d="M2 -2v-6l4 3 2-4 2 4 4-3v6z"/>}
          </g>
          <title>{p.username}</title>
          <text x="8" y="-11" textAnchor="middle" fontSize="7" stroke="#15182c" strokeWidth="2" paintOrder="stroke" fill={mine?"#ffe09a":"white"}>{p.username.slice(0,12)}</text>
        </g>;
      })}
    </svg>
  );
}
