// TypeScript interfaces for user-specified dynamic wedding data
export interface WeddingInvitationData {
  // Basic couple info
  groomName: string;
  brideName: string;
  coupleName: string; // Combined name format
  weddingDate: string;
  weddingTime?: string;
  
  // Guest info
  guestName: string;
  
  // Location info
  groomCity: string;
  brideCity: string;
  
  // Main venue
  mainVenue: {
    name: string;
    address: string;
    mapLink: string;
  };
  
  // Photos
  couplePhotoUrl: string;
  groomFamilyPhoto: string;
  brideFamilyPhoto: string;
  
  // Parents info
  groomParentsName: string;
  brideParentsName: string;
  
  // Dynamic arrays
  familyMembers: FamilyMember[];
  weddingEvents: WeddingEvent[];
  photoGallery: GalleryPhoto[];
  contacts: ContactPerson[];
}

export interface FamilyMember {
  name: string;
  relation: string;
  description: string;
  photo: string;
  side: 'groom' | 'bride'; // Which side of family
}

export interface WeddingEvent {
  eventName: string;
  date: string;
  time: string;
  address: string;
  mapLink: string;
}

export interface GalleryPhoto {
  imageUrl: string;
  title: string;
}

export interface ContactPerson {
  name: string;
  relation: string;
  mobileNumber: string;
}

// PostMessage event types
export interface WishMessage {
  type: 'WISH_SUBMITTED';
  data: {
    guestName: string;
    message: string;
    timestamp: string;
  };
}

export interface RSVPAcceptedMessage {
  type: 'RSVP_ACCEPTED';
  data: {
    guestName: string;
    timestamp: string;
  };
}

export interface InvitationLoadedMessage {
  type: 'INVITATION_LOADED';
  data: {
    guestName: string;
    timestamp: string;
  };
}

export type PlatformMessage = WishMessage | RSVPAcceptedMessage | InvitationLoadedMessage;

// Default data structure for fallback
export const DEFAULT_WEDDING_DATA: WeddingInvitationData = {
  groomName: 'John',
  brideName: 'Jane',
  coupleName: 'John & Jane',
  weddingDate: '2024-12-25',
  weddingTime: '4:00 PM',
  guestName: 'Dear Guest',
  groomCity: 'New York',
  brideCity: 'Los Angeles',
  mainVenue: {
    name: 'Grand Wedding Hall',
    address: '123 Wedding Street, City',
    mapLink: '#'
  },
  couplePhotoUrl: '/placeholder.svg',
  groomFamilyPhoto: '/placeholder.svg',
  brideFamilyPhoto: '/placeholder.svg',
  groomParentsName: 'Mr. & Mrs. Smith',
  brideParentsName: 'Mr. & Mrs. Johnson',
  familyMembers: [],
  weddingEvents: [],
  photoGallery: [],
  contacts: []
};
