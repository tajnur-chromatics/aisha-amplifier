import { useQuery } from "@tanstack/react-query";
import { getContacts } from "../services/admin-contact.service";
import { ContactMessage, ContactsParams, PaginationMetadata } from "../types/admin-contact.types";

export const useContacts = (params: ContactsParams) => {
  const query = useQuery<{
    contacts: ContactMessage[];
    pagination: PaginationMetadata | null;
  }>({
    queryKey: ["contacts", params],
    queryFn: async () => {
      const response = await getContacts(params);
      const paginationHeader = response.headers?.pagination;
      const pagination = paginationHeader ? JSON.parse(paginationHeader) : null;
      return { contacts: response.data, pagination };
    },
    placeholderData: (previousData) => previousData,
  });

  return {
    contacts: query.data?.contacts,
    pagination: query.data?.pagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
  };
};
