import React, { createContext, useContext, useEffect } from 'react';
import { WeddingInvitationData } from '../types/wedding-data';
import { useUrlParams } from '../hooks/useUrlParams';
import { usePostMessage } from '../hooks/usePostMessage';

interface PlatformContextType {
  weddingData: WeddingInvitationData;
  isEmbedded: boolean;
  sendWishMessage: (guestName: string, message: string) => void;
  sendRSVPAccepted: (guestName: string) => void;
  sendInvitationLoaded: (guestName: string) => void;
}

const PlatformContext = createContext<PlatformContextType | undefined>(undefined);

interface PlatformProviderProps {
  children: React.ReactNode;
}

export const PlatformProvider: React.FC<PlatformProviderProps> = ({ children }) => {
  // Get wedding data from URL parameters
  const weddingData = useUrlParams();
  
  // Setup postMessage communication
  const { 
    isEmbedded, 
    sendWishMessage, 
    sendRSVPAccepted, 
    sendInvitationLoaded 
  } = usePostMessage();
  
  // Send invitation loaded event on mount
  useEffect(() => {
    sendInvitationLoaded(weddingData.guestName);
  }, [sendInvitationLoaded, weddingData.guestName]);
  
  const contextValue: PlatformContextType = {
    weddingData,
    isEmbedded,
    sendWishMessage,
    sendRSVPAccepted,
    sendInvitationLoaded
  };
  
  return (
    <PlatformContext.Provider value={contextValue}>
      {children}
    </PlatformContext.Provider>
  );
};

export const usePlatform = (): PlatformContextType => {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error('usePlatform must be used within a PlatformProvider');
  }
  return context;
};

// Legacy compatibility - provide the wedding data in the same format as before
export const useWeddingData = (): WeddingInvitationData => {
  const { weddingData } = usePlatform();
  return weddingData;
};
