import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('renders with default classes', () => {
    render(<Skeleton />);

    const skeleton = screen.getByRole('progressbar');
    expect(skeleton).toBeInTheDocument();
  });

  it('has aria-busy attribute for loading state', () => {
    render(<Skeleton />);

    const skeleton = screen.getByRole('progressbar');
    expect(skeleton).toHaveAttribute('aria-busy', 'true');
  });

  it('has aria-label indicating loading', () => {
    render(<Skeleton />);

    const skeleton = screen.getByRole('progressbar');
    expect(skeleton).toHaveAttribute('aria-label', 'Loading');
  });

  it('applies custom className', () => {
    render(<Skeleton className="custom-skeleton" />);

    const skeleton = screen.getByRole('progressbar');
    expect(skeleton).toHaveClass('custom-skeleton');
  });

  it('applies width and height styles', () => {
    render(<Skeleton width={200} height={100} />);

    const skeleton = screen.getByRole('progressbar');
    expect(skeleton).toHaveStyle({ width: '200px', height: '100px' });
  });

  it('renders with rounded class by default', () => {
    render(<Skeleton />);

    const skeleton = screen.getByRole('progressbar');
    expect(skeleton).toHaveClass('rounded');
  });
});
