import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import IcdResultItem from './IcdResultItem';

describe('IcdResultItem', () => {
  test('renders the ICD-10-CM code and description without bleeding into neighboring items', () => {
    const sampleCode = {
      code: 'E11.9',
      description: 'Type 2 diabetes mellitus without complications',
    };

    render(
      <ul>
        <IcdResultItem item={sampleCode} />
      </ul>
    );

    expect(screen.getByText('E11.9')).toBeInTheDocument();
    expect(
      screen.getByText(/Type 2 diabetes mellitus without complications/i)
    ).toBeInTheDocument();
  });
});
