import dotenv from 'dotenv';

dotenv.config();

class AppConfig {
  public readonly port: number;
  public readonly mongoUri: string;
  public readonly jwtSecret: string;
  public readonly jwtExpiresIn: string;
  public readonly nodeEnv: string;
  public readonly bcryptSaltRounds: number;
  public readonly corsOrigin: string;
  public readonly isProduction: boolean;
  public readonly isDevelopment: boolean;

  constructor() {
    this.port = this.getEnvNumber('PORT', 5000);
    this.mongoUri = this.getEnvString('MONGO_URI', 'mongodb://localhost:27017/policeshop');
    this.jwtSecret = this.getEnvString('JWT_SECRET', 'fallback_secret_change_me');
    this.jwtExpiresIn = this.getEnvString('JWT_EXPIRES_IN', '30d');
    this.nodeEnv = this.getEnvString('NODE_ENV', 'development');
    this.bcryptSaltRounds = this.getEnvNumber('BCRYPT_SALT_ROUNDS', 12);
    this.corsOrigin = this.getEnvString('CORS_ORIGIN', '*');
    this.isProduction = this.nodeEnv === 'production';
    this.isDevelopment = this.nodeEnv === 'development';

    this.validate();
  }

  private getEnvString(key: string, defaultValue: string): string {
    return process.env[key] || defaultValue;
  }

  private getEnvNumber(key: string, defaultValue: number): number {
    const value = process.env[key];
    if (value === undefined) return defaultValue;
    const parsed = Number(value);
    if (Number.isNaN(parsed)) {
      throw new Error(`Environment variable ${key} must be a number`);
    }
    return parsed;
  }

  private validate(): void {
    if (!this.jwtSecret || this.jwtSecret === 'fallback_secret_change_me') {
      throw new Error('JWT_SECRET environment variable is required and must be secure');
    }
    if (!this.mongoUri) {
      throw new Error('MONGO_URI environment variable is required');
    }
    if (this.bcryptSaltRounds < 4 || this.bcryptSaltRounds > 20) {
      throw new Error('BCRYPT_SALT_ROUNDS must be between 4 and 20');
    }
  }
}

export const config = new AppConfig();
