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
    colorPrimary: "hsl(16 47% 37%)",
    colorForeground: "hsl(24 20% 15%)",
    colorMutedForeground: "hsl(24 13% 37%)",
    colorBackground: "hsl(40 33% 98%)",
    colorInput: "hsl(35 24% 80%)",
    colorInputForeground: "hsl(24 20% 15%)",
    colorNeutral: "hsl(35 24% 80%)",
    colorDanger: "hsl(0 65% 45%)",
    fontFamily: "'Playfair Display', serif",
    borderRadius: "0.25rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#FDFBF8] rounded-xl w-[440px] max-w-full overflow-hidden border border-[#DBCDBB] shadow-xl shadow-[#2D241E]/10",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-serif text-2xl font-bold text-[#2D241E]",
    headerSubtitle: "text-[#6B5C52]",
    socialButtonsBlockButtonText: "text-[#2D241E] font-medium",
    formFieldLabel: "text-[#2D241E] font-medium",
    footerActionLink: "text-[#8C4A32] hover:text-[#8C4A32]/80 font-medium",
    footerActionText: "text-[#6B5C52]",
    dividerText: "text-[#6B5C52]",
    identityPreviewEditButton: "text-[#8C4A32] hover:text-[#8C4A32]/80",
    formFieldSuccessText: "text-[#4A5D4E]",
    alertText: "text-[#D92D20]",
    logoBox: "mb-6",
    logoImage: "w-12 h-12 rounded-md",
    socialButtonsBlockButton: "border border-[#DBCDBB] hover:bg-[#EBE4DA] text-[#2D241E] rounded-md",
    formButtonPrimary: "bg-[#8C4A32] hover:bg-[#8C4A32]/90 text-white font-medium rounded-md",
    formFieldInput: "bg-[#FDFBF8] border-[#DBCDBB] text-[#2D241E] rounded-md focus:border-[#8C4A32] focus:ring-[#8C4A32]",
    footerAction: "mt-6",
    dividerLine: "bg-[#DBCDBB]",
    alert: "bg-[#D92D20]/10 border-[#D92D20]/20 text-[#D92D20] rounded-md",
    otpCodeFieldInput: "bg-[#FDFBF8] border-[#DBCDBB] text-[#2D241E] rounded-md focus:border-[#8C4A32] focus:ring-[#8C4A32]",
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