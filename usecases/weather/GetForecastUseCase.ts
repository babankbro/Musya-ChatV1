import { IWeatherService } from '@/domain/interfaces/IWeatherService';

export class GetForecastUseCase {
  constructor(private weatherService: IWeatherService) {}

  async execute(lat: number, lon: number, days: number) {
    return this.weatherService.getForecast(lat, lon, Math.min(days, 14));
  }
}
