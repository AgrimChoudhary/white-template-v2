// Mock Supabase client for platform integration
// This replaces the actual Supabase client to eliminate database dependencies

import { mockSupabase, initializeMockData } from '../../services/mockDataService';

// Initialize mock data on import
initializeMockData();

// Export the mock client with the same interface as Supabase
export const supabase = mockSupabase;

// For development/demo purposes, provide some utilities
export const resetMockData = () => {
  initializeMockData();
};

console.log('Using mock Supabase client - no database connection required');
