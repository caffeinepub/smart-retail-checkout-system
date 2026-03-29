import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, Receipt, Scan, ShoppingCart, Trash2 } from "lucide-react";
import { useState } from "react";
import CheckoutReceipt from "../components/CheckoutReceipt";
import QRScannerPanel from "../components/QRScannerPanel";
import { useCart } from "../hooks/useCart";
import { useProductLookup } from "../hooks/useProductLookup";
import { useCheckout } from "../hooks/useQueries";

export default function CheckoutPage() {
  const [code, setCode] = useState("");
  const [showScanner, setShowScanner] = useState(false);
  const [completedInvoiceId, setCompletedInvoiceId] = useState<bigint | null>(
    null,
  );

  const {
    cart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    total,
    itemCount,
  } = useCart();
  const {
    lookupProduct,
    isLoading: isLookingUp,
    error: lookupError,
  } = useProductLookup();
  const {
    mutate: checkout,
    isPending: isCheckingOut,
    error: checkoutError,
  } = useCheckout();

  const handleAddProduct = async () => {
    if (!code.trim()) return;

    const product = await lookupProduct(code.trim());
    if (product) {
      addItem({
        productCode: product.code,
        name: product.name,
        price: Number(product.price),
        quantity: 1,
        availableStock: Number(product.stock),
      });
      setCode("");
    }
  };

  const handleScanComplete = (scannedCode: string) => {
    setCode(scannedCode);
    setShowScanner(false);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    const items = cart.map((item) => ({
      productCode: item.productCode,
      quantity: BigInt(item.quantity),
      price: BigInt(item.price),
    }));

    checkout(items, {
      onSuccess: (invoiceId) => {
        setCompletedInvoiceId(invoiceId);
        clearCart();
      },
    });
  };

  if (completedInvoiceId !== null) {
    return (
      <CheckoutReceipt
        invoiceId={completedInvoiceId}
        onNewSale={() => setCompletedInvoiceId(null)}
      />
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Left: Product Entry */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scan className="w-5 h-5" />
                Scan or Enter Product Code
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter barcode or QR code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddProduct()}
                  disabled={isLookingUp}
                  className="flex-1"
                />
                <Button
                  onClick={handleAddProduct}
                  disabled={isLookingUp || !code.trim()}
                >
                  Add
                </Button>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => setShowScanner(!showScanner)}
              >
                <Scan className="w-4 h-4 mr-2" />
                {showScanner ? "Close Scanner" : "Open Camera Scanner"}
              </Button>

              {lookupError && (
                <Alert variant="destructive">
                  <AlertDescription>{lookupError}</AlertDescription>
                </Alert>
              )}

              {showScanner && (
                <QRScannerPanel onScanComplete={handleScanComplete} />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Cart Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <ShoppingCart className="w-5 h-5" />
                  Cart
                </span>
                <Badge variant="secondary">{itemCount} items</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {cart.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Cart is empty</p>
                  <p className="text-sm">
                    Scan or enter a product code to begin
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.productCode}
                      className="flex items-center gap-4 p-3 rounded-lg border border-border"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.productCode}
                        </p>
                        <p className="text-sm font-medium mt-1">
                          ${(item.price / 100).toFixed(2)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() =>
                            updateQuantity(item.productCode, item.quantity - 1)
                          }
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="w-8 text-center font-medium">
                          {item.quantity}
                        </span>
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() =>
                            updateQuantity(item.productCode, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.availableStock}
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => removeItem(item.productCode)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="text-right font-medium">
                        ${((item.price * item.quantity) / 100).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
            {cart.length > 0 && (
              <CardFooter className="flex-col gap-4">
                <Separator />
                <div className="w-full flex justify-between items-center text-2xl font-bold">
                  <span>Total:</span>
                  <span>${(total / 100).toFixed(2)}</span>
                </div>
                {checkoutError && (
                  <Alert variant="destructive" className="w-full">
                    <AlertDescription>{checkoutError}</AlertDescription>
                  </Alert>
                )}
                <Button
                  size="lg"
                  className="w-full"
                  onClick={handleCheckout}
                  disabled={isCheckingOut || cart.length === 0}
                >
                  <Receipt className="w-5 h-5 mr-2" />
                  {isCheckingOut ? "Processing..." : "Complete Checkout"}
                </Button>
              </CardFooter>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
