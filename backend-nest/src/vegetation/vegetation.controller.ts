import { Controller, Get, Inject, Query } from '@nestjs/common';
import { AxiosInstance } from 'axios';

@Controller('vegetation')
export class VegetationController {
  constructor(@Inject('PY_CLIENT') private readonly py: AxiosInstance) {}

  @Get()
  async getVeg(@Query('city') city = 'Bucharest') {
    const { data } = await this.py.get('/vegetation', { params: { city } });
    return data; // GeoJSON polygons
  }
}
