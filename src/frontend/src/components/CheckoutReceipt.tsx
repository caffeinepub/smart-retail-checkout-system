import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, Download, ShoppingCart } from "lucide-react";
import { useGetInvoice } from "../hooks/useQueries";
import { generateInvoicePdf } from "../lib/generateInvoicePdf";

interface CheckoutReceiptProps {
  invoiceId: bigint;
  onNewSale: () => void;
}

export default function CheckoutReceipt({
  invoiceId,
  onNewSale,
}: CheckoutReceiptProps) {
  const { data: invoice, isLoading, error } = useGetInvoice(invoiceId);

  const handleDownloadPdf = () => {
    if (invoice) {
      generateInvoicePdf(invoice);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center">
        <p className="text-muted-foreground">Loading invoice...</p>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <Alert variant="destructive">
          <AlertDescription>
            {error?.message || "Failed to load invoice"}
          </AlertDescription>
        </Alert>
        <Button onClick={onNewSale} className="w-full mt-4">
          Back to Checkout
        </Button>
      </div>
    );
  }

  const date = new Date(Number(invoice.timestamp) / 1000000);

  return (
    <div className="container mx-auto px-4 py-16 max-w-2xl">
      <Card>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
              <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <CardTitle className="text-2xl">Checkout Complete!</CardTitle>
          <p className="text-muted-foreground">
            Invoice #{invoice.id.toString()}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground text-center">
            {date.toLocaleDateString()} at {date.toLocaleTimeString()}
          </div>

          <Separator />

          <div className="space-y-3">
            {invoice.items.map((item) => (
              <div
                key={item.productCode}
                className="flex justify-between items-start"
              >
                <div className="flex-1">
                  <p className="font-medium">{item.productCode}</p>
                  <p className="text-sm text-muted-foreground">
                    {item.quantity.toString()} ×${" "}
                    {(Number(item.price) / 100).toFixed(2)}
                  </p>
                </div>
                <p className="font-medium">
                  $
                  {((Number(item.quantity) * Number(item.price)) / 100).toFixed(
                    2,
                  )}
                </p>
              </div>
            ))}
          </div>

          <Separator />

          <div className="flex justify-between items-center text-xl font-bold">
            <span>Total:</span>
            <span>${(Number(invoice.total) / 100).toFixed(2)}</span>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button onClick={handleDownloadPdf} className="w-full" size="lg">
            <Download className="w-5 h-5 mr-2" />
            Download PDF Invoice
          </Button>
          <Button onClick={onNewSale} variant="outline" className="w-full">
            <ShoppingCart className="w-4 h-4 mr-2" />
            New Sale
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
