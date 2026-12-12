import { useMemo, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { buildGraph, type Note, type GraphNode } from './model';

type Node=GraphNode&{x?:number;y?:number};
type Props={notes:Note[];selectedId:string|null;query:string;showTags:boolean;onSelect:(id:string)=>void};
export default function NoteGraph({notes,selectedId,query,showTags,onSelect}:Props){
  const [hovered,setHovered]=useState<string|null>(null);
  const [zoom,setZoom]=useState(1);
  const positions=useRef(new Map<string,Node>());
  const graph=buildGraph(notes,{query,showTags});
  const graphKey=JSON.stringify(graph);
  const data=useMemo(()=>{const next=JSON.parse(graphKey) as ReturnType<typeof buildGraph>;return {...next,nodes:next.nodes.map(node=>{const existing=positions.current.get(node.id);if(existing){existing.title=node.title;existing.kind=node.kind;return existing}const created:Node={...node};positions.current.set(node.id,created);return created})}},[graphKey]);
  const degrees=useMemo(()=>{const map=new Map<string,number>();data.links.forEach(l=>{map.set(l.source,(map.get(l.source)||0)+1);map.set(l.target,(map.get(l.target)||0)+1)});return map},[data]);
  const active=hovered||selectedId;
  return <div className="graph-view" aria-label="노트 그래프"><ForceGraph2D<Node>
    graphData={data} backgroundColor="#f2efea" nodeRelSize={4} cooldownTicks={100}
    nodeCanvasObject={(node,ctx,scale)=>{const radius=3+Math.sqrt(degrees.get(node.id)||0)*1.4;ctx.beginPath();ctx.arc(node.x||0,node.y||0,radius,0,2*Math.PI);ctx.fillStyle=node.kind==='missing'?'#b1aaa0':node.id===active?'#241f21':'#62645b';ctx.fill();if(node.id===active||scale>1.7){ctx.font=`${12/scale}px sans-serif`;ctx.fillStyle='#56514b';ctx.fillText(node.title,(node.x||0)+radius+4,(node.y||0)+4/scale)}}}
    linkColor={link=>{const source=typeof link.source==='object'?link.source.id:link.source;const target=typeof link.target==='object'?link.target.id:link.target;return active&&(source===active||target===active)?'rgba(83,80,72,.72)':'rgba(83,80,72,.23)'}}
    onNodeHover={node=>setHovered(node?.id||null)} onNodeClick={node=>onSelect(node.id)} onZoom={({k})=>setZoom(k)}
    nodeLabel="title" enableNodeDrag={true} linkDirectionalParticles={0}
  /><span className="visually-hidden">확대 수준 {Math.round(zoom*100)}%</span></div>;
}
