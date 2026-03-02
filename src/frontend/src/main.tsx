import ReactDOM from "react-dom/client";
import { InternetIdentityProvider } from "./hooks/useInternetIdentity";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "../index.css";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't refetch on window focus — avoids a surge of backend calls
      // every time the user tabs back into the app
      refetchOnWindowFocus: false,
      // Keep data fresh for 30 seconds before considering it stale
      staleTime: 30_000,
      // Retry once on failure instead of the default 3 times
      retry: 1,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <InternetIdentityProvider>
      <App />
    </InternetIdentityProvider>
  </QueryClientProvider>,
);
