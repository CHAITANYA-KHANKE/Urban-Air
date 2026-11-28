import {NextRequest,NextResponse} from 'next/server';
import {getAir} from '../../../lib/air';
export async function GET(req:NextRequest){
 const lat=Number(req.nextUrl.searchParams.get('lat')),lon=Number(req.nextUrl.searchParams.get('lon'));
 if(!req.nextUrl.searchParams.has('lat')||!req.nextUrl.searchParams.has('lon')||!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return NextResponse.json({error:'Valid coordinates required'},{status:400});
 try{return NextResponse.json(await getAir(lat,lon))}catch{return NextResponse.json({status:'unavailable',error:'Air-quality data is temporarily unavailable. Please retry. No replacement readings are being shown.'},{status:503})}
}
