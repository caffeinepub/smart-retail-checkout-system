import { useState } from "react";
import type { Product } from "../backend";
import { useActor } from "./useActor";

export function useProductLookup() {
  const { actor } = useActor();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lookupProduct = async (code: string): Promise<Product | null> => {
    if (!actor) {
      setError("System not ready. Please try again.");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const product = await actor.getProduct(code);
      return product;
    } catch (err: any) {
      const message = err?.message || "Failed to lookup product";
      if (message.includes("not found")) {
        setError(`Product with code "${code}" not found`);
      } else {
        setError(message);
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    lookupProduct,
    isLoading,
    error,
  };
}
