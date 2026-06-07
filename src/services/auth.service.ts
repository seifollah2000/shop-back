import { UserRepository } from '../repositories/user.repository';
import { generateToken } from '../utils/generate-token';
import { BadRequestError } from '../errors/bad-request.error';
import { UnauthorizedError } from '../errors/unauthorized.error';
import { NotFoundError } from '../errors/not-found.error';
import {
  IUser,
  CreateUserDTO,
  LoginDTO,
  AuthResponse,
  UserResponse,
} from '../interfaces/user.interface';

export class AuthService {
  private readonly userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(data: CreateUserDTO): Promise<AuthResponse> {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new BadRequestError('A user with this email already exists');
    }

    const user = await this.userRepository.createUser(data);

    return {
      user: this.formatUserResponse(user),
      token: generateToken(user._id.toString()),
    };
  }

  async login(data: LoginDTO): Promise<AuthResponse> {
    const user = await this.userRepository.findByEmailWithPassword(data.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await user.matchPassword(data.password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return {
      user: this.formatUserResponse(user),
      token: generateToken(user._id.toString()),
    };
  }

  async getMe(userId: string): Promise<UserResponse> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User');
    }

    return this.formatUserResponse(user);
  }

  private formatUserResponse(user: IUser): UserResponse {
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      isAdmin: user.isAdmin,
      createdAt: user.createdAt,
    };
  }
}
