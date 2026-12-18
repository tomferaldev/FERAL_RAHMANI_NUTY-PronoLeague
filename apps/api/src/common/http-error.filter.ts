import { STATUS_CODES } from 'node:http';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

export const AUTHENTICATION_REQUIRED_MESSAGE = 'Authentification requise';
export const ROUTE_NOT_FOUND_MESSAGE = 'Route introuvable';
export const INVALID_JSON_MESSAGE =
  'Le corps de la requête n’est pas un JSON valide';
export const INTERNAL_ERROR_MESSAGE = 'Erreur interne du serveur';

/** Forme unique de toutes les erreurs de l'API. */
export interface ErrorBody {
  statusCode: number;
  error: string;
  message: string;
}

const NEST_NOT_FOUND_PREFIX = 'Cannot ';
const WWW_AUTHENTICATE = 'WWW-Authenticate';
const NON_JSON_SYNTAX_ERROR = 'entity.parse.failed';

/**
 * Filtre global : ramène toute erreur à `{ statusCode, error, message }`, en français.
 * - 401 venant de l'authentification (@nestjs/authentication, reconnaissable à l'en-tête
 *   WWW-Authenticate) : message fixe ; la raison technique (jeton mal formé, expiré…)
 *   reste dans les journaux, pas dans la réponse.
 * - 404 de Nest pour une route inconnue, JSON mal formé : messages français.
 * - Erreur inattendue : 500 générique, détail seulement dans les journaux.
 * Les messages des exceptions déjà en français (ex. « Ce pseudo est déjà pris ») sont conservés.
 */
@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger('HttpError');

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const body = this.toBody(exception, response);
    response.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown, response: Response): ErrorBody {
    if (exception instanceof HttpException) {
      return this.fromHttpException(exception, response);
    }
    this.logger.error('Erreur inattendue', exception as Error);
    return this.bodyOf(500, INTERNAL_ERROR_MESSAGE);
  }

  private fromHttpException(
    exception: HttpException,
    response: Response,
  ): ErrorBody {
    const status = exception.getStatus();
    // Le 401 de @nestjs/authentication porte toujours un en-tête WWW-Authenticate ; celui de la connexion, non.
    if (status === 401 && response.getHeader(WWW_AUTHENTICATE) !== undefined) {
      this.logger.debug(`Authentification refusée : ${exception.message}`);
      return this.bodyOf(status, AUTHENTICATION_REQUIRED_MESSAGE);
    }
    const message = messageOf(exception);
    if (status === 404 && message.startsWith(NEST_NOT_FOUND_PREFIX)) {
      return this.bodyOf(status, ROUTE_NOT_FOUND_MESSAGE);
    }
    if (isJsonParseError(exception.cause)) {
      return this.bodyOf(status, INVALID_JSON_MESSAGE);
    }
    return this.bodyOf(status, message);
  }

  private bodyOf(statusCode: number, message: string): ErrorBody {
    return {
      statusCode,
      error: STATUS_CODES[statusCode] ?? 'Error',
      message,
    };
  }
}

/** Nest renvoie `message` en texte, ou en tableau pour les erreurs de validation (une par règle). */
function messageOf(exception: HttpException): string {
  const response = exception.getResponse();
  if (typeof response === 'string') {
    return response;
  }
  const { message } = response as { message?: string | string[] };
  if (Array.isArray(message)) {
    return message.map(withFinalPeriod).join(' ');
  }
  return message ?? exception.message;
}

function withFinalPeriod(sentence: string): string {
  return /[.!?]$/.test(sentence) ? sentence : `${sentence}.`;
}

function isJsonParseError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    (error as { type?: unknown }).type === NON_JSON_SYNTAX_ERROR
  );
}
