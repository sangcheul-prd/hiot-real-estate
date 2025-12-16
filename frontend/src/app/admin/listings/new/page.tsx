'use client';

import { listingsApi } from '@/lib/api';
import ListingForm from '@/components/admin/ListingForm';

export default function NewListingPage() {
  const handleSubmit = async (data: any) => {
    await listingsApi.create(data);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">새 정보 등록</h1>
        <p className="text-gray-600 mt-2">새로운 정보를 입력하세요</p>
      </div>

      <ListingForm onSubmit={handleSubmit} />
    </div>
  );
}
