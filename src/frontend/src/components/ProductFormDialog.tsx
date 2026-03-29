import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect, useState } from "react";
import type { Product } from "../backend";
import { useAddProduct, useUpdateProduct } from "../hooks/useQueries";

interface ProductFormDialogProps {
  open: boolean;
  onClose: () => void;
  product?: Product | null;
}

export default function ProductFormDialog({
  open,
  onClose,
  product,
}: ProductFormDialogProps) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [validationError, setValidationError] = useState("");

  const {
    mutate: addProduct,
    isPending: isAdding,
    error: addError,
  } = useAddProduct();
  const {
    mutate: updateProduct,
    isPending: isUpdating,
    error: updateError,
  } = useUpdateProduct();

  const isEditing = !!product;
  const isPending = isAdding || isUpdating;
  const error = addError || updateError;

  useEffect(() => {
    if (product) {
      setCode(product.code);
      setName(product.name);
      setPrice((Number(product.price) / 100).toFixed(2));
      setStock(product.stock.toString());
    } else {
      setCode("");
      setName("");
      setPrice("");
      setStock("");
    }
    setValidationError("");
  }, [product]);

  const validate = (): boolean => {
    if (!code.trim()) {
      setValidationError("Product code is required");
      return false;
    }
    if (!name.trim()) {
      setValidationError("Product name is required");
      return false;
    }
    const priceNum = Number.parseFloat(price);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setValidationError("Price must be a non-negative number");
      return false;
    }
    const stockNum = Number.parseInt(stock);
    if (Number.isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
      setValidationError("Stock must be a non-negative integer");
      return false;
    }
    setValidationError("");
    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const productData: Product = {
      code: code.trim(),
      name: name.trim(),
      price: BigInt(Math.round(Number.parseFloat(price) * 100)),
      stock: BigInt(Number.parseInt(stock)),
    };

    if (isEditing) {
      updateProduct(productData, {
        onSuccess: () => onClose(),
      });
    } else {
      addProduct(productData, {
        onSuccess: () => onClose(),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Product" : "Add New Product"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">Product Code</Label>
            <Input
              id="code"
              placeholder="e.g., 123456789"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              disabled={isPending || isEditing}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Product Name</Label>
            <Input
              id="name"
              placeholder="e.g., Coffee Beans"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="price">Price ($)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g., 9.99"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              disabled={isPending}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock">Stock Quantity</Label>
            <Input
              id="stock"
              type="number"
              min="0"
              step="1"
              placeholder="e.g., 50"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              disabled={isPending}
            />
          </div>
          {(validationError || error) && (
            <Alert variant="destructive">
              <AlertDescription>
                {validationError || error?.toString()}
              </AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : isEditing ? "Update" : "Add Product"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
