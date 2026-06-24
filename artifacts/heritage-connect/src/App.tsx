import { useEffect, useRef } from "react";
import { ClerkProvider, Show, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { Switch, Route, useLocation, Router as WouterRouter, Redirect } from "wouter";
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/home";
import SignInPage from "@/pages/sign-in";
import SignUpPage from "@/pages/sign-up";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Families from "@/pages/families";
import FamilyDetail from "@/pages/family-detail";
import FamilyTree from "@/pages/family-tree";
import PersonProfile from "@/pages/person-profile";
import Search from "@/pages/search";
import Discovery from "@/pages/discovery";
import GedcomPage from "@/pages/gedcom";

import { AppLayout } from "@/components/layout";

// Dummy pages for remaining
const FamilyGallery = () => <AppLayout><div className="p-8">Family Gallery</div></AppLayout>;
const FamilyTimeline = () => <AppLayout><div className="p-8">Family Timeline</div></AppLayout>;
const PersonNew = () => <AppLayout><div className="p-8">Person New</div></AppLayout>;

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#1877f2",
    colorForeground: "#050505",
    colorMutedForeground: "#65676b",
    colorBackground: "#ffffff",
    colorInput: "#e4e6eb",
    colorInputForeground: "#050505",
    colorNeutral: "#ccd0d5",
    colorDanger: "#e41e3f",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
    borderRadius: "0.5rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-xl w-[440px] max-w-full overflow-hidden border border-[#ccd0d5] shadow-xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-2xl font-bold text-[#050505]",
    headerSubtitle: "text-[#65676b]",
    socialButtonsBlockButtonText: "text-[#050505] font-medium",
    formFieldLabel: "text-[#050505] font-medium",
    footerActionLink: "text-[#1877f2] hover:text-[#1877f2]/80 font-medium",
    footerActionText: "text-[#65676b]",
    dividerText: "text-[#65676b]",
    identityPreviewEditButton: "text-[#1877f2] hover:text-[#1877f2]/80",
    formFieldSuccessText: "text-[#1877f2]",
    alertText: "text-[#e41e3f]",
    logoBox: "mb-6",
    logoImage: "w-12 h-12 rounded-full",
    socialButtonsBlockButton: "border border-[#ccd0d5] hover:bg-[#f0f2f5] text-[#050505] rounded-lg",
    formButtonPrimary: "bg-[#1877f2] hover:bg-[#166fe5] text-white font-semibold rounded-lg",
    formFieldInput: "bg-white border-[#ccd0d5] text-[#050505] rounded-lg focus:border-[#1877f2] focus:ring-[#1877f2]",
    footerAction: "mt-6",
    dividerLine: "bg-[#ccd0d5]",
    alert: "bg-[#e41e3f]/10 border-[#e41e3f]/20 text-[#e41e3f] rounded-lg",
    otpCodeFieldInput: "bg-white border-[#ccd0d5] text-[#050505] rounded-lg focus:border-[#1877f2] focus:ring-[#1877f2]",
    formFieldRow: "mb-4",
    main: "w-full",
  },
};

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <Home />
      </Show>
    </>
  );
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  return (
    <>
      <Show when="signed-in">
        <Component />
      </Show>
      <Show when="signed-out">
        <Redirect to="/" />
      </Show>
    </>
  );
}

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const queryClient = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        queryClient.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, queryClient]);

  return null;
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: {
          start: {
            title: "Welcome back",
            subtitle: "Sign in to access your account",
          },
        },
        signUp: {
          start: {
            title: "Create your account",
            subtitle: "Begin documenting your history",
          },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            
            <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
            <Route path="/families"><ProtectedRoute component={Families} /></Route>
            <Route path="/families/:id"><ProtectedRoute component={FamilyDetail} /></Route>
            <Route path="/families/:id/tree"><ProtectedRoute component={FamilyTree} /></Route>
            <Route path="/families/:id/gallery"><ProtectedRoute component={FamilyGallery} /></Route>
            <Route path="/families/:id/timeline"><ProtectedRoute component={FamilyTimeline} /></Route>
            <Route path="/persons/new"><ProtectedRoute component={PersonNew} /></Route>
            <Route path="/persons/:id"><ProtectedRoute component={PersonProfile} /></Route>
            <Route path="/search"><ProtectedRoute component={Search} /></Route>
            <Route path="/discovery"><ProtectedRoute component={Discovery} /></Route>
            <Route path="/gedcom"><ProtectedRoute component={GedcomPage} /></Route>

            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;