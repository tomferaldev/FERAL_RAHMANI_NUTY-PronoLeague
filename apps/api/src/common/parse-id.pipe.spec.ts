import { BadRequestException } from '@nestjs/common';
import { MAX_ID, ParseIdPipe } from './parse-id.pipe.js';

describe('ParseIdPipe', () => {
  const pipe = new ParseIdPipe();

  it.each([
    ['1', 1],
    ['42', 42],
    [String(MAX_ID), MAX_ID],
  ])('accepte l’identifiant %s', (value, expected) => {
    expect(pipe.transform(value)).toBe(expected);
  });

  it.each([
    ['abc'],
    ['1.5'],
    ['-1'],
    ['0'],
    ['+3'],
    ['2 '],
    [''],
    ['1e3'],
    [String(MAX_ID + 1)],
    ['99999999999'],
    ['9'.repeat(400)],
  ])('refuse « %s » avec 400 et un message en français', (value) => {
    expect(() => pipe.transform(value)).toThrow(BadRequestException);
    expect(() => pipe.transform(value)).toThrow(
      'Identifiant invalide : un entier positif est attendu',
    );
  });
});
