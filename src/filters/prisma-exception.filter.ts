// src/filters/prisma-exception.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Request, Response } from "express";

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);

  catch(
    exception: Prisma.PrismaClientKnownRequestError,
    host: ArgumentsHost,
  ) {
    const ctx      = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request  = ctx.getRequest<Request>();

    let status  = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Database error occurred";

    // ✅ map Prisma error codes to meaningful messages
    switch (exception.code) {
      case "P2002":
        // unique constraint violation
        status  = HttpStatus.CONFLICT;
        const fields = (exception.meta?.target as string[])?.join(", ");
        message = `${fields || "Field"} already exists`;
        break;

      case "P2025":
        // record not found
        status  = HttpStatus.NOT_FOUND;
        message = "Record not found";
        break;

      case "P2003":
        // foreign key constraint failed
        status  = HttpStatus.BAD_REQUEST;
        message = "Related record not found";
        break;

      case "P2014":
        // relation violation
        status  = HttpStatus.BAD_REQUEST;
        message = "Invalid relation";
        break;

      case "P2021":
        // table not found
        status  = HttpStatus.INTERNAL_SERVER_ERROR;
        message = "Database table not found — run migrations";
        break;

      case "P2024":
        // connection timeout
        status  = HttpStatus.SERVICE_UNAVAILABLE;
        message = "Database connection timeout";
        break;

      default:
        this.logger.error(
          `Unhandled Prisma error ${exception.code}: ${exception.message}`,
        );
    }

    const errorResponse = {
      success:    false,
      statusCode: status,
      timestamp:  new Date().toISOString(),
      path:       request.url,
      method:     request.method,
      message,
      prismaCode: exception.code,
    };

    this.logger.warn(
      `Prisma ${exception.code} on ${request.method} ${request.url}: ${message}`,
    );

    response.status(status).json(errorResponse);
  }
}