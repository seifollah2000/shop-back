import { Response } from 'express';
import { PaginationInfo } from '../types';

export class ApiResponse<T = unknown> {
  public readonly success: boolean;
  public readonly data?: T;
  public readonly message?: string;
  public readonly pagination?: PaginationInfo;

  private constructor(
    success: boolean,
    data?: T,
    message?: string,
    pagination?: PaginationInfo,
  ) {
    this.success = success;
    this.data = data;
    this.message = message;
    this.pagination = pagination;
  }

  static success<T>(data: T, message?: string): ApiResponse<T> {
    return new ApiResponse(true, data, message);
  }

  static paginated<T>(data: T, pagination: PaginationInfo): ApiResponse<T> {
    return new ApiResponse(true, data, undefined, pagination);
  }

  static message(message: string): ApiResponse<undefined> {
    return new ApiResponse(true, undefined, message);
  }

  static error(message: string): ApiResponse<null> {
    return new ApiResponse(false, null, message);
  }

  send(res: Response, statusCode = 200): void {
    res.status(statusCode).json(this);
  }
}

export const sendSuccess = <T>(res: Response, data: T, statusCode = 200): void => {
  ApiResponse.success(data).send(res, statusCode);
};

export const sendPaginated = <T>(
  res: Response,
  data: T,
  pagination: PaginationInfo,
): void => {
  ApiResponse.paginated(data, pagination).send(res);
};

export const sendMessage = (res: Response, message: string, statusCode = 200): void => {
  ApiResponse.message(message).send(res, statusCode);
};
