import {
  MAX_POST_LENGTH,
  MIN_POST_LENGTH,
  validatePostText,
} from '../../src/backend/src/domain/post-validation';

describe('validatePostText', () => {
  it('trims leading and trailing whitespace', () => {
    expect(validatePostText('  hello  ')).toEqual({ valid: true, text: 'hello' });
  });

  it('accepts the minimum allowed length', () => {
    expect(validatePostText('abc')).toEqual({ valid: true, text: 'abc' });
  });

  it('rejects text shorter than the minimum', () => {
    const result = validatePostText('ab');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.message).toContain(`${MIN_POST_LENGTH}`);
  });

  it('rejects text consisting only of whitespace', () => {
    expect(validatePostText('   ').valid).toBe(false);
  });

  it('accepts the maximum allowed length', () => {
    const text = 'a'.repeat(MAX_POST_LENGTH);
    expect(validatePostText(text)).toEqual({ valid: true, text });
  });

  it('rejects text longer than the maximum', () => {
    expect(validatePostText('a'.repeat(MAX_POST_LENGTH + 1)).valid).toBe(false);
  });

  it.each([undefined, null, 42, {}, ['text']])(
    'rejects a non-string value: %p',
    (value) => {
      expect(validatePostText(value).valid).toBe(false);
    }
  );
});
