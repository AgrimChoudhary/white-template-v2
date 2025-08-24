import { useMemo } from 'react';
import { WeddingInvitationData, DEFAULT_WEDDING_DATA } from '../types/wedding-data';

/**
 * Custom hook to parse URL parameters and extract wedding invitation data
 * Follows the same pattern as the previous repo (web-wedding-invitation-42)
 */
export const useUrlParams = (): WeddingInvitationData => {
  const weddingData = useMemo(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      
      // Method 1: Try to get base64 encoded data parameter (preferred)
      const encodedData = urlParams.get('data');
      if (encodedData) {
        try {
          const decodedData = JSON.parse(atob(encodedData)) as WeddingInvitationData;
          return { ...DEFAULT_WEDDING_DATA, ...decodedData };
        } catch (error) {
          console.warn('Failed to parse encoded data parameter:', error);
        }
      }
      
      // Method 2: Parse individual URL parameters (fallback)
      const individualData: Partial<WeddingInvitationData> = {
        // Basic info
        groomName: urlParams.get('groomName') || undefined,
        brideName: urlParams.get('brideName') || undefined,
        coupleName: urlParams.get('coupleName') || undefined,
        weddingDate: urlParams.get('weddingDate') || undefined,
        weddingTime: urlParams.get('weddingTime') || undefined,
        guestName: urlParams.get('guestName') || undefined,
        
        // Location
        groomCity: urlParams.get('groomCity') || undefined,
        brideCity: urlParams.get('brideCity') || undefined,
        
        // Photos
        couplePhotoUrl: urlParams.get('couplePhotoUrl') || undefined,
        groomFamilyPhoto: urlParams.get('groomFamilyPhoto') || undefined,
        brideFamilyPhoto: urlParams.get('brideFamilyPhoto') || undefined,
        
        // Parents
        groomParentsName: urlParams.get('groomParentsName') || undefined,
        brideParentsName: urlParams.get('brideParentsName') || undefined,
      };
      
      // Handle main venue object
      const mainVenueName = urlParams.get('mainVenueName');
      const mainVenueAddress = urlParams.get('mainVenueAddress');
      const mainVenueMapLink = urlParams.get('mainVenueMapLink');
      
      if (mainVenueName || mainVenueAddress || mainVenueMapLink) {
        individualData.mainVenue = {
          name: mainVenueName || DEFAULT_WEDDING_DATA.mainVenue.name,
          address: mainVenueAddress || DEFAULT_WEDDING_DATA.mainVenue.address,
          mapLink: mainVenueMapLink || DEFAULT_WEDDING_DATA.mainVenue.mapLink
        };
      }
      
      // Handle dynamic arrays (JSON encoded)
      try {
        const familyMembersParam = urlParams.get('familyMembers');
        if (familyMembersParam) {
          individualData.familyMembers = JSON.parse(familyMembersParam);
        }
      } catch (error) {
        console.warn('Failed to parse familyMembers parameter:', error);
      }
      
      try {
        const weddingEventsParam = urlParams.get('weddingEvents');
        if (weddingEventsParam) {
          individualData.weddingEvents = JSON.parse(weddingEventsParam);
        }
      } catch (error) {
        console.warn('Failed to parse weddingEvents parameter:', error);
      }
      
      try {
        const photoGalleryParam = urlParams.get('photoGallery');
        if (photoGalleryParam) {
          individualData.photoGallery = JSON.parse(photoGalleryParam);
        }
      } catch (error) {
        console.warn('Failed to parse photoGallery parameter:', error);
      }
      
      try {
        const contactsParam = urlParams.get('contacts');
        if (contactsParam) {
          individualData.contacts = JSON.parse(contactsParam);
        }
      } catch (error) {
        console.warn('Failed to parse contacts parameter:', error);
      }
      
      // Remove undefined values and merge with defaults
      const cleanedData = Object.fromEntries(
        Object.entries(individualData).filter(([_, value]) => value !== undefined)
      );
      
      return { ...DEFAULT_WEDDING_DATA, ...cleanedData };
      
    } catch (error) {
      console.error('Error parsing URL parameters:', error);
      return DEFAULT_WEDDING_DATA;
    }
  }, []);
  
  return weddingData;
};

/**
 * Utility function to generate a sample URL with wedding data
 * Useful for testing purposes
 */
export const generateSampleUrl = (baseUrl: string, data: WeddingInvitationData): string => {
  const encodedData = btoa(JSON.stringify(data));
  return `${baseUrl}?data=${encodedData}`;
};

/**
 * Utility function to generate URL with individual parameters
 * Fallback method for platforms that prefer individual parameters
 */
export const generateIndividualParamsUrl = (baseUrl: string, data: WeddingInvitationData): string => {
  const params = new URLSearchParams();
  
  // Add basic parameters
  if (data.groomName) params.set('groomName', data.groomName);
  if (data.brideName) params.set('brideName', data.brideName);
  if (data.coupleName) params.set('coupleName', data.coupleName);
  if (data.weddingDate) params.set('weddingDate', data.weddingDate);
  if (data.weddingTime) params.set('weddingTime', data.weddingTime);
  if (data.guestName) params.set('guestName', data.guestName);
  if (data.groomCity) params.set('groomCity', data.groomCity);
  if (data.brideCity) params.set('brideCity', data.brideCity);
  if (data.couplePhotoUrl) params.set('couplePhotoUrl', data.couplePhotoUrl);
  if (data.groomFamilyPhoto) params.set('groomFamilyPhoto', data.groomFamilyPhoto);
  if (data.brideFamilyPhoto) params.set('brideFamilyPhoto', data.brideFamilyPhoto);
  if (data.groomParentsName) params.set('groomParentsName', data.groomParentsName);
  if (data.brideParentsName) params.set('brideParentsName', data.brideParentsName);
  
  // Add venue parameters
  if (data.mainVenue.name) params.set('mainVenueName', data.mainVenue.name);
  if (data.mainVenue.address) params.set('mainVenueAddress', data.mainVenue.address);
  if (data.mainVenue.mapLink) params.set('mainVenueMapLink', data.mainVenue.mapLink);
  
  // Add JSON arrays
  if (data.familyMembers.length > 0) {
    params.set('familyMembers', JSON.stringify(data.familyMembers));
  }
  if (data.weddingEvents.length > 0) {
    params.set('weddingEvents', JSON.stringify(data.weddingEvents));
  }
  if (data.photoGallery.length > 0) {
    params.set('photoGallery', JSON.stringify(data.photoGallery));
  }
  if (data.contacts.length > 0) {
    params.set('contacts', JSON.stringify(data.contacts));
  }
  
  return `${baseUrl}?${params.toString()}`;
};
