import { describe, expect, it } from 'vitest';
import { buildGraph } from '../../src/graph/model';

describe('note graph', () => {
  const notes = [
    { id:'a', title:'Alpha', markdown:'[[Beta]] [[Beta]] #energy `[[InlineGhost]] #inline`\n```\n[[Ghost]] #hidden\n```' },
    { id:'b', title:'Beta', markdown:'[[Missing]]' },
    { id:'c', title:'Orphan', markdown:'independent' },
  ];
  it('shows orphans and missing notes, deduplicates links, and ignores fenced code', () => {
    const graph=buildGraph(notes,{showTags:true,query:''});
    expect(graph.nodes.map(n=>n.id)).toEqual(expect.arrayContaining(['a','b','c','missing:Missing','tag:energy']));
    expect(graph.nodes.map(n=>n.id)).not.toContain('missing:Ghost');
    expect(graph.nodes.map(n=>n.id)).not.toContain('missing:InlineGhost');
    expect(graph.nodes.map(n=>n.id)).not.toContain('tag:inline');
    expect(graph.nodes.map(n=>n.id)).not.toContain('tag:hidden');
    expect(graph.links.filter(l=>l.source==='a'&&l.target==='b')).toHaveLength(1);
  });
  it('hides tags without removing notes and filters notes by text', () => {
    expect(buildGraph(notes,{showTags:false,query:''}).nodes.some(n=>n.kind==='tag')).toBe(false);
    expect(buildGraph(notes,{showTags:false,query:'independent'}).nodes.map(n=>n.id)).toEqual(['c']);
  });
});
