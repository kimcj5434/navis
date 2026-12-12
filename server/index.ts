import express from 'express';
import { resolve } from 'node:path';
import { createStore } from './notes';

const app=express();
const notes=createStore(resolve(process.env.NAVIS_NOTES_DIR || 'notes'));
app.use(express.json({limit:'5mb'}));
app.get('/api/notes',async(_req,res)=>{try{res.json(await notes.listNotes())}catch{res.status(500).json({error:'노트를 불러오지 못했습니다.'})}});
app.post('/api/notes',async(req,res)=>{try{if(typeof req.body?.title!=='string')throw Error();res.status(201).json(await notes.createNote(req.body.title))}catch{res.status(400).json({error:'노트를 만들지 못했습니다. 이름을 확인해 주세요.'})}});
app.put('/api/notes/:id',async(req,res)=>{try{if(typeof req.body?.markdown!=='string'||typeof req.body?.expected!=='string')throw Error();await notes.saveNote(req.params.id,req.body.markdown,req.body.expected);res.sendStatus(204)}catch(error){const conflict=error instanceof Error&&error.message.includes('외부에서 변경');res.status(conflict?409:400).json({error:conflict?'파일이 외부에서 변경되었습니다. 내용을 확인해 주세요.':'저장하지 못했습니다. 내용을 확인하고 다시 시도해 주세요.'})}});
app.use(express.static('dist'));
app.listen(4311,'127.0.0.1',()=>console.log('Navis: http://127.0.0.1:4311'));
