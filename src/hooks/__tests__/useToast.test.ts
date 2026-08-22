import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useToast } from '../useToast';
import { useToastStore } from '../../store/toastStore';

describe('useToast', () => {
  beforeEach(() => {
    useToastStore.setState({ toasts: [] });
    vi.useFakeTimers();
  });

  it('starts with no toasts', () => {
    const { result } = renderHook(() => useToast());
    expect(result.current.toasts).toHaveLength(0);
  });

  it('adds a toast with the given message and variant', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.showToast('Task updated', 'success');
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0]).toMatchObject({
      message: 'Task updated',
      variant: 'success',
    });
  });

  it('defaults to the "info" variant when none is provided', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.showToast('Just so you know');
    });

    expect(result.current.toasts[0].variant).toBe('info');
  });

  it('auto-dismisses a toast after the timeout elapses', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.showToast('Will vanish');
    });
    expect(result.current.toasts).toHaveLength(1);

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(result.current.toasts).toHaveLength(0);
  });

  it('dismissToast removes a toast immediately by id', () => {
    const { result } = renderHook(() => useToast());

    let id!: number;
    act(() => {
      id = result.current.showToast('Dismiss me');
    });
    expect(result.current.toasts).toHaveLength(1);

    act(() => {
      result.current.dismissToast(id);
    });
    expect(result.current.toasts).toHaveLength(0);
  });
});