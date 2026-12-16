// One point's Open-Meteo forecast response for two hours.
export function stubGetGridPointResponse(precipitation: number[], temperature: number[]) {
  return {
    hourly: {
      time: ['2026-12-14T15:00', '2026-12-14T16:00'],
      precipitation,
      temperature_2m: temperature,
    },
  };
}
