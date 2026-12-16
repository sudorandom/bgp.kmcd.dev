import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('bgp.kmcd.dev App', () => {
  it('renders brand header and links to livemap.kmcd.dev without video iframes', () => {
    const { container } = render(<App />);

    expect(screen.getByText('bgp.kmcd.dev')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /How the Internet Routes Traffic/i })).toBeInTheDocument();
    expect(container.querySelector('iframe')).toBeNull();

    const previewLink = screen.getByRole('link', { name: /Open livemap\.kmcd\.dev/i });
    expect(previewLink).toHaveAttribute('href', 'https://livemap.kmcd.dev/');
    expect(previewLink.querySelector('img')).toHaveAttribute('src', '/screenshots/live-pulses.jpg');
  });

  it('covers all livemap.kmcd.dev panel topics and keeps the client-side RPKI probe', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /BGP State Breakdown/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Active Disruptions & BGP Alerts/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Flappiest Networks & Link Flaps/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Regional Volatility/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /RPKI Route Security/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /IPv6 Adoption/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Internet Backbone, Peering & IXPs/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Run RPKI Probe/i })).toBeInTheDocument();
  });

  it('switches themes between dark and light mode', () => {
    document.documentElement.setAttribute('data-theme', 'dark');
    render(<App />);

    const toggle = screen.getByRole('button', { name: /Switch to Light Mode/i });
    fireEvent.click(toggle);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    const backToDark = screen.getByRole('button', { name: /Switch to Dark Mode/i });
    fireEvent.click(backToDark);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('updates interactive BGP visualizations on user input', () => {
    render(<App />);

    // Message Anatomy tab switching
    const withdrawTab = screen.getByRole('tab', { name: /UPDATE \(Withdraw\)/i });
    fireEvent.click(withdrawTab);
    expect(screen.getByText(/WITHDRAWN ROUTES/i)).toBeInTheDocument();

    // Flap Damping simulator
    const injectBtn = screen.getByRole('button', { name: /Inject Link Flap/i });
    fireEvent.click(injectBtn);
    expect(screen.getByText(/FLAPS: 4/i)).toBeInTheDocument();

    // Security simulator
    const hijackBtn = screen.getByRole('button', { name: /Announce Rogue \/24/i });
    fireEvent.click(hijackBtn);
    expect(screen.getByText(/TRAFFIC HIJACKED BY AS666/i)).toBeInTheDocument();
  });
});
