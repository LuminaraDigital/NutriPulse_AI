
import { useContext } from 'react';
import { UserProfileContext } from '../context/UserProfileContext';
import { UserProfileContextType } from '../types';

export const useUserProfile = (): UserProfileContextType => {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
};
