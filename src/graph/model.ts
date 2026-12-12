export type Note = { id:string; title:string; markdown:string };
export type GraphNode = { id:string; title:string; kind:'note'|'tag'|'missing' };
export type GraphLink = { source:string; target:string };
export type GraphData = { nodes:GraphNode[]; links:GraphLink[] };

export function buildGraph(notes:Note[],options:{showTags:boolean;query:string}):GraphData {
  const query=options.query.trim().toLocaleLowerCase();
  const visible=notes.filter(note=>!query||`${note.title}\n${note.markdown}`.toLocaleLowerCase().includes(query));
  const ids=new Set(visible.map(note=>note.id));
  const nodes:GraphNode[]=visible.map(note=>({id:note.id,title:note.title,kind:'note'}));
  const byTitle=new Map(notes.map(note=>[note.title.toLocaleLowerCase(),note]));
  const links:GraphLink[]=[];
  const seen=new Set<string>();
  const addLink=(source:string,target:string)=>{const key=`${source}\0${target}`;if(!seen.has(key)){seen.add(key);links.push({source,target});}};
  for(const note of visible){
    const text=note.markdown.replace(/^\s*(```|~~~)[^\n]*\n[\s\S]*?^\s*\1[^\n]*(?:\n|$)/gm,'').replace(/(`+)([^`\n]|`(?!\1))*?\1/g,'');
    for(const match of text.matchAll(/\[\[([^\]\n]+)\]\]/g)){
      const title=match[1].split('|')[0].split('#')[0].trim();if(!title)continue;
      const target=byTitle.get(title.toLocaleLowerCase());
      if(target){if(ids.has(target.id))addLink(note.id,target.id);}
      else if(!query){const id=`missing:${title}`;if(!nodes.some(n=>n.id===id))nodes.push({id,title,kind:'missing'});addLink(note.id,id);}
    }
    if(options.showTags&&!query){for(const match of text.matchAll(/(?:^|[\s(])#([\p{L}\p{N}_/-]+)/gu)){const title=match[1];const id=`tag:${title}`;if(!nodes.some(n=>n.id===id))nodes.push({id,title:`#${title}`,kind:'tag'});addLink(note.id,id);}}
  }
  return {nodes,links};
}
