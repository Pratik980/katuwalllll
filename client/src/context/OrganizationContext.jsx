// src/context/OrganizationContext.jsx
import React, { createContext, useContext } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getOrganization } from '../api/organization';

const STORAGE_KEY = 'katuwal_org_brand';

const readCachedBrand = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
};

const writeCachedBrand = (data) => {
  try {
    if (!data) return;
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        name: data.name || 'Katuwal Bansha',
        logo: data.logo || null,
        donationQr: data.donationQr || null,
      })
    );
  } catch {
    // ignore storage errors
  }
};

const OrganizationContext = createContext({
  organization: null,
  logo: null,
  donationQr: null,
  name: 'Katuwal Bansha',
  isLoading: false,
  refetch: () => {},
});

export const OrganizationProvider = ({ children }) => {
  const cached = readCachedBrand();

  const { data: organization, isLoading, refetch } = useQuery({
    queryKey: ['organization'],
    queryFn: async () => {
      try {
        const data = await getOrganization();
        const resolved = data || { name: 'Katuwal Bansha', logo: null };
        writeCachedBrand(resolved);
        return resolved;
      } catch {
        return cached || { name: 'Katuwal Bansha', logo: null };
      }
    },
    initialData: cached || undefined,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
  });

  const value = {
    organization,
    logo: organization?.logo || null,
    donationQr: organization?.donationQr || null,
    name: organization?.name || 'Katuwal Bansha',
    isLoading,
    refetch,
  };

  return (
    <OrganizationContext.Provider value={value}>
      {children}
    </OrganizationContext.Provider>
  );
};

export const useOrganization = () => useContext(OrganizationContext);
