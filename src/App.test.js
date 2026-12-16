import { render, screen } from '@testing-library/react';
import App from './App';

test('renders Zainussunna academy homepage', () => {
  render(<App />);
  const titleElements = screen.getAllByText(/Zainussunna/i);
  expect(titleElements.length).toBeGreaterThan(0);
});
