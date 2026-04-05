import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/app/utils/middleware';
import { getContainer } from '@/infrastructure/di/container';

export const POST = withAdminAuth(async (req: NextRequest) => {
  try {
    const { lat, lon, days } = await req.json();
    const { getForecastUseCase, aiService } = getContainer();
    const forecasts = await getForecastUseCase.execute(lat, lon, days || 7);
    const tableText = forecasts.map(f => `${f.date}: สูง ${f.temp_max}°C ต่ำ ${f.temp_min}°C ${f.weather_text}`).join('\n');
    const reply = await aiService.summarize(
      'สรุปพยากรณ์อากาศต่อไปนี้เป็นภาษาไทย อธิบายแนวโน้มและให้คำแนะนำ:',
      tableText
    );
    return NextResponse.json({ lat, lon, days, summary: tableText, table: forecasts, reply });
  } catch {
    return NextResponse.json({ message: 'เกิดข้อผิดพลาด' }, { status: 500 });
  }
});
