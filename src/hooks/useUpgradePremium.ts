import { useCallback, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';

function mapUpgradeError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid')) return 'Invalid book code. Please check and try again.';
  if (lower.includes('already used') || lower.includes('blocked'))
    return 'This book code has already been used or is no longer available.';
  if (lower.includes('expired')) return 'This book code has expired.';
  if (lower.includes('already a premium')) return 'You already have premium membership.';
  return message || 'Failed to upgrade. Please try again.';
}

export function useUpgradePremium() {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const openModal = useCallback(() => {
    setError('');
    setSuccess(false);
    setVisible(true);
  }, []);

  const closeModal = useCallback(() => {
    if (loading) return;
    setVisible(false);
    setError('');
    setSuccess(false);
  }, [loading]);

  const submitBookCode = useCallback(async (rawCode: string) => {
    const bookCode = rawCode.trim().toUpperCase();
    if (bookCode.length !== 12) {
      setError('Book code must be 12 characters.');
      return false;
    }
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<{ success: boolean; membershipType: string }>(
        '/membership/upgrade',
        { method: 'POST', body: { bookCode } },
      );
      if (res.status === 'success') {
        await useAuthStore.getState().updateMembership('premium', 'manual_upgrade');
        setSuccess(true);
        setTimeout(() => closeModal(), 1500);
        return true;
      }
      const apiError = res.errors;
      if (typeof apiError === 'string') setError(apiError);
      else setError(mapUpgradeError(res.message));
      return false;
    } catch {
      setError('Something went wrong. Please try again.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [closeModal]);

  return { visible, loading, error, success, openModal, closeModal, submitBookCode };
}
