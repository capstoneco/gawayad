import { resolve } from 'path';

test('resolves shared library aliases', () => {
  expect(require.resolve('@gawa-yad/gawa-yad/domain')).toBe(
    resolve(__dirname, '../../../../libs/gawa-yad/domain/src/index.ts'),
  );
  expect(require.resolve('@gawa-yad/gawa-yad/data-access')).toBe(
    resolve(__dirname, '../../../../libs/gawa-yad/data-access/src/index.ts'),
  );
  expect(require.resolve('@gawa-yad/gawa-yad/ui')).toBe(
    resolve(__dirname, '../../../../libs/gawa-yad/ui/src/index.ts'),
  );
});
