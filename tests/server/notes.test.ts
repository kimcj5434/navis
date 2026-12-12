import { afterEach, describe, expect, it } from 'vitest';
import { chmod, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore } from '../../server/notes';

const dirs:string[]=[];
afterEach(async()=>{await Promise.all(dirs.splice(0).map(dir=>rm(dir,{recursive:true,force:true}))) });
async function store(){const dir=await mkdtemp(join(tmpdir(),'navis-test-'));dirs.push(dir);return {dir,notes:createStore(dir)};}
describe('markdown files',()=>{
  it('creates, lists, and saves real markdown files',async()=>{const {dir,notes}=await store();const note=await notes.createNote('Alpha');await notes.saveNote(note.id,'# Updated');expect(await readFile(join(dir,'Alpha.md'),'utf8')).toBe('# Updated');expect((await notes.listNotes())[0]).toMatchObject({title:'Alpha',markdown:'# Updated'});});
  it('rejects duplicate names, traversal, and saving missing notes',async()=>{const {notes}=await store();await notes.createNote('Alpha');await expect(notes.createNote('Alpha')).rejects.toThrow();await expect(notes.createNote('../outside')).rejects.toThrow();await expect(notes.saveNote('../outside','oops')).rejects.toThrow();await expect(notes.saveNote('missing.md','oops')).rejects.toThrow();});
  it('preserves file permissions and refuses to overwrite external changes',async()=>{const {dir,notes}=await store();const note=await notes.createNote('Private');const path=join(dir,note.id);expect((await stat(path)).mode&0o777).toBe(0o600);await chmod(path,0o600);await notes.saveNote(note.id,'first','');expect((await stat(path)).mode&0o777).toBe(0o600);await writeFile(path,'external');await expect(notes.saveNote(note.id,'local','first')).rejects.toThrow(/변경/);expect(await readFile(path,'utf8')).toBe('external');});
});
