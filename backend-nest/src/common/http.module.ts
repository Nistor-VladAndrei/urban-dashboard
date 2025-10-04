import { Module } from '@nestjs/common';
import axios from 'axios';

@Module({
  providers: [
    {
      provide: 'PY_CLIENT',
      useFactory: () => {
        const baseURL = process.env.PYTHON_BASE_URL || 'http://localhost:5000';
        return axios.create({ baseURL, timeout: 20000 });
      },
    },
  ],
  exports: ['PY_CLIENT'],
})
export class HttpModule {}
