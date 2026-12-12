import { useEffect, useRef } from 'react';
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { hybridMarkdown, setReadOnly } from 'codemirror-for-writers';

type Props={id:string;value:string;readOnly:boolean;onChange:(text:string)=>void;onOpenLink:(title:string)=>void};
export default function Editor({id,value,readOnly,onChange,onOpenLink}:Props){
  const parent=useRef<HTMLDivElement>(null);
  const instance=useRef<EditorView|null>(null);
  const handlers=useRef({onChange,onOpenLink});
  handlers.current={onChange,onOpenLink};
  useEffect(()=>{
    const state=EditorState.create({doc:value,extensions:[hybridMarkdown({enablePreview:true,enableWikiLinks:true,renderWikiLinks:true,enableTags:true,toolbar:false,onWikiLinkClick:link=>handlers.current.onOpenLink(link.title)}),EditorView.lineWrapping,EditorView.updateListener.of(update=>{if(update.docChanged)handlers.current.onChange(update.state.doc.toString())})]});
    const view=new EditorView({state,parent:parent.current!});instance.current=view;setReadOnly(view,readOnly);
    return()=>{instance.current=null;view.destroy()};
  },[id]);
  useEffect(()=>{if(instance.current)setReadOnly(instance.current,readOnly)},[readOnly,id]);
  return <div className="editor-surface" ref={parent}/>;
}
