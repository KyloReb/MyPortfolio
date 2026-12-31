import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

class MockIntersectionObserver {
  constructor(callback) {
    this.callback = callback;
  }

  observe(target) {
    this.callback([{ isIntersecting: true, target }], this);
  }

  unobserve() {}
  disconnect() {}
}

beforeEach(() => {
  global.IntersectionObserver = MockIntersectionObserver;
  window.HTMLMediaElement.prototype.play = jest.fn(() => Promise.resolve());
  window.HTMLMediaElement.prototype.pause = jest.fn();
  window.localStorage.clear();
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ contributions: [], total: { lastYear: 0 } }),
    })
  );
  window.matchMedia = window.matchMedia || (() => ({
    matches: false,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders portfolio landmarks and hero heading', async () => {
  render(<App />);

  expect(screen.getByRole('heading', { level: 1, name: /David Rebancos II/i })).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Skip to main content/i })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { level: 2, name: /Technical Skills/i }, { timeout: 3000 })).toBeInTheDocument();

  await waitFor(() => expect(global.fetch).toHaveBeenCalled(), { timeout: 3000 });
});
