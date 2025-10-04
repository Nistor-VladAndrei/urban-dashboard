import { Controller, Get, Inject, Query } from '@nestjs/common';
import { AxiosInstance } from 'axios';

@Controller('temp')
export class TempController {
  constructor(@Inject('PY_CLIENT') private readonly py: AxiosInstance) {}

  @Get()
  async getTemp(
    @Query('bbox') bbox?: string, // minLon,minLat,maxLon,maxLat
    @Query('grid') grid?: string, // e.g. 20
  ) {
    const params: Record<string, string> = {};
    if (bbox) params.bbox = bbox;
    if (grid) params.grid = grid;
    const { data } = await this.py.get('/temp', { params });
    return data; // GeoJSON FeatureCollection of points
  }
}
