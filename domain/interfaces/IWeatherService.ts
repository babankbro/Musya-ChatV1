export interface WeatherForecast {
  date: string;
  temp_max: number;
  temp_min: number;
  weather_code: number;
  weather_text: string;
}

export interface WeatherResult {
  province: string;
  district: string;
  subdistrict: string;
  lat: number;
  lon: number;
  forecasts: WeatherForecast[];
}

export interface IWeatherService {
  getForecast(lat: number, lon: number, days: number): Promise<WeatherForecast[]>;
}
