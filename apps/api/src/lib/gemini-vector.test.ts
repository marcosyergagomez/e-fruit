import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { toPgVectorLiteral } from './gemini.js';

describe('toPgVectorLiteral', () => {
  it('formats floats for pgvector', () => {
    assert.equal(toPgVectorLiteral([0.1, -0.2, 0.3]), '[0.1,-0.2,0.3]');
  });
});
