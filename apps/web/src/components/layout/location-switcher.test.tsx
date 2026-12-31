import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LEDUC, me, NISKU } from '@/test/fixtures';
import { fakeApi, renderWithQuery } from '@/test/render';
import { LocationSwitcher } from './location-switcher';

describe('LocationSwitcher', () => {
  it('shows a technician with one shop its name, with nothing to switch', () => {
    fakeApi([]);
    renderWithQuery(<LocationSwitcher me={me('TECHNICIAN', [NISKU])} />);
    expect(screen.getByTestId('location-current')).toHaveTextContent('Nisku');
    expect(screen.queryByRole('button', { name: 'Switch location' })).not.toBeInTheDocument();
  });

  it('lets a manager of two shops switch between them, without "All locations"', async () => {
    const calls = fakeApi([
      ['PUT', '/auth/session/location', me('MANAGER', [NISKU, LEDUC], LEDUC.id)],
    ]);
    const { user } = renderWithQuery(<LocationSwitcher me={me('MANAGER', [NISKU, LEDUC])} />);
    expect(screen.getByRole('button', { name: 'Switch location' })).toHaveTextContent('Nisku');

    await user.click(screen.getByRole('button', { name: 'Switch location' }));
    expect(screen.queryByRole('menuitem', { name: /All locations/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: /Leduc/ }));

    await waitFor(() =>
      expect(calls).toContainEqual({
        method: 'PUT',
        path: '/auth/session/location',
        body: { locationId: LEDUC.id },
      }),
    );
  });

  it('lets the owner pick "All locations", sent as no location', async () => {
    const calls = fakeApi([['PUT', '/auth/session/location', me('OWNER', [NISKU, LEDUC], null)]]);
    const { user } = renderWithQuery(<LocationSwitcher me={me('OWNER', [NISKU, LEDUC])} />);

    await user.click(screen.getByRole('button', { name: 'Switch location' }));
    await user.click(screen.getByRole('menuitem', { name: /All locations/ }));

    await waitFor(() =>
      expect(calls).toContainEqual({
        method: 'PUT',
        path: '/auth/session/location',
        body: { locationId: null },
      }),
    );
  });

  it('says so when the switch fails', async () => {
    fakeApi([
      ['PUT', '/auth/session/location', { status: 403, body: { message: 'Not your location' } }],
    ]);
    const { user } = renderWithQuery(<LocationSwitcher me={me('MANAGER', [NISKU, LEDUC])} />);

    await user.click(screen.getByRole('button', { name: 'Switch location' }));
    await user.click(screen.getByRole('menuitem', { name: /Leduc/ }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not switch. Try again.');
  });
});
