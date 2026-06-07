import { IUser } from '../interfaces/user.interface';

declare global {
  namespace Express {
    interface Request {
      user?: Pick<IUser, '_id' | 'name' | 'email' | 'isAdmin'>;
    }
  }
}

export {};
