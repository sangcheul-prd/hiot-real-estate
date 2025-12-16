'use client';

import { useState, useEffect } from 'react';
import { displayApi } from '@/lib/api';
import { Listing } from '@/types';
import { formatPrice, formatArea, formatPropertyType } from '@/lib/utils';
import { getImageUrl } from '@/lib/imageUtils';
import { HomeIcon, EyeIcon } from '@/components/icons/Icons';
import IconButton from '@/components/ui/IconButton';

interface DisplayListing extends Listing {
  displayOrder: number;
  isVisible: boolean;
}

export default function DraggableListings() {
  const [listings, setListings] = useState<DisplayListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedItem, setDraggedItem] = useState<number | null>(null);

  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      setLoading(true);
      const { data } = await displayApi.getListings();
      setListings(data);
    } catch (error) {
      console.error('Failed to fetch display listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedItem(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedItem === null) return;

    const newListings = [...listings];
    const draggedListing = newListings[draggedItem];
    newListings.splice(draggedItem, 1);
    newListings.splice(index, 0, draggedListing);
    setListings(newListings);
    setDraggedItem(index);
  };

  const handleDragEnd = async () => {
    if (draggedItem === null) return;

    try {
      const orders = listings.map((listing, index) => ({
        listingId: listing.id,
        displayOrder: index,
      }));

      await displayApi.reorderListings(orders);
      alert('순서가 저장되었습니다.');
    } catch (error) {
      console.error('Failed to reorder listings:', error);
      alert('순서 저장에 실패했습니다.');
      fetchListings(); // 원래대로 복구
    } finally {
      setDraggedItem(null);
    }
  };

  const handleToggleVisibility = async (listingId: string, isVisible: boolean) => {
    try {
      await displayApi.toggleVisibility(listingId, !isVisible);
      setListings(
        listings.map((l) => (l.id === listingId ? { ...l, isVisible: !isVisible } : l))
      );
    } catch (error) {
      console.error('Failed to toggle visibility:', error);
      alert('가시성 변경에 실패했습니다.');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-xl text-gray-600">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 lg:p-6">
        <div className="mb-6">
          <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">정보 표시 순서 관리</h2>
          <p className="text-sm text-gray-600">
            드래그하여 정보 순서를 변경할 수 있습니다. 변경 후 자동으로 저장됩니다.
          </p>
        </div>

        <div className="space-y-2">
          {listings.map((listing, index) => (
            <div
              key={listing.id}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`
                flex items-center gap-4 p-4 border-2 rounded-xl cursor-move transition-all duration-200
                ${draggedItem === index ? 'border-blue-500 bg-blue-50 shadow-lg scale-[1.02]' : 'border-gray-200 hover:border-blue-300 hover:shadow-md'}
                ${!listing.isVisible ? 'opacity-60' : ''}
                bg-white
              `}
            >
              <div className="flex-shrink-0 text-gray-400">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 8h16M4 16h16"
                  />
                </svg>
              </div>

              <div className="flex-shrink-0">
                {(listing.thumbnailUrl || listing.mediaUrl) ? (
                  <img
                    src={getImageUrl(listing.thumbnailUrl || listing.mediaUrl)}
                    alt={listing.title}
                    className="w-16 h-16 object-cover rounded-lg"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.style.display = 'none';
                      const fallback = target.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div 
                  className={`w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center border border-gray-200 ${(listing.thumbnailUrl || listing.mediaUrl) ? 'hidden' : ''}`}
                >
                  <HomeIcon size="lg" className="text-gray-400" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">{listing.title}</h3>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                  <span>{formatPropertyType(listing.propertyType)}</span>
                  <span>{formatArea(listing.areaSqm)}</span>
                  {listing.transactionType === 'SALE' && listing.salePrice && (
                    <span>{formatPrice(listing.salePrice)}</span>
                  )}
                  {listing.transactionType === 'MONTHLY_RENT' && (
                    <span>
                      {formatPrice(listing.deposit)} / {formatPrice(listing.monthlyRent)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-600">순서: {index + 1}</span>
                <IconButton
                  variant={listing.isVisible ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => handleToggleVisibility(listing.id, listing.isVisible)}
                  title={listing.isVisible ? '숨기기' : '표시하기'}
                  className="flex items-center gap-1"
                >
                  <EyeIcon size="sm" className={listing.isVisible ? '' : 'opacity-50'} />
                  <span className="text-xs">{listing.isVisible ? '표시' : '숨김'}</span>
                </IconButton>
              </div>
            </div>
          ))}

          {listings.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              표시할 정보가 없습니다.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



