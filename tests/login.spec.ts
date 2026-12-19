import { test, expect } from '@playwright/test';


test('TC001 - login สำเร็จ แล้วเพิ่มสินค้าลงตะกร้า', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByTestId('title')).toHaveText('Products');
  await expect(page).toHaveURL(/inventory/);

  const backpack = page.getByTestId('inventory-item')
    .filter({ hasText: 'Sauce Labs Backpack' });
  await backpack.getByRole('button', { name: 'Add to cart' }).click();

  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
});

test('TC002 - login สำเร็จ เพิ่มสินค้า 2 ชิ้น ลบ 1 ชิ้น แล้วตรวจตะกร้า', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByTestId('title')).toHaveText('Products');
  await expect(page).toHaveURL(/inventory/);

  const backpack = page.getByTestId('inventory-item')
    .filter({ hasText: 'Sauce Labs Backpack' });
  await backpack.getByRole('button', { name: 'Add to cart' }).click();

  const bikeLight = page.getByTestId('inventory-item')
    .filter({ hasText: 'Sauce Labs Bike Light' });
  await bikeLight.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('2');

  await backpack.getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

  await page.getByTestId('shopping-cart-link').click();
  await expect(page.getByTestId('inventory-item-name'))
    .toHaveText(['Sauce Labs Bike Light']);
});

test('TC003 - login ล้มเหลว เมื่อกรอก password ผิด', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('wrong_password');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByTestId('error')).toHaveText('Epic sadface: Username and password do not match any user in this service');
  await expect(page).not.toHaveURL(/inventory/);
});

test('TC004 - login ล้มเหลว เมื่อไม่กรอก username', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByTestId('error')).toHaveText('Epic sadface: Username is required');
  await expect(page).not.toHaveURL(/inventory/);
});

test('TC005 - login ล้มเหลว เมื่อผู้ใช้ถูก Blocked', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('locked_out_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByTestId('error')).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  await expect(page).not.toHaveURL(/inventory/);
});

test('TC006 - login สำเร็จ และ logout', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page.getByTestId('title')).toHaveText('Products');
  await expect(page).toHaveURL(/inventory/);

  await page.getByRole('button', { name: 'Open Menu' }).click();
  await page.getByRole('link', { name: 'Logout' })
    .or(page.getByRole('button', { name: 'Logout' }))
    .click();
  await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
});

test('TC007 - login สำเร็จ แม้ระบบตอบช้า', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('performance_glitch_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/inventory\.html/, { timeout: 10_000 });
  await expect(page.getByTestId('title')).toHaveText('Products');
  await expect(page.getByTestId('inventory-item')).toHaveCount(6);
});
