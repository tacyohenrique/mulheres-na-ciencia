import { describe, it, expect } from "vitest";
import { shuffle, identityDeck, memoryDeck, milestones, contributions } from "./gameDeck";
import { scientists, fieldColors } from "@/data/scientists";
import { parseProgress } from "./progress";
function luminance(hex: string) {const values=hex.match(/[a-f\d]{2}/gi)!.map(c=>parseInt(c,16)/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);return .2126*values[0]+.7152*values[1]+.0722*values[2];}
describe("jogos gerais e contraste",()=>{
 it("embaralha sem alterar a entrada",()=>{const input=[1,2,3,4];expect(shuffle(input,()=>0)).toEqual([2,3,4,1]);expect(input).toEqual([1,2,3,4]);});
 it("sorteia cinco cientistas distintas com opções e pistas válidas",()=>{for(let i=0;i<30;i++){const d=identityDeck();expect(new Set(d.map(c=>c.slug)).size).toBe(5);for(const c of d){expect(c.clues).toHaveLength(3);expect(c.options).toHaveLength(4);expect(new Set(c.options.map(s=>s.slug)).size).toBe(4);expect(c.options.filter(s=>s.slug===c.slug)).toHaveLength(1);}}});
 it("cria quatro pares de nome e contribuição",()=>{const d=memoryDeck();expect(d).toHaveLength(8);for(const id of new Set(d.map(c=>c.pair))){expect(d.filter(c=>c.pair===id)).toHaveLength(2);expect(d.find(c=>c.id===id+":obra")?.text).toBe(contributions[id]);}for(const s of scientists)expect(contributions[s.slug]).toBeTruthy();});
 it("usa datas distintas e ordem cronológica válida",()=>{expect(new Set(milestones.map(c=>c.year)).size).toBe(milestones.length);expect(milestones.map(c=>c.year)).toEqual([...milestones.map(c=>c.year)].sort((a,b)=>a-b));});
 it("preserva e deduplica conquistas antigas e novas",()=>{expect(parseProgress(JSON.stringify({version:1,completed:["ada-lovelace:pistas","geral:identidade","geral:identidade","geral:desconhecido"]})).completed).toEqual(["ada-lovelace:pistas","geral:identidade"]);});
 it("todas as áreas têm contraste de texto >= 4.5 sobre fundo opaco",()=>{const bg=luminance("#080D18");for(const color of Object.values(fieldColors))expect((luminance(color)+.05)/(bg+.05)).toBeGreaterThanOrEqual(4.5);});
});
