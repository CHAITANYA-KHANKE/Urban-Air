import {z} from 'zod';
const reading=z.number().finite().nonnegative().nullable();
const schema=z.object({current:z.object({time:z.string(),us_aqi:reading,pm2_5:reading,pm10:reading,nitrogen_dioxide:reading,ozone:reading}),hourly:z.object({time:z.array(z.string()).max(1000),us_aqi:z.array(reading).max(1000)})});
export function normalizeAir(raw:unknown,now=Date.now()){
 const d=schema.parse(raw);const validDate=(s:string)=>{if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/.test(s))throw Error('Invalid timestamp');const ms=new Date(s+'Z').getTime();if(!Number.isFinite(ms))throw Error('Invalid timestamp');return ms};
 const at=validDate(d.current.time);if(at>now+3600000)throw Error('Future timestamp');if(d.hourly.time.length!==d.hourly.us_aqi.length)throw Error('Malformed hourly data');
 const all=d.hourly.time.map((t,i)=>({time:new Date(validDate(t)).toISOString(),value:d.hourly.us_aqi[i]}));
 for(let i=1;i<all.length;i++)if(all[i].time<=all[i-1].time)throw Error('Unsorted hourly data');
 const hours=all.filter(p=>new Date(p.time).getTime()>=now-3600000).slice(0,24);
 return {status:d.current.us_aqi===null?'unavailable':now-at>3*3600000?'stale':'modelled',source:'Open-Meteo · CAMS',standard:'US AQI',observedAt:new Date(at).toISOString(),fetchedAt:new Date(now).toISOString(),value:d.current.us_aqi,pollutants:{pm25:d.current.pm2_5,pm10:d.current.pm10,no2:d.current.nitrogen_dioxide,o3:d.current.ozone},hours,attribution:'Copernicus Atmosphere Monitoring Service (CAMS), distributed by Open-Meteo. Model-based regional estimate, not a local sensor measurement.'};
}
export async function getAir(lat:number,lon:number){
 const url=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone&hourly=us_aqi&forecast_days=2&timezone=GMT`;
 const r=await fetch(url,{signal:AbortSignal.timeout(12000),next:{revalidate:600}});if(!r.ok)throw Error('Provider unavailable');return normalizeAir(await r.json());
}
