import { IWeatherService, WeatherForecast } from '@/domain/interfaces/IWeatherService';

const WMO_CODES: Record<number, string> = {
  0: 'ท้องฟ้าแจ่มใส', 1: 'ส่วนใหญ่แจ่มใส', 2: 'มีเมฆบางส่วน', 3: 'มีเมฆมาก',
  45: 'มีหมอก', 48: 'มีหมอกน้ำแข็ง',
  51: 'ฝนปรอยเล็กน้อย', 53: 'ฝนปรอยปานกลาง', 55: 'ฝนปรอยหนัก',
  61: 'ฝนเล็กน้อย', 63: 'ฝนปานกลาง', 65: 'ฝนหนัก',
  71: 'หิมะเล็กน้อย', 73: 'หิมะปานกลาง', 75: 'หิมะหนัก',
  80: 'ฝนตกเป็นช่วงๆ เล็กน้อย', 81: 'ฝนตกเป็นช่วงๆ ปานกลาง', 82: 'ฝนตกเป็นช่วงๆ หนัก',
  95: 'พายุฝนฟ้าคะนอง', 96: 'พายุฝนฟ้าคะนองกับลูกเห็บ', 99: 'พายุฝนฟ้าคะนองรุนแรง',
};

export class OpenMeteoAdapter implements IWeatherService {
  async getForecast(lat: number, lon: number, days: number): Promise<WeatherForecast[]> {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&forecast_days=${days}&timezone=Asia%2FBangkok`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo error: ${res.status}`);
    const data = await res.json() as {
      daily: {
        time: string[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        weathercode: number[];
      };
    };
    return data.daily.time.map((date, i) => ({
      date,
      temp_max: data.daily.temperature_2m_max[i],
      temp_min: data.daily.temperature_2m_min[i],
      weather_code: data.daily.weathercode[i],
      weather_text: WMO_CODES[data.daily.weathercode[i]] || 'ไม่ทราบสภาพอากาศ',
    }));
  }
}
