import { lstat, mkdir, open, readdir, readFile, rename, unlink } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Note } from '../src/graph/model';

export function createStore(directory:string){
  const ensure=()=>mkdir(directory,{recursive:true});
  function validate(id:string){if(!id||id!==basename(id)||id.includes('\\')||!id.endsWith('.md')||id.startsWith('.'))throw new Error('잘못된 노트 이름입니다.');return join(directory,id);}
  async function existing(id:string){const file=validate(id);const info=await lstat(file);if(!info.isFile()||info.isSymbolicLink())throw new Error('일반 Markdown 파일만 열 수 있습니다.');return file;}
  async function listNotes():Promise<Note[]>{await ensure();const files=await readdir(directory,{withFileTypes:true});const notes=await Promise.all(files.filter(f=>f.isFile()&&!f.isSymbolicLink()&&f.name.endsWith('.md')&&!f.name.startsWith('.')).map(async f=>({id:f.name,title:f.name.slice(0,-3),markdown:await readFile(join(directory,f.name),'utf8')})));return notes.sort((a,b)=>a.title.localeCompare(b.title));}
  async function createNote(title:string):Promise<Note>{const name=title.trim();if(!name||/[\\/\0]/.test(name)||name==='.'||name==='..')throw new Error('잘못된 노트 이름입니다.');await ensure();const id=`${name}.md`;const file=validate(id);const handle=await open(file,'wx',0o600);await handle.close();return {id,title:name,markdown:''};}
  async function saveNote(id:string,markdown:string,expected?:string):Promise<void>{const file=await existing(id);const info=await lstat(file);if(expected!==undefined&&await readFile(file,'utf8')!==expected)throw new Error('파일이 외부에서 변경되었습니다.');const temporary=join(directory,`.navis-${randomUUID()}.tmp`);try{const handle=await open(temporary,'wx',info.mode&0o777);try{await handle.writeFile(markdown,'utf8');await handle.chmod(info.mode&0o777);}finally{await handle.close();}if(expected!==undefined&&await readFile(await existing(id),'utf8')!==expected)throw new Error('파일이 외부에서 변경되었습니다.');await rename(temporary,file);}finally{await unlink(temporary).catch(()=>{});}}
  return {listNotes,createNote,saveNote};
}
