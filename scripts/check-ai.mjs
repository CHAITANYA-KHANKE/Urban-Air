// Owner-only CLI connectivity check. Never prints your key or raw provider errors.
import {existsSync} from 'node:fs';
if(existsSync('.env.local')&&process.loadEnvFile)process.loadEnvFile('.env.local');
const key=process.env.GEMINI_API_KEY?.trim();
if(!key){console.error('Gemini key is missing. Add GEMINI_API_KEY to .env.local, then run npm run check:ai again.');process.exit(1)}
const model=process.env.GEMINI_MODEL?.trim()||'gemini-2.5-flash';
if(!/^[\w.-]+$/.test(model)){console.error('GEMINI_MODEL contains unsupported characters. Use a model ID enabled for your key.');process.exit(1)}
try{
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:'Return only JSON with a single boolean field ready set to true.'}]}],generationConfig:{responseMimeType:'application/json',maxOutputTokens:1000}}),signal:AbortSignal.timeout(30000)});
 if(!r.ok){console.error(`AI connectivity check failed (HTTP ${r.status}). Check key permissions, model availability, region eligibility, billing/quota, and network access. Your key has not been printed.`);process.exit(1)}
 const result=await r.json();const text=result.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('');if(JSON.parse(text).ready!==true)throw Error('Invalid response');
 console.log('PASS: Gemini returned the expected response. Your key and selected model worked for this request.');
 console.log('Restart/redeploy the app after changing environment variables, then test the assistant and daily routine in the preview.');
}catch{console.error('AI check timed out or returned an unexpected response. Check connectivity and provider/model configuration. No secret has been printed.');process.exit(1)}
