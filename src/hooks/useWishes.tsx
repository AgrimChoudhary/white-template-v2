import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { usePlatform } from '@/context/PlatformContext';
import { useGuest } from '@/context/GuestContext';

export interface Wish {
  id: string;
  guest_id: string;
  guest_name: string;
  content: string;
  image_url?: string;
  likes_count: number;
  replies_count: number;
  is_approved: boolean;
  created_at: string;
  updated_at: string;
}

export interface WishLike {
  id: string;
  wish_id: string;
  guest_id: string;
  guest_name: string;
  created_at: string;
}

// Mock wishes for demonstration - in production, these would be managed by the platform
const mockWishes: Wish[] = [
  {
    id: 'wish-1',
    guest_id: 'guest-1',
    guest_name: 'John & Mary',
    content: 'Wishing you both a lifetime of love and happiness! May your journey together be filled with endless joy. 💕',
    likes_count: 12,
    replies_count: 3,
    is_approved: true,
    created_at: '2024-01-15T10:30:00Z',
    updated_at: '2024-01-15T10:30:00Z'
  },
  {
    id: 'wish-2',
    guest_id: 'guest-2', 
    guest_name: 'Sarah Johnson',
    content: 'Congratulations on finding your perfect match! Here\'s to a beautiful future together. 🥂✨',
    likes_count: 8,
    replies_count: 1,
    is_approved: true,
    created_at: '2024-01-14T16:45:00Z',
    updated_at: '2024-01-14T16:45:00Z'
  },
  {
    id: 'wish-3',
    guest_id: 'guest-3',
    guest_name: 'The Smith Family',
    content: 'May your love story continue to inspire everyone around you. Cheers to your new adventure! 🎉❤️',
    likes_count: 15,
    replies_count: 2,
    is_approved: true,
    created_at: '2024-01-13T14:20:00Z',
    updated_at: '2024-01-13T14:20:00Z'
  },
  {
    id: 'wish-4',
    guest_id: 'guest-4',
    guest_name: 'Emma & David',
    content: 'Two hearts, one love, endless possibilities! Wishing you all the happiness in the world. 💐',
    likes_count: 6,
    replies_count: 0,
    is_approved: true,
    created_at: '2024-01-12T19:15:00Z',
    updated_at: '2024-01-12T19:15:00Z'
  }
];

export const useWishes = () => {
  const [wishes, setWishes] = useState<Wish[]>(mockWishes);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { sendWishMessage } = usePlatform();
  const { guestName, guestId } = useGuest();

  // Load wishes (in real implementation, these might come from platform or be static)
  const fetchWishes = async () => {
    setIsLoading(true);
    try {
      // Simulate loading delay
      await new Promise(resolve => setTimeout(resolve, 500));
      console.log('Loaded wishes for display:', mockWishes.length);
      setWishes(mockWishes);
    } catch (error) {
      console.error('Error fetching wishes:', error);
      toast({
        title: "Error",
        description: "Failed to load wishes",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Submit a new wish via postMessage
  const submitWish = async (content: string, currentGuestId?: string, currentGuestName?: string, imageFile?: File) => {
    if (!content.trim() || content.length > 280) {
      toast({
        title: "Invalid wish",
        description: "Please enter a wish between 1 and 280 characters.",
        variant: "destructive",
      });
      return false;
    }
    
    setIsSubmitting(true);
    try {
      const finalGuestId = currentGuestId || guestId || 'anonymous';
      const finalGuestName = currentGuestName || guestName || 'Anonymous Guest';
      
      console.log('Submitting wish via postMessage:', { 
        content, 
        guestId: finalGuestId, 
        guestName: finalGuestName, 
        hasImage: !!imageFile 
      });
      
      // Handle image if provided (in a real app, this would be uploaded and URL included in message)
      let imageInfo = '';
      if (imageFile) {
        imageInfo = ` [Image: ${imageFile.name}]`;
        toast({
          title: "Image included",
          description: "Image will be processed with your wish.",
        });
      }
      
      // Send wish via postMessage to platform
      sendWishMessage(finalGuestName, content + imageInfo);

      // Optimistically add to local wishes for immediate UI feedback
      const newWish: Wish = {
        id: `wish-${Date.now()}`,
        guest_id: finalGuestId,
        guest_name: finalGuestName,
        content: content.trim(),
        image_url: imageFile ? URL.createObjectURL(imageFile) : undefined,
        likes_count: 0,
        replies_count: 0,
        is_approved: false, // Will be approved by platform
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      // Add to wishes list (in demo mode, show immediately)
      setWishes(prev => [newWish, ...prev]);

      toast({
        title: "✨ Wish Submitted!",
        description: "Your heartfelt wish has been sent to the couple!",
        duration: 4000,
      });

      return true;
    } catch (error) {
      console.error('Error submitting wish:', error);
      toast({
        title: "Error",
        description: "Failed to submit wish. Please try again.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle like on a wish (local only for demo)
  const toggleLike = async (wishId: string, currentGuestId?: string, currentGuestName?: string) => {
    try {
      const finalGuestId = currentGuestId || guestId || 'anonymous';
      const finalGuestName = currentGuestName || guestName || 'Anonymous Guest';
      
      console.log('Toggling like for wish:', wishId, 'by guest:', finalGuestId);
      
      // Update local state (in real implementation, this would be sent to platform)
      setWishes(prevWishes => 
        prevWishes.map(wish => 
          wish.id === wishId 
            ? { ...wish, likes_count: wish.likes_count + 1 }
            : wish
        )
      );

      toast({
        title: "❤️ Liked!",
        description: "You liked this wish",
        duration: 2000,
      });

      // In a real implementation, you would send like data to platform here
      console.log('Like would be sent to platform:', { wishId, finalGuestId, finalGuestName });
      
    } catch (error) {
      console.error('Error toggling like:', error);
      toast({
        title: "Error",
        description: "Failed to update like",
        variant: "destructive",
      });
    }
  };

  // Load wishes on mount
  useEffect(() => {
    fetchWishes();
  }, []);

  return {
    wishes,
    isLoading,
    isSubmitting,
    submitWish,
    toggleLike,
    refreshWishes: fetchWishes
  };
};
