import { useState } from 'react';
import Card from '../../components/common/Card.jsx';
import InputField from '../../components/common/InputField.jsx';
import Button from '../../components/common/Button.jsx';
import ErrorBanner from '../../components/common/ErrorBanner.jsx';
import useAuth from '../../hooks/useAuth.js';
import { authApi } from '../../api/authApi.js';
import { formatDate, getInitials } from '../../utils/formatDate.js';

export default function MemberProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim() || name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setError('Please provide a valid phone number.');
      return;
    }

    setSaving(true);
    try {
      await authApi.updateProfile({ name: name.trim(), phone: phone.trim() });
      await refreshUser();
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-2xl">
      <header className="flex items-center gap-4 pb-6 border-b border-outline">
        <div className="w-14 h-14 rounded-full bg-primary-container text-primary border border-outline flex items-center justify-center font-headline text-title-lg shrink-0">
          {getInitials(user?.name)}
        </div>
        <div className="flex flex-col gap-1">
          <span className="font-body text-label-md text-primary uppercase">
            Member ID • {user?.memberCode}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            My Profile
          </h1>
        </div>
      </header>

      <Card className="flex flex-col gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-outline pb-5">
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-md text-on-surface-variant uppercase">
              Email Address
            </span>
            <span className="font-body text-body-md text-on-surface">
              {user?.email}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-body text-label-md text-on-surface-variant uppercase">
              Member Since
            </span>
            <span className="font-body text-body-md text-on-surface tabular-nums">
              {formatDate(user?.createdAt)}
            </span>
          </div>
        </div>

        <ErrorBanner message={error} />

        {success && (
          <div
            role="status"
            className="bg-success-container border border-success rounded-md p-3 text-on-success-container font-body text-body-md"
          >
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <InputField
            id="profile-name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <InputField
            id="profile-phone"
            label="Phone Number"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="pt-2">
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
