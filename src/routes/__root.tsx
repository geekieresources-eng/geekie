import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { setupPwa } from "../pwa-setup";
import { setupOfflineQueue } from "@/lib/offline-queue";
import { InstallPrompt } from "@/components/site/InstallPrompt";
import { OfflineBanner } from "@/components/site/OfflineBanner";
import logo from "@/assets/geekie-logo.png.asset.json";
import ogImage from "@/assets/og-image.jpg";


const ORG_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Geekie I-Solutions Limited",
  url: "/",
  logo: logo.url,
  slogan: "Empowering Minds, Driving Innovations",
  description:
    "A global technology innovation company providing AI, software engineering, data science, cybersecurity, EdTech, and digital transformation solutions.",
  address: {
    "@type": "PostalAddress",
    streetAddress: "No 23 Ezza Road, Opp WDC",
    addressLocality: "Abakaliki",
    addressRegion: "Ebonyi State",
    addressCountry: "NG",
  },
  email: "geekiesolutions@gmail.com",
  sameAs: [
    "https://www.facebook.com/GeekieSolutionsLimited",
    "https://www.instagram.com/geekie.solutionsltd",
    "https://www.x.com/GeekieResources",
    "https://www.linkedin.com/in/christian-akpan-45a04716",
    "https://www.youtube.com/@ChristianAkpanHub",
  ],
};

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-7xl font-bold text-gradient">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link to="/" className="btn-primary">Back to home</Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error: rawError, reset }: { error: unknown; reset: () => void }) {
  const error = rawError instanceof Error ? rawError : new Error(String(rawError));
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. Please try again or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => { router.invalidate(); reset(); }}
            className="btn-primary"
          >
            Try again
          </button>
          <a href="/" className="btn-ghost-light" style={{ color: "var(--foreground)", borderColor: "var(--border)" }}>
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Geekie I-Solutions — Empowering Minds, Driving Innovations" },
      {
        name: "description",
        content:
          "Global technology innovation company building AI, software, data, EdTech, and digital transformation solutions — training 40,000+ professionals across Nigeria and Africa.",
      },
      { name: "author", content: "Geekie I-Solutions Limited" },
      { name: "keywords", content: "Geekie I-Solutions, Christian Akpan, AI Nigeria, software engineering, data science, cybersecurity, EdTech, tech training, digital transformation, Abakaliki" },
      { name: "theme-color", content: "#1a2a6c" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "Geekie" },
      { name: "application-name", content: "Geekie I-Solutions" },
      { property: "og:site_name", content: "Geekie I-Solutions Limited" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Geekie I-Solutions — Empowering Minds, Driving Innovations" },
      { property: "og:description", content: "Global technology innovation company building AI, software, data, EdTech, and digital transformation solutions — training 40,000+ professionals across Nigeria and Africa." },
      { property: "og:image", content: ogImage },
      { property: "og:image:width", content: "1216" },
      { property: "og:image:height", content: "640" },
      { property: "og:image:alt", content: "Geekie I-Solutions Limited" },
      { property: "og:locale", content: "en_US" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@GeekieResources" },
      { name: "twitter:image", content: ogImage },
      { name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1" },
      { name: "twitter:title", content: "Geekie I-Solutions — Empowering Minds, Driving Innovations" },
      { name: "twitter:description", content: "Global technology innovation company building AI, software, data, EdTech, and digital transformation solutions — training 40,000+ professionals across Nigeria and Africa." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/5t1cdtWBWbU9Xob82NHP6rDkZSD3/social-images/social-1783689074103-2024_Graphics_-_logo.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/5t1cdtWBWbU9Xob82NHP6rDkZSD3/social-images/social-1783689074103-2024_Graphics_-_logo.webp" },
    ],
    links: [

      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(ORG_JSONLD),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  useEffect(() => {
    setupPwa();
    setupOfflineQueue();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <InstallPrompt />
      <OfflineBanner />
    </QueryClientProvider>
  );
}
