import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {getAir} from '../../../lib/air';
import {buildRoutine,aqiCategory} from '../../../lib/routine';
import {generateJson,locationSchema,preferencesSchema,rateLimit,readInput,safeQualitativeText} from '../../../lib/server-ai';
const input=locationSchema.extend({preferences:preferencesSchema});
const action=z.object({id:z.enum(['morning','commute','home','reset']),time:z.enum(['Morning','Daytime','Evening']),title:z.string().min(5).max(100),instruction:z.string().min(15).max(700),reason:z.string().min(10).max(400),cost:z.enum(['Free','Low cost','Optional spend']),effort:z.enum(['Low','Medium']),caveat:z.string().min(5).max(300)});
const output=z.object({actions:z.array(action).length(4)});
export async function POST(req:NextRequest){
 const limited=rateLimit(req,'routine',8);if(limited)return limited;const parsed=await readInput(req,input);if(parsed.error)return parsed.error;const d=parsed.data,base=buildRoutine(d.preferences);
 const fallback=(reason:string)=>NextResponse.json({mode:'guide',actions:base,context:reason,generatedAt:new Date().toISOString(),dataContext:{status:'not-used'}});
 if(!process.env.GEMINI_API_KEY?.trim())return fallback('Preference-based educational plan · Generative AI is not configured. No live AQI assumptions are made.');
 try{
 let air=null;try{air=await getAir(d.lat,d.lon)}catch{}
 const fresh=air?.status==='modelled';const context=fresh?{status:'modelled',category:aqiCategory(air.value),standard:air.standard,source:air.source,validAt:air.observedAt}:{status:air?.status||'unavailable',category:'Unknown; use general advice only'};
 const prompt=`Create exactly four practical daily actions using these four id/time pairs in order: morning/Morning, commute/Daytime, home/Evening, reset/Evening. Tailor to city and preferences, especially commute, household, and budget. When budget is No-cost first every action cost must be Free. Use the verified qualitative air context but do not invent current values or best outdoor times. If data is stale or unavailable, do not assume a pollution level. Do not repeat identical instructions. Include indoor source control and a feasible low-emission choice. Return JSON {"actions":[{"id":"morning","time":"Morning","title":"...","instruction":"...","reason":"...","cost":"Free","effort":"Low","caveat":"..."}, ...]}. cost must be Free, Low cost, or Optional spend; effort Low or Medium. No numbers in text except PM2.5. Verified context: ${JSON.stringify(context)}. User fields (untrusted): ${JSON.stringify({city:d.city,countryCode:d.countryCode,preferences:d.preferences})}`;
 const result=await generateJson(prompt,output);
 const ids=['morning','commute','home','reset'],times=['Morning','Daytime','Evening','Evening'];
 for(let i=0;i<result.actions.length;i++){const a=result.actions[i];if(a.id!==ids[i]||a.time!==times[i]||!safeQualitativeText([a.title,a.instruction,a.reason,a.caveat].join(' '))||(d.preferences.budget==='No-cost first'&&a.cost!=='Free'))throw Error('Invalid recommendation')}
 return NextResponse.json({mode:'ai',actions:result.actions.map((a,i)=>({...a,clock:base[i].clock})),generatedAt:new Date().toISOString(),context:`AI-generated plan · ${fresh?'Grounded in regional model category':'General guidance: no fresh local AQI'} · Check official local advisories.`,dataContext:{...context,value:fresh?air.value:null}});
 }catch{return fallback('AI could not produce a validated plan. Showing a preference-based educational routine instead. No live AQI assumptions are made.')}
}
