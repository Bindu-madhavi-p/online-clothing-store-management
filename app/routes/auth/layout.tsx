import { Outlet, type LoaderFunctionArgs } from "react-router";
import { Card, CardContent } from "~/components/ui/card";
import { validateUserRole } from "~/lib/session.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await validateUserRole(request, null);
};

export default function AuthLayout() {
  return (
    <div className="h-screen flex">
      {/* Left Section - Branding */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 flex-col items-center justify-center p-8 relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          {/* Fashion-themed decorative elements */}
          <div className="absolute top-1/4 -left-10 w-40 h-40 rounded-full bg-white/10 backdrop-blur-sm" />
          <div className="absolute bottom-1/4 -right-10 w-60 h-60 rounded-full bg-white/10 backdrop-blur-sm" />
          <div className="absolute top-3/4 left-1/3 w-20 h-20 rounded-full bg-white/10 backdrop-blur-sm" />
          <div className="absolute top-1/2 right-1/4 w-32 h-32 rounded-full bg-white/5 backdrop-blur-sm" />
        </div>
        <div className="relative z-10 text-center space-y-8 text-white">
          <div className="space-y-4">
            <div className="mx-auto w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
              <svg
                className="w-10 h-10"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            </div>
            <h1 className="text-5xl font-bold tracking-tight">Fashion Store</h1>
            <p className="text-xl text-white/90 max-w-md font-light">
              Discover your perfect style with our curated collection of fashion
              essentials
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 mt-12 max-w-lg">
            <div className="p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-3 mx-auto">
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Premium Quality</h3>
              <p className="text-sm text-white/80">
                Handpicked fashion items from top brands
              </p>
            </div>
            <div className="p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mb-3 mx-auto">
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
              </div>
              <h3 className="font-semibold text-lg mb-2">Fast Delivery</h3>
              <p className="text-sm text-white/80">
                Quick and secure shipping to your doorstep
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section - Form */}
      <div className="flex-1 flex items-start justify-center p-6 overflow-y-auto bg-gray-50">
        <Card className="w-full max-w-md shadow-2xl border-0 bg-white/80 backdrop-blur-sm my-8">
          <CardContent className="p-8">
            <Outlet />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
