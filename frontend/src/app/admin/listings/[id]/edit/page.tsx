'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { listingsApi } from '@/lib/api';
import { Listing } from '@/types';
import ListingForm from '@/components/admin/ListingForm';

export default function EditListingPage() {
  const params = useParams();
  const id = params.id as string;

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const { data } = await listingsApi.getById(id);
        setListing(data);
      } catch (error) {
        console.error('Failed to fetch listing:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  const handleSubmit = async (data: any) => {
    await listingsApi.update(id, data);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">정보를 찾을 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">정보 수정</h1>
        <p className="text-gray-600 mt-2">정보를 수정하세요</p>
      </div>

      <ListingForm listing={listing} onSubmit={handleSubmit} />
    </div>
  );
}
