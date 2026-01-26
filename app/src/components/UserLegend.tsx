'use client';

import { User } from '@/types';

interface UserLegendProps {
  users: User[];
}

export default function UserLegend({ users }: UserLegendProps) {
  return (
    <div className="bg-white border-t border-gray-200 px-4 py-3">
      <h3 className="text-sm font-medium text-gray-700 mb-2">参加者</h3>
      <div className="flex flex-wrap gap-3">
        {users.map((user) => (
          <div key={user.id} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: user.color }}
            />
            <span className="text-sm text-gray-600">{user.displayName}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-100">
        <div className="w-3 h-3 rounded bg-green-200" />
        <span className="text-xs text-gray-500">全員が空いている時間</span>
      </div>
    </div>
  );
}
