import {NextResponse} from 'next/server';
export const dynamic='force-dynamic';
export async function GET(){return NextResponse.json({aiConfigured:!!process.env.GEMINI_API_KEY?.trim(),airProvider:'Open-Meteo / CAMS',airKeyRequired:false,defaultLocation:'Pune, India',autoLocation:false},{headers:{'Cache-Control':'no-store'}})}
