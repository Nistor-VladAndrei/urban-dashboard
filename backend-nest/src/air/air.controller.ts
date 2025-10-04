import { Controller, Get, Inject, Query } from '@nestjs/common';
import { AxiosInstance } from 'axios';

@Controller('air')
export class AirController {
  constructor(@Inject('PY_CLIENT') private readonly py: AxiosInstance) {}

  @Get()
  async getAir(@Query('city') city = 'Bucharest') {
    const { data } = await this.py.get('/air', { params: { city } });
    return data; // GeoJSON
  }
}