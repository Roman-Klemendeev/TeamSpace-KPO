import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');

  // Ждём завершения клиентской гидратации React.
  await expect(page.getByTestId('teamspace-app')).toHaveAttribute(
    'data-hydrated',
    'true',
    { timeout: 15000 }
  );

  // Проверяем, что frontend действительно подключился к backend.
  await expect(page.locator('.live-indicator')).toHaveText(
    'API подключено',
    { timeout: 15000 }
  );
});

test('opens the main page, navigation, profile, feed and communities', async ({ page }) => {
  await expect(page.getByRole('heading', { name: /Команда начинается/ })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Основная навигация' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Лента команды' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Участник команды' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Сообщества' })).toBeVisible();
  const postCount = await page.locator('article.post-card').count();
  expect(postCount).toBeGreaterThanOrEqual(2);
});

test('adapts the workspace for a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  await expect(page.getByRole('navigation', { name: 'Основная навигация' })).toBeVisible();
  await expect(page.locator('.sidebar')).toHaveCSS('display', 'flex');
  await expect(page.getByRole('heading', { name: 'Лента команды' })).toBeVisible();
});

test('creates a post and displays it in the feed', async ({ page }) => {
  const postText = `E2E-публикация TeamSpace ${Date.now()}`;

  await page.getByLabel('Текст публикации').fill(postText);
  await page.getByRole('button', { name: /Опубликовать/ }).click();

  await expect(page.getByRole('status')).toHaveText('Публикация добавлена в ленту.');
  await expect(page.locator('article.post-card').filter({ hasText: postText })).toBeVisible();
});

test('does not send a post shorter than three characters', async ({ page }) => {
  await page.getByLabel('Текст публикации').fill('ab');
  await page.getByRole('button', { name: /Опубликовать/ }).click();

  await expect(page.getByRole('status')).toHaveText('Введите от 3 до 500 символов.');
});

test('toggles a like and can restore the initial state', async ({ page }) => {
  const likeButton = page.locator('article.post-card').first().locator('button.like-button');
  const initialState = await likeButton.getAttribute('aria-pressed');

  expect(initialState).not.toBeNull();
  await likeButton.click();
  await expect(likeButton).toHaveAttribute(
    'aria-pressed',
    initialState === 'true' ? 'false' : 'true'
  );

  await likeButton.click();
  await expect(likeButton).toHaveAttribute('aria-pressed', initialState!);
});

test('joins a community and then leaves it', async ({ page }) => {
  const groupButton = page.locator('button[aria-label*="Обмен опытом"]');
  const initialLabel = await groupButton.getAttribute('aria-label');

  expect(initialLabel).not.toBeNull();
  await groupButton.click();

  const switchedLabel =
    initialLabel!.startsWith('Вступить')
      ? 'Покинуть группу Обмен опытом'
      : 'Вступить в группу Обмен опытом';

  await expect(groupButton).toHaveAttribute('aria-label', switchedLabel);
  await groupButton.click();
  await expect(groupButton).toHaveAttribute('aria-label', initialLabel!);
});
