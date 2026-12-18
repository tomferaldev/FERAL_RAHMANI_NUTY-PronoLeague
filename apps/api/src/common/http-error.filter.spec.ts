import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { ArgumentsHost } from '@nestjs/common';
import {
  AUTHENTICATION_REQUIRED_MESSAGE,
  HttpErrorFilter,
  INTERNAL_ERROR_MESSAGE,
  ROUTE_NOT_FOUND_MESSAGE,
} from './http-error.filter.js';

/** Fausse réponse Express : garde le statut, le corps et les en-têtes envoyés. */
function fakeHost(headers: Record<string, string> = {}) {
  const sent: { status?: number; body?: unknown } = {};
  const response = {
    getHeader: (name: string) => headers[name],
    status(code: number) {
      sent.status = code;
      return this;
    },
    json(body: unknown) {
      sent.body = body;
      return this;
    },
  };
  const host = {
    switchToHttp: () => ({ getResponse: () => response }),
  } as unknown as ArgumentsHost;
  return { host, sent };
}

describe('HttpErrorFilter', () => {
  const filter = new HttpErrorFilter();

  it('garde le message français d’une exception HTTP et son code', () => {
    const { host, sent } = fakeHost();
    filter.catch(new BadRequestException('Message déjà en français'), host);
    expect(sent).toEqual({
      status: 400,
      body: {
        statusCode: 400,
        error: 'Bad Request',
        message: 'Message déjà en français',
      },
    });
  });

  it('traduit le 404 de Nest pour une route inconnue', () => {
    const { host, sent } = fakeHost();
    filter.catch(new NotFoundException('Cannot GET /api/x'), host);
    expect(sent.body).toEqual({
      statusCode: 404,
      error: 'Not Found',
      message: ROUTE_NOT_FOUND_MESSAGE,
    });
  });

  it('ne laisse jamais fuir le détail d’une erreur inattendue', () => {
    const { host, sent } = fakeHost();
    filter.catch(new Error('connexion SQLite perdue : /data/secret.db'), host);
    expect(sent).toEqual({
      status: 500,
      body: {
        statusCode: 500,
        error: 'Internal Server Error',
        message: INTERNAL_ERROR_MESSAGE,
      },
    });
  });

  it('remplace le 401 de l’authentification (en-tête WWW-Authenticate) par un message fixe', () => {
    const { host, sent } = fakeHost({
      'WWW-Authenticate': 'Bearer realm="api"',
    });
    filter.catch(new UnauthorizedException('malformed token'), host);
    expect(sent.body).toEqual({
      statusCode: 401,
      error: 'Unauthorized',
      message: AUTHENTICATION_REQUIRED_MESSAGE,
    });
  });

  it('garde le message d’un 401 sans en-tête d’authentification (ex. mauvais mot de passe)', () => {
    const { host, sent } = fakeHost();
    filter.catch(
      new UnauthorizedException('Pseudo ou mot de passe incorrect'),
      host,
    );
    expect(sent.body).toEqual({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Pseudo ou mot de passe incorrect',
    });
  });
});
