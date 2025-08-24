// Data transformation utilities to convert platform data to existing component format
// This allows seamless integration without changing all existing components at once

import { WeddingInvitationData } from '../types/wedding-data';

// Transform platform data to legacy wedding data format for component compatibility
export const transformToLegacyWeddingData = (platformData: WeddingInvitationData) => {
  return {
    couple: {
      groomFirstName: platformData.groomName.split(' ')[0] || platformData.groomName,
      groomLastName: platformData.groomName.split(' ').slice(1).join(' ') || '',
      brideFirstName: platformData.brideName.split(' ')[0] || platformData.brideName,
      brideLastName: platformData.brideName.split(' ').slice(1).join(' ') || '',
      groomAbout: `From ${platformData.groomCity}`,
      brideAbout: `From ${platformData.brideCity}`,
      coupleStory: "Our love story is one of joy and celebration, and we're excited to share this special day with all of you.",
      couplePhotoUrl: platformData.couplePhotoUrl
    },
    family: {
      groomFamily: {
        title: "Groom's Family",
        members: [
          {
            id: "groom-parents",
            name: platformData.groomParentsName,
            relation: "Parents of the Groom",
            image: platformData.groomFamilyPhoto,
            description: "Loving parents who have guided him through life's journey."
          },
          // Add dynamic family members for groom side
          ...platformData.familyMembers
            .filter(member => member.side === 'groom')
            .map((member, index) => ({
              id: `groom-member-${index}`,
              name: member.name,
              relation: member.relation,
              image: member.photo,
              description: member.description,
              showInDialogOnly: true
            }))
        ]
      },
      brideFamily: {
        title: "Bride's Family", 
        members: [
          {
            id: "bride-parents",
            name: platformData.brideParentsName,
            relation: "Parents of the Bride",
            image: platformData.brideFamilyPhoto,
            description: "Loving parents who have always encouraged her to follow her dreams."
          },
          // Add dynamic family members for bride side
          ...platformData.familyMembers
            .filter(member => member.side === 'bride')
            .map((member, index) => ({
              id: `bride-member-${index}`,
              name: member.name,
              relation: member.relation,
              image: member.photo,
              description: member.description,
              showInDialogOnly: true
            }))
        ]
      }
    },
    mainWedding: {
      date: new Date(platformData.weddingDate + (platformData.weddingTime ? `T${convertToTime24(platformData.weddingTime)}:00` : 'T18:00:00')),
      time: platformData.weddingTime || "6:00 PM",
      venue: {
        name: platformData.mainVenue.name,
        address: platformData.mainVenue.address,
        mapLink: platformData.mainVenue.mapLink
      }
    },
    events: platformData.weddingEvents.map((event, index) => ({
      id: `event-${index}`,
      name: event.eventName,
      date: event.date,
      time: event.time,
      venue: event.eventName, // Use event name as venue name
      address: event.address,
      description: `${event.eventName} celebration`,
      mapLink: event.mapLink
    })),
    photoGallery: platformData.photoGallery.map((photo, index) => ({
      id: `photo-${index}`,
      url: photo.imageUrl,
      title: photo.title,
      description: photo.title
    })),
    contacts: platformData.contacts.map((contact, index) => ({
      id: `contact-${index}`,
      name: contact.name,
      relation: contact.relation,
      phone: contact.mobileNumber
    }))
  };
};

// Helper function to convert 12-hour time to 24-hour format
function convertToTime24(time12h: string): string {
  try {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier?.toLowerCase() === 'pm') {
      hours = String(parseInt(hours, 10) + 12);
    }
    
    return `${hours.padStart(2, '0')}:${minutes || '00'}`;
  } catch (error) {
    // Fallback to default time if parsing fails
    return '18:00';
  }
}

// Helper to get guest display name
export const getGuestDisplayName = (guestName: string): string => {
  if (!guestName || guestName === 'Dear Guest') {
    return 'Dear Guest';
  }
  return guestName;
};

// Helper to get couple display name
export const getCoupleDisplayName = (platformData: WeddingInvitationData): string => {
  if (platformData.coupleName) {
    return platformData.coupleName;
  }
  return `${platformData.groomName} & ${platformData.brideName}`;
};

// Helper to format wedding date for display
export const formatWeddingDate = (weddingDate: string): string => {
  try {
    const date = new Date(weddingDate);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  } catch (error) {
    return weddingDate;
  }
};

// Helper to format wedding date for countdown
export const getWeddingDateForCountdown = (weddingDate: string, weddingTime?: string): Date => {
  try {
    if (weddingTime) {
      const time24 = convertToTime24(weddingTime);
      return new Date(`${weddingDate}T${time24}:00`);
    }
    return new Date(`${weddingDate}T18:00:00`);
  } catch (error) {
    return new Date(`${weddingDate}T18:00:00`);
  }
};
