import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ProductCard } from './ProductCard';

describe('ProductCard', () => {
  it('shows bilingual product name, price and availability', () => {
    render(<MemoryRouter><ProductCard product={{ id: 1, slug: 'canvas-tote', name: { en: 'Canvas Tote', ar: 'حقيبة قماش' }, price: '12.50', stock: 2, track_inventory: true, images: [] }} currency="USD"/></MemoryRouter>);

    expect(screen.getAllByRole('link', { name: 'Canvas Tote' })[0]).toHaveAttribute('href', '/products/canvas-tote');
    expect(screen.getByText(/12\.50/)).toBeInTheDocument();
    expect(screen.queryByText('Out of stock')).not.toBeInTheDocument();
  });
});
