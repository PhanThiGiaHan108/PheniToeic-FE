import * as React from 'react';
import { ProfileSettings } from '@/features/auth/components/profile-settings';

export default function ProfilePage() {
  return (
    <React.Suspense
      fallback={
        <div className="py-16 text-center text-sm text-slate-500">
          Đang tải hồ sơ học tập...
        </div>
      }
    >
      <ProfileSettings />
    </React.Suspense>
  );
}
