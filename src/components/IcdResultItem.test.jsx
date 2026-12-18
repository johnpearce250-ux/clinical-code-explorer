import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import IcdResultItem from './IcdResultItem';

afterEach(() => {
    cleanup();
});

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

  test('renders safely when description is missing', () => {
    const incompleteCode = {
      code: 'R69',
      // description intentionally omitted
    };

    render(
      <ul>
        <IcdResultItem item={incompleteCode} />
      </ul>
    );

    expect(screen.getByText('R69')).toBeInTheDocument();
    expect(screen.queryByText(/undefined/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/null/i)).not.toBeInTheDocument();
    expect(screen.getByText(/No description available/i)).toBeInTheDocument();
  });

  test('renders safely when description is an empty string', () => {
    const emptyDescCode = {
      code: 'Z00.00',
      description: '',
    };

    render(
      <ul>
        <IcdResultItem item={emptyDescCode} />
      </ul>
    );

    expect(screen.getByText('Z00.00')).toBeInTheDocument();
    expect(screen.queryByText(/undefined/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/null/i)).not.toBeInTheDocument();
    expect(screen.getByText(/No description available/i)).toBeInTheDocument();
    expect(screen.getByText(/category:\s*uncategorized/i)).toBeInTheDocument();
  });

