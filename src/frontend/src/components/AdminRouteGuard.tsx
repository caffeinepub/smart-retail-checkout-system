import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useIsAdmin } from "../hooks/useQueries";

interface AdminRouteGuardProps {
  children: ReactNode;
}

export default function AdminRouteGuard({ children }: AdminRouteGuardProps) {
  const navigate = useNavigate();
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const { data: isAdmin, isLoading: isCheckingAdmin } = useIsAdmin();

  const isAuthenticated = !!identity;

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <div className="text-center space-y-6">
          <ShieldAlert className="w-16 h-16 mx-auto text-muted-foreground" />
          <div>
            <h2 className="text-2xl font-bold mb-2">Authentication Required</h2>
            <p className="text-muted-foreground">
              You must be logged in to access the admin area.
            </p>
          </div>
          <div className="space-y-2">
            <Button onClick={login} disabled={isLoggingIn} className="w-full">
              {isLoggingIn ? "Logging in..." : "Login to Continue"}
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate({ to: "/" })}
              className="w-full"
            >
              Back to Checkout
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (isCheckingAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground">Checking permissions...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-md">
        <Alert variant="destructive">
          <ShieldAlert className="w-4 h-4" />
          <AlertDescription className="ml-2">
            <strong>Access Denied</strong>
            <p className="mt-2">
              You do not have permission to access the admin area.
            </p>
          </AlertDescription>
        </Alert>
        <Button
          variant="outline"
          onClick={() => navigate({ to: "/" })}
          className="w-full mt-4"
        >
          Back to Checkout
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
