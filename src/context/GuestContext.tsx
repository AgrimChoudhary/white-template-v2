import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { usePlatform } from './PlatformContext';

interface GuestContextType {
  guestName: string;
  setGuestName: (name: string) => void;
  guestId: string | null;
  isLoading: boolean;
  guestStatus: string | null;
  hasAccepted: boolean;
  updateGuestStatus: (status: 'viewed' | 'accepted' | 'declined') => Promise<void>;
}

const GuestContext = createContext<GuestContextType | undefined>(undefined);

export const GuestProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [guestStatus, setGuestStatus] = useState<string | null>('pending');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const location = useLocation();
  const { weddingData, sendRSVPAccepted } = usePlatform();
  
  // Get guest name from platform data
  const guestName = weddingData.guestName;
  
  // Generate guest ID from guest name or URL path
  const guestId = React.useMemo(() => {
    const pathParts = location.pathname.split('/').filter(Boolean);
    if (pathParts.length === 1 && pathParts[0] !== 'invitation' && pathParts[0] !== 'guest-management') {
      return pathParts[0];
    } else if (pathParts.length === 2 && pathParts[0] === 'invitation') {
      return pathParts[1];
    }
    // Generate ID from guest name as fallback
    return guestName.toLowerCase().replace(/\s+/g, '-') + '-' + Math.random().toString(36).substr(2, 5);
  }, [location.pathname, guestName]);

  // Update guest status and notify platform
  const updateGuestStatus = async (status: 'viewed' | 'accepted' | 'declined') => {
    try {
      setGuestStatus(status);
      
      // Send RSVP accepted message to platform if accepting
      if (status === 'accepted') {
        sendRSVPAccepted(guestName);
      }
      
      console.log(`Guest status updated: ${guestName} -> ${status}`);
    } catch (error) {
      console.error(`Error updating guest status to ${status}:`, error);
    }
  };

  // Set guest name function (for compatibility)
  const setGuestName = (name: string) => {
    console.log('Guest name is managed by Platform Context, cannot be set directly');
  };

  return (
    <GuestContext.Provider value={{ 
      guestName, 
      setGuestName, 
      guestId, 
      isLoading, 
      guestStatus,
      hasAccepted: guestStatus === 'accepted',
      updateGuestStatus 
    }}>
      {children}
    </GuestContext.Provider>
  );
};

export const useGuest = (): GuestContextType => {
  const context = useContext(GuestContext);
  if (context === undefined) {
    throw new Error('useGuest must be used within a GuestProvider');
  }
  return context;
};
