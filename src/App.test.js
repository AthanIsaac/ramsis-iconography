import { act, render, screen } from '@testing-library/react';
import App from './App';

// Plain functions, not jest.fn(): CRA resets jest mocks before every test.
beforeAll(() => {
  // jsdom lacks all of these
  global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  global.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({ images: [], projects: [] }) });
  window.scrollTo = () => {};
  window.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
});

test('renders the site header and navigation', async () => {
  await act(async () => { render(<App />); });
  expect(screen.getByRole('heading', { name: /ramsis iconography/i, level: 1 })).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /gallery/i }).length).toBeGreaterThan(0);
});
