import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { catchError, lastValueFrom, map } from 'rxjs';

@Injectable()
export class RecommendationsService {
  private readonly logger = new Logger(RecommendationsService.name);
  private readonly mlServiceUrl: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.mlServiceUrl = this.configService.get<string>('ML_SERVICE_URL') || 'http://localhost:8000';
  }

  /**
   * Example method to get recommendations for a user.
   */
  async getRecommendationsForUser(userId: string) {
    this.logger.log(`Fetching recommendations for user ${userId} from ML service`);
    
    try {
      const response = await lastValueFrom(
        this.httpService.get(`${this.mlServiceUrl}/recommendations/${userId}`).pipe(
          map((res) => res.data),
          catchError((err) => {
            this.logger.error(`Error fetching recommendations: ${err.message}`);
            throw err;
          }),
        ),
      );
      return response;
    } catch (error) {
      // Graceful fallback if ML service is down
      return { recommendations: [], fallback: true };
    }
  }
}
