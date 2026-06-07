import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/generate-token';
import { UnauthorizedError } from '../errors/unauthorized.error';
import { ForbiddenError } from '../errors/forbidden.error';
import { UserRepository } from '../repositories/user.repository';

const userRepository = new UserRepository();

export const protect = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    let token: string | undefined;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      throw new UnauthorizedError('Not authorized, no token provided');
    }

    const decoded = verifyToken(token);
    const user = await userRepository.findById(decoded.id);

    if (!user) {
      throw new UnauthorizedError('User belonging to this token no longer exists');
    }

    req.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
    };

    next();
  } catch (error) {
    if (error instanceof UnauthorizedError || error instanceof ForbiddenError) {
      return next(error);
    }
    next(new UnauthorizedError('Not authorized, token failed'));
  }
};

export const admin = (_req: Request, _res: Response, next: NextFunction): void => {
  if (_req.user && _req.user.isAdmin) {
    return next();
  }
  next(new ForbiddenError('Not authorized as an admin'));
};
