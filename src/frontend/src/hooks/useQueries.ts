import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Invoice, Product, UserProfile } from "../backend";
import { useActor } from "./useActor";

// User Profile Queries
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, string, UserProfile>({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
    onError: (error: any) => {
      throw error?.message || "Failed to save profile";
    },
  });
}

// Admin Check
export function useIsAdmin() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !actorFetching,
  });
}

// Product Queries
export function useListProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[], Error>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.listProducts();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, string, Product>({
    mutationFn: async (product: Product) => {
      if (!actor) throw new Error("Actor not available");
      await actor.addProduct(product);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error: any) => {
      const message = error?.message || "Failed to add product";
      if (message.includes("already exists")) {
        throw "A product with this code already exists";
      }
      throw message;
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, string, Product>({
    mutationFn: async (product: Product) => {
      if (!actor) throw new Error("Actor not available");
      await actor.updateProduct(product);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error: any) => {
      throw error?.message || "Failed to update product";
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<void, string, string>({
    mutationFn: async (code: string) => {
      if (!actor) throw new Error("Actor not available");
      await actor.deleteProduct(code);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (error: any) => {
      throw error?.message || "Failed to delete product";
    },
  });
}

// Checkout
export function useCheckout() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation<
    bigint,
    string,
    Array<{ productCode: string; quantity: bigint; price: bigint }>
  >({
    mutationFn: async (items) => {
      if (!actor) throw new Error("Actor not available");
      return actor.checkout(items);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    },
    onError: (error: any) => {
      const message = error?.message || "Checkout failed";
      if (message.includes("Insufficient stock")) {
        throw "Insufficient stock for one or more items";
      }
      if (message.includes("Only authenticated users")) {
        throw "Please login to complete checkout";
      }
      throw message;
    },
  });
}

// Invoice Queries
export function useGetInvoice(id: bigint) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Invoice, Error>({
    queryKey: ["invoice", id.toString()],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getInvoice(id);
    },
    enabled: !!actor && !actorFetching,
  });
}
