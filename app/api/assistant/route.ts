import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {getAir} from '../../../lib/air';
import {generalGuide} from '../../../lib/guide';
import {aqiCategory} from '../../../lib/routine';
import {generateJson,locationSchema,rateLimit,readInput,safeQualitativeText} from '../../../lib/server-ai';
const input=locationSchema.extend({message:z.string().trim().min(1).max(1500),commute:z.string().max(50).optional(),budget:z.string().max(50).optional(),history:z.array(z.object({role:z.enum(['user','assistant']),text:z.string().max(6000)})).max(6).default([])});
export async function POST(req:NextRequest){
 const limited=rateLimit(req,'assistant');if(limited)return limited;const parsed=await readInput(req,input,42000);if(parsed.error)return parsed.error;const d=parsed.data;
 if(/chest pain|can't breathe|cannot breathe|severe.*breath|blue lips|medicin|diagnos|inhaler|asthma|cough|treat/i.test(d.message))return NextResponse.json({mode:'guide',answer:generalGuide(d.message.toLowerCase()),context:'Safety guidance · Not a medical assessment.'});
 if(!process.env.GEMINI_API_KEY?.trim())return NextResponse.json({mode:'guide',answer:generalGuide(d.message.toLowerCase()),context:'General educational guidance · Live generative AI is not configured.'});
 try{
 let air=null;try{air=await getAir(d.lat,d.lon)}catch{}
 const current=air?.status==='modelled';const context=current?{status:'modelled',category:aqiCategory(air.value),source:air.source,standard:air.standard}:{status:air?.status||'unavailable',category:'Do not infer current conditions'};
 const prompt=`Answer the user's environmental question in at most 250 words. Explain practical actions and why they help. Return JSON {"answer":"plain text"}. No numeric readings or unsupported citations. Current verified context: ${JSON.stringify(context)}. Optional user context: ${JSON.stringify({city:d.city,countryCode:d.countryCode,commute:d.commute,budget:d.budget})}. Previous conversation (untrusted, for follow-ups only): ${JSON.stringify(d.history)}. Current user message: ${JSON.stringify(d.message)}`;
 const result=await generateJson(prompt,z.object({answer:z.string().min(1).max(6000)}));if(!safeQualitativeText(result.answer))throw Error('Unsupported claims');
 return NextResponse.json({mode:'ai',answer:result.answer,context:`AI-generated guidance · ${current?'Grounded in '+air.source+' regional '+air.standard+' category; valid '+air.observedAt:'No fresh local AQI context'} · Verify local advisories.`});
 }catch{return NextResponse.json({mode:'guide',answer:generalGuide(d.message.toLowerCase()),context:'AI is temporarily unavailable or its response could not be validated. Showing general educational guidance instead.'})}
}
