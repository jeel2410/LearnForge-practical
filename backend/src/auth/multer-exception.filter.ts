import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { MulterError } from 'multer';
import { Response } from 'express';

@Catch(MulterError)
export class MulterExceptionFilter implements ExceptionFilter {
  catch(error: MulterError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    if (error.code === 'LIMIT_FILE_SIZE') {
      response.status(413).json({
        statusCode: 413,
        message: 'File too large. Maximum allowed size is 2 MB.',
        error: 'Payload Too Large',
      });
    } else {
      response.status(400).json({
        statusCode: 400,
        message: error.message,
        error: 'Bad Request',
      });
    }
  }
}
