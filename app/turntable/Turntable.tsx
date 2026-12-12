"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { drawMannequin, makeMannequin, type Outfit } from "./mannequin";

export function Turntable() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; angle: number } | null>(null);
  const [outfit, setOutfit] = useState<Outfit>("shirt");
  const [angle, setAngle] = useState(15);
  const [height, setHeight] = useState(175);
  const [weight, setWeight] = useState(65);
  const faces = useMemo(() => makeMannequin(outfit), [outfit]);
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const redraw = () => drawMannequin(el, faces, angle, height, weight);
    redraw();
    const observer = new ResizeObserver(redraw);
    observer.observe(el);
    return () => observer.disconnect();
  }, [faces, angle, height, weight]);

  return <section className="turntable">
    <div className="turntable-stage">
      <canvas ref={canvas} role="img" aria-label={`3D mannequin wearing ${outfit === "base" ? "the base layer" : outfit === "shirt" ? "a camp shirt" : "a knit dress"}, viewed at ${angle} degrees`}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, angle };
        }}
        onPointerMove={event => {
          const start = drag.current;
          if (start?.id !== event.pointerId) return;
          const delta = (event.clientX-start.x)*360/event.currentTarget.clientWidth;
          setAngle(((Math.round(start.angle+delta)%360)+360)%360);
        }}
        onLostPointerCapture={() => { drag.current = null; }}
      >Use a canvas-capable browser to view the mannequin.</canvas>
      <div className="angle-controls">
        <label htmlFor="turn-angle">Rotate <output>{angle}°</output></label>
        <input id="turn-angle" type="range" min="0" max="360" value={angle} onChange={event=>setAngle(Number(event.target.value))} />
        <div className="angle-presets">{([["Front",0],["Side",90],["Back",180]] as const).map(([label,value])=>
          <button key={label} type="button" onClick={()=>setAngle(value)}>{label}</button>)}</div>
      </div>
    </div>
    <div className="turntable-tools">
      <h1>3D fitting room</h1>
      <p>Drag the mannequin to inspect the cut from any angle.</p>
      <fieldset><legend>What to wear</legend>
        {([["base","Base layer"],["shirt","Linen camp shirt"],["dress","Knit midi dress"]] as const).map(([id,label])=>
          <label key={id} className="outfit-option"><input type="radio" name="outfit" checked={outfit===id} onChange={()=>setOutfit(id)}/>{label}</label>)}
      </fieldset>
      <fieldset><legend>Mannequin proportions</legend>
        <label htmlFor="turn-height">Height <output>{height} cm</output></label>
        <input id="turn-height" type="range" min="145" max="200" value={height} onChange={e=>setHeight(Number(e.target.value))}/>
        <label htmlFor="turn-weight">Weight <output>{weight} kg</output></label>
        <input id="turn-weight" type="range" min="42" max="125" value={weight} onChange={e=>setWeight(Number(e.target.value))}/>
      </fieldset>
      <p className="note">Measurements scale a preset mannequin and its illustrated clothing. For a photo preview and size guidance, explore the Clothsy example.</p>
      <Link href="/demo">See the photo try-on →</Link>
    </div>
  </section>;
}
