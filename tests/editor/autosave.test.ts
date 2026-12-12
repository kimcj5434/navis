import { describe, expect, it } from 'vitest';
import { createAutosave } from '../../src/editor/autosave';

describe('autosave',()=>{
  it('serializes changes for each note and preserves the latest version',async()=>{let release!:()=>void;const gate=new Promise<void>(r=>{release=r});const saved:string[]=[];const queue=createAutosave(async(_id,text)=>{if(text==='first')await gate;saved.push(text)});const first=queue.save('a','first');const second=queue.save('a','second');release();await Promise.all([first,second]);expect(saved).toEqual(['first','second']);});
  it('keeps failed text for retry without blocking later writes',async()=>{let fail=true;const saved:string[]=[];const queue=createAutosave(async(_id,text)=>{if(fail)throw Error('disk');saved.push(text)});await expect(queue.save('a','draft')).rejects.toThrow('disk');expect(queue.pending('a')).toBe('draft');fail=false;await queue.retry('a');expect(saved).toEqual(['draft']);expect(queue.pending('a')).toBeUndefined();});
});
