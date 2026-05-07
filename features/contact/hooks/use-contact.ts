import { useQuery } from "@tanstack/react-query";
import { getContactById } from "../services/admin-contact.service";
import { ContactMessage } from "../types/admin-contact.types";

export const useContact = (id: number, enabled: boolean = true) => {
  return useQuery<ContactMessage>({
    queryKey: ["contact", id],
    queryFn: () => getContactById(id),
    enabled: enabled && id > 0,
  });
};
