import { useEffect, useCallback, useMemo } from 'react';
import { PlatformMessage, WishMessage, RSVPAcceptedMessage, InvitationLoadedMessage } from '../types/wedding-data';

/**
 * Custom hook for handling postMessage communication with parent platform
 * Follows the exact pattern from the previous repo (web-wedding-invitation-42)
 */
export const usePostMessage = () => {
  
  // Check if running in iframe (platform mode)
  const isEmbedded = useMemo(() => {
    return window.parent !== window;
  }, []);
  
  // Origin validation for security
  const isValidOrigin = useCallback((origin: string) => {
    // In production, you should validate against allowed origins
    // For now, we'll allow all origins but log them
    console.log('Message received from origin:', origin);
    return true; // Allow all origins for development
  }, []);
  
  // Send message to parent platform
  const sendMessage = useCallback((message: PlatformMessage) => {
    if (isEmbedded) {
      try {
        window.parent.postMessage(message, '*');
        console.log('Message sent to platform:', message);
      } catch (error) {
        console.error('Failed to send message to platform:', error);
      }
    } else {
      console.log('Demo mode - would send message:', message);
    }
  }, [isEmbedded]);
  
  // Send wish submitted message
  const sendWishMessage = useCallback((guestName: string, wishMessage: string) => {
    const message: WishMessage = {
      type: 'WISH_SUBMITTED',
      data: {
        guestName,
        message: wishMessage,
        timestamp: new Date().toISOString()
      }
    };
    sendMessage(message);
  }, [sendMessage]);
  
  // Send RSVP accepted message
  const sendRSVPAccepted = useCallback((guestName: string) => {
    const message: RSVPAcceptedMessage = {
      type: 'RSVP_ACCEPTED',
      data: {
        guestName,
        timestamp: new Date().toISOString()
      }
    };
    sendMessage(message);
  }, [sendMessage]);
  
  // Send invitation loaded message (on initial load)
  const sendInvitationLoaded = useCallback((guestName: string) => {
    const message: InvitationLoadedMessage = {
      type: 'INVITATION_LOADED',
      data: {
        guestName,
        timestamp: new Date().toISOString()
      }
    };
    sendMessage(message);
  }, [sendMessage]);
  
  // Listen for messages from parent platform (if needed in future)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isValidOrigin(event.origin)) {
        console.warn('Message from invalid origin:', event.origin);
        return;
      }
      
      // Handle messages from parent platform if needed
      // Currently, as per requirements, there are no content_update listeners
      console.log('Message received from platform:', event.data);
    };
    
    if (isEmbedded) {
      window.addEventListener('message', handleMessage);
      return () => window.removeEventListener('message', handleMessage);
    }
  }, [isEmbedded, isValidOrigin]);
  
  return {
    isEmbedded,
    sendMessage,
    sendWishMessage,
    sendRSVPAccepted,
    sendInvitationLoaded
  };
};

/**
 * Utility function to validate message format
 */
export const isValidPlatformMessage = (message: any): message is PlatformMessage => {
  return (
    message &&
    typeof message === 'object' &&
    typeof message.type === 'string' &&
    message.data &&
    typeof message.data === 'object'
  );
};

/**
 * Utility function for testing postMessage in development
 */
export const simulateParentResponse = (message: PlatformMessage) => {
  console.log('Simulating parent platform response to:', message);
  
  switch (message.type) {
    case 'WISH_SUBMITTED':
      console.log(`Wish received from ${message.data.guestName}: "${message.data.message}"`);
      break;
    case 'RSVP_ACCEPTED':
      console.log(`RSVP accepted by ${message.data.guestName}`);
      break;
    case 'INVITATION_LOADED':
      console.log(`Invitation loaded for ${message.data.guestName}`);
      break;
    default:
      console.log('Unknown message type');
  }
};
