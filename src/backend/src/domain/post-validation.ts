export type PostTextValidation =
  | { valid: true; text: string }
  | { valid: false; message: string };

export const MIN_POST_LENGTH = 3;
export const MAX_POST_LENGTH = 500;

/**
 * Normalizes and validates a post body received from the client.
 * The function is pure, which makes boundary cases easy to test.
 */
export function validatePostText(value: unknown): PostTextValidation {
  const text = typeof value === 'string' ? value.trim() : '';

  if (text.length < MIN_POST_LENGTH || text.length > MAX_POST_LENGTH) {
    return {
      valid: false,
      message: `Текст публикации должен содержать от ${MIN_POST_LENGTH} до ${MAX_POST_LENGTH} символов.`,
    };
  }

  return { valid: true, text };
}
