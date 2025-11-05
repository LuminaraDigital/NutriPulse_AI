
import React, { createContext, useState, ReactNode, PropsWithChildren } from 'react';
import { UserProfile, UserProfileContextType } from '../types';

export const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

export const UserProfileProvider = ({ children }: PropsWithChildren) => {
  const [profile] = useState<UserProfile>({
    name: 'Alex',
    goal: 'Build muscle and improve recovery',
    productPreference: 'High-protein and nutrient-dense foods',
    plan: 'premium',
  });

  const addMossMiles = (miles: number) => {
    // In a real app, this would update user state or call an API.
    // For this demo, we'll just log it to show the functionality works.
    console.log(`Rewarding user with ${miles} Moss Miles for their engagement!`);
    // Here you could add a toast notification for better UX.
  };

  const value = { profile, addMossMiles };

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
};
