// Mock data service to replace Supabase functionality
// This maintains the same interface but uses local data instead of database

export interface Guest {
  id: string;
  name: string;
  mobile: string;
  plus_one: boolean;
  rsvp_status: 'pending' | 'accepted' | 'declined';
  created_at: string;
}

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

// Mock data storage (in real app, this would come from platform via URL params)
let mockGuests: Guest[] = [];
let mockWishes: Wish[] = [];

// Mock Supabase-like interface
export const mockSupabase = {
  from: (table: string) => {
    return {
      select: (columns: string = '*') => ({
        order: (column: string, options?: { ascending?: boolean }) => ({
          eq: (column: string, value: any) => ({
            data: table === 'guests' ? mockGuests : mockWishes,
            error: null
          }),
          data: table === 'guests' ? mockGuests : mockWishes,
          error: null
        }),
        eq: (column: string, value: any) => ({
          order: (column: string, options?: { ascending?: boolean }) => ({
            data: table === 'guests' ? mockGuests.filter((item: any) => item[column] === value) : mockWishes.filter((item: any) => item[column] === value),
            error: null
          }),
          data: table === 'guests' ? mockGuests.filter((item: any) => item[column] === value) : mockWishes.filter((item: any) => item[column] === value),
          error: null
        }),
        data: table === 'guests' ? mockGuests : mockWishes,
        error: null
      }),
      insert: (records: any[]) => ({
        data: records,
        error: null
      }),
      update: (updates: any) => ({
        eq: (column: string, value: any) => ({
          data: null,
          error: null
        })
      }),
      delete: () => ({
        eq: (column: string, value: any) => ({
          data: null,
          error: null
        })
      })
    };
  }
};

// Mock functions to replace actual Supabase operations
export const addGuest = async (guestData: Omit<Guest, 'id' | 'created_at'>): Promise<{ data: Guest | null; error: any }> => {
  console.log('Mock: Adding guest', guestData);
  const newGuest: Guest = {
    ...guestData,
    id: generateId(),
    created_at: new Date().toISOString()
  };
  mockGuests.push(newGuest);
  return { data: newGuest, error: null };
};

export const getGuests = async (): Promise<{ data: Guest[] | null; error: any }> => {
  console.log('Mock: Getting guests', mockGuests);
  return { data: mockGuests, error: null };
};

export const addWish = async (wishData: Omit<Wish, 'id' | 'created_at' | 'updated_at'>): Promise<{ data: Wish | null; error: any }> => {
  console.log('Mock: Adding wish', wishData);
  const newWish: Wish = {
    ...wishData,
    id: generateId(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  mockWishes.push(newWish);
  return { data: newWish, error: null };
};

export const getWishes = async (approvedOnly = false): Promise<{ data: Wish[] | null; error: any }> => {
  console.log('Mock: Getting wishes', { approvedOnly, count: mockWishes.length });
  const filteredWishes = approvedOnly ? mockWishes.filter(wish => wish.is_approved) : mockWishes;
  return { data: filteredWishes, error: null };
};

export const updateWishApproval = async (wishId: string, isApproved: boolean): Promise<{ data: any; error: any }> => {
  console.log('Mock: Updating wish approval', { wishId, isApproved });
  const wish = mockWishes.find(w => w.id === wishId);
  if (wish) {
    wish.is_approved = isApproved;
    wish.updated_at = new Date().toISOString();
  }
  return { data: null, error: null };
};

export const deleteWish = async (wishId: string): Promise<{ data: any; error: any }> => {
  console.log('Mock: Deleting wish', { wishId });
  mockWishes = mockWishes.filter(w => w.id !== wishId);
  return { data: null, error: null };
};

// Utility function to generate IDs
const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9);
};

// Initialize with some sample data for development
export const initializeMockData = () => {
  if (mockWishes.length === 0) {
    mockWishes = [
      {
        id: 'wish1',
        guest_id: 'guest1',
        guest_name: 'John Doe',
        content: 'Wishing you both a lifetime of love and happiness!',
        likes_count: 5,
        replies_count: 2,
        is_approved: true,
        created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        updated_at: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'wish2',
        guest_id: 'guest2', 
        guest_name: 'Jane Smith',
        content: 'Congratulations on your special day!',
        likes_count: 3,
        replies_count: 1,
        is_approved: false,
        created_at: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
        updated_at: new Date(Date.now() - 3600000).toISOString()
      }
    ];
  }
  
  if (mockGuests.length === 0) {
    mockGuests = [
      {
        id: 'guest1',
        name: 'John Doe',
        mobile: '+1234567890',
        plus_one: false,
        rsvp_status: 'accepted',
        created_at: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'guest2',
        name: 'Jane Smith',
        mobile: '+0987654321',
        plus_one: true,
        rsvp_status: 'pending',
        created_at: new Date(Date.now() - 3600000).toISOString()
      }
    ];
  }
};
