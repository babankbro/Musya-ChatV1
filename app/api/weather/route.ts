import { NextRequest, NextResponse } from 'next/server';
import { getContainer } from '@/infrastructure/di/container';

const PROVINCES: Record<string, { lat: number; lon: number; districts: Record<string, { lat: number; lon: number }> }> = {
  'กรุงเทพมหานคร': { lat: 13.7563, lon: 100.5018, districts: { 'พระนคร': { lat: 13.7563, lon: 100.5018 }, 'ดอนเมือง': { lat: 13.9125, lon: 100.6077 } } },
  'เชียงใหม่': { lat: 18.7883, lon: 98.9853, districts: { 'เมืองเชียงใหม่': { lat: 18.7883, lon: 98.9853 }, 'แม่ริม': { lat: 18.9183, lon: 98.9633 } } },
  'ขอนแก่น': { lat: 16.4419, lon: 102.8360, districts: { 'เมืองขอนแก่น': { lat: 16.4419, lon: 102.8360 } } },
  'สงขลา': { lat: 7.1897, lon: 100.5953, districts: { 'เมืองสงขลา': { lat: 7.1897, lon: 100.5953 }, 'หาดใหญ่': { lat: 7.0086, lon: 100.4747 } } },
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const province = searchParams.get('province') || 'กรุงเทพมหานคร';
    const district = searchParams.get('district') || undefined;
    const days = Math.min(parseInt(searchParams.get('days') || '7'), 14);

    const provinceData = PROVINCES[province] || PROVINCES['กรุงเทพมหานคร'];
    let lat = provinceData.lat;
    let lon = provinceData.lon;
    if (district && provinceData.districts[district]) {
      lat = provinceData.districts[district].lat;
      lon = provinceData.districts[district].lon;
    }

    const { getForecastUseCase } = getContainer();
    const forecasts = await getForecastUseCase.execute(lat, lon, days);
    return NextResponse.json({ province, district, lat, lon, forecasts });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
}
