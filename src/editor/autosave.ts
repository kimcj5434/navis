export function createAutosave(write:(id:string,text:string)=>Promise<void>){
  const pending=new Map<string,string>();
  const queues=new Map<string,Promise<void>>();
  function save(id:string,text:string){
    pending.set(id,text);
    const previous=queues.get(id)??Promise.resolve();
    const next=previous.catch(()=>{}).then(()=>write(id,text)).then(()=>{if(pending.get(id)===text)pending.delete(id)});
    queues.set(id,next);
    return next;
  }
  return {save,pending:(id:string)=>pending.get(id),retry:(id:string)=>{const text=pending.get(id);return text===undefined?Promise.resolve():save(id,text)}};
}
