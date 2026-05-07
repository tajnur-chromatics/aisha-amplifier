"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getAllInstagramAccounts,
  getInstagramAccountsByBrand,
  getInstagramDirectAccounts,
} from "../services/instagram-accounts.service";

// For the connect page - all connected IG tokens (unified endpoint, no brandId)
export const useInstagramDirectAccounts = () => {
  return useQuery({
    queryKey: ["instagram-direct-accounts"],
    queryFn: () => getInstagramDirectAccounts(),
  });
};

// For brand settings - accounts connected to or available for a specific brand
export const useInstagramAccountsByBrand = (brandId: number | undefined) => {
  return useQuery({
    queryKey: ["instagram-accounts-by-brand", brandId],
    queryFn: () => getInstagramAccountsByBrand(brandId as number),
    enabled: !!brandId,
  });
};

// For global settings grouped view - all accounts with brand associations
export const useAllInstagramAccounts = () => {
  return useQuery({
    queryKey: ["instagram-all-accounts"],
    queryFn: getAllInstagramAccounts,
  });
};
