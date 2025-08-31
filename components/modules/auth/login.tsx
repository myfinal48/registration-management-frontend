"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { signIn } from "next-auth/react"
import { openOAuth2Popup } from "@/lib/auth" // Assurez-vous que ce chemin est correct
import { useRouter,useSearchParams } from "next/navigation"
import { useState, useEffect } from "react" // Import useEffect
import { Info, User, Shield, Eye, EyeOff, Clipboard } from "lucide-react"
import { SubmitButton } from "@/components/global" // Assurez-vous que ce composant existe

const LoginSchema = z.object({
    email: z.string().email("Valid email is required"),
    password: z.string().min(1, "Password is required"),
})

export function LoginForm() {
    const testAccounts = [
        { role: "ADMIN", email: "admin@admin.com", password: "password", name: "Admin User", icon: Shield },
        { role: "CANDIDATE", email: "candidate@candidate.com", password: "password", name: "Loïc Tamo", icon: User },
        { role: "AGENT", email: "agent@agent.com", password: "password", name: "Vincent Onana", icon: Clipboard },
        { role: "FINANCIAL", email: "financial@financial.com", password: "password", name: "Yannick Homsi", icon: Info },
    ]
    const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<string | null>(null)
  const [oauthPopup, setOauthPopup] = useState<Window | null>(null);
  const [authCompleted, setAuthCompleted] = useState(false);
  const searchParams = useSearchParams();

    const form = useForm<z.infer<typeof LoginSchema>>({
        resolver: zodResolver(LoginSchema),
        defaultValues: { email: "", password: "" },
    })

    const router = useRouter()

  // Préremplit le formulaire si email et password sont dans l'URL
  useEffect(() => {
    const email = searchParams.get("email");
    const password = searchParams.get("password");
    if (email) form.setValue("email", email);
    if (password) form.setValue("password", password);
  }, [searchParams, form]);

    const fillTestAccount = (email: string, password: string) => {
        form.setValue("email", email)
        form.setValue("password", password)
    }

    async function onSubmit(data: z.infer<typeof LoginSchema>) {
        setLoading(true)
        try {
            const result = await signIn("credentials", {
                redirect: false,
                ...data,
            })

            if (result?.error) {
                throw new Error(result.error)
            }

            if (result?.ok) {
                toast.success("🎉 Connexion réussie!", {
          description: "Bienvenue sur Mongo!",
                })
                router.push("/dashboard")
            }
        } catch (error: unknown) {
            const errorMessage = error instanceof Error ? error.message : "Une erreur est survenue"
            toast.error("Authentication Failed", {
                description: errorMessage === "CredentialsSignin" ? "Email ou mot de passe incorrect" : "Une erreur est survenue",
            })
        } finally {
            setLoading(false)
        }
    }

  // This useEffect handles the postMessage from the OAuth2 popup
  useEffect(() => {
    const handleOAuthCallback = async (event: MessageEvent) => {
      console.log("LoginForm useEffect: Message received from OAuth2 popup:", event);
      console.log("LoginForm useEffect: Event origin:", event.origin);
      console.log("LoginForm useEffect: Event data (raw):", event.data);

      // IMPORTANT: Validate the origin for security!
      // Replace 'http://localhost:8080' with your actual backend URL in production
      // If your backend sends '*' as targetOrigin, event.origin might be the protocol + domain of the *popup window* itself
      // or 'null' if it's a file:// origin.
      // For robust development, you might allow 'null' and your backend's URL.
      const expectedBackendOrigin = new URL(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').origin; // Assuming NEXT_PUBLIC_API_URL is your backend URL
      const allowedOrigins = [
        expectedBackendOrigin,
        // Add any other specific origins if needed, e.g., 'https://your-production-backend.com'
      ];

      // Allow 'null' origin during local development if the popup is served from a file:// or similar
      if (!allowedOrigins.includes(event.origin) && event.origin !== 'null') {
        console.warn("LoginForm useEffect: Message received from untrusted origin:", event.origin);
        // Optionally, show a toast for security warning, but don't block the flow if it's a dev setup issue
        // toast.error("Security Warning: Message from untrusted source.");
        return; // Ignore messages from untrusted origins
      }

      // Dismiss the initial loading toast
      toast.dismiss();

      let data;
      try {
        // The backend sends a JSON string, so parse it
        data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        console.log("LoginForm useEffect: Parsed data:", data);
      } catch (e) {
        console.error("LoginForm useEffect: Failed to parse OAuth2 message data:", e);
        toast.error("Erreur de traitement de la réponse OAuth2.");
        setOauthLoading(null);
        return;
      }

      // Check if the received data has the expected 'token' and 'user' properties
      if (data && typeof data.token === 'string' && data.user && typeof data.user === 'object') {
        setAuthCompleted(true);
        console.log("LoginForm useEffect: Valid token and user data received.");
        toast.success("Connexion OAuth2 réussie !", {
          description: `Bienvenue, ${data.user.firstName || data.user.email}!`,
        });

        // Call NextAuth's signIn with the received credentials
        // Pass the token and the stringified user object to the "credentials" provider
        const nextAuthResult = await signIn("credentials", {
          redirect: false,
          // We pass the token and user object directly here
          token: data.token,
          user: JSON.stringify(data.user), // Stringify the user object for credentials
        });

        console.log("LoginForm useEffect: NextAuth signIn result:", nextAuthResult);

        if (nextAuthResult?.ok) {
          router.push("/dashboard");
        } else {
          console.error("LoginForm useEffect: NextAuth signIn with OAuth2 data failed:", nextAuthResult?.error);
          toast.error("Échec de la mise à jour de la session après connexion OAuth2.");
        }

      } else if (data?.error) {
        console.error("LoginForm useEffect: OAuth2 error received from backend:", data.error);
        toast.error(`Échec de la connexion OAuth2: ${data.error}`);
      } else {
        // On ignore tous les autres messages silencieusement
        return;
      }
      setOauthLoading(null);
    };

    // Add the event listener when the component mounts
    window.addEventListener("message", handleOAuthCallback);

    // Clean up the event listener when the component unmounts
    return () => {
      window.removeEventListener("message", handleOAuthCallback);
    };
  }, [router]); // Add router to dependency array

  // Ajoute un effet pour détecter la fermeture du popup sans connexion
  useEffect(() => {
    if (!oauthLoading) return;
    let interval: NodeJS.Timeout | null = null;
    // On patch openOAuth2Popup pour garder une référence au popup
    const originalOpenOAuth2Popup = openOAuth2Popup;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).__lastOAuth2Popup = null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).openOAuth2Popup = (provider: string) => {
      const result = originalOpenOAuth2Popup(provider);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).__lastOAuth2Popup = result.popup;
      return result;
    };
    // Démarre l'intervalle de surveillance
    interval = setInterval(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const popup = (window as any).__lastOAuth2Popup as Window | null;
      if (popup?.closed) {
        setOauthLoading(null);
        toast.dismiss();
        toast.error("Connexion annulée ou non terminée.");
        clearInterval(interval!);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (window as any).__lastOAuth2Popup = null;
      }
    }, 400);
    // Nettoyage
    return () => {
      if (interval) clearInterval(interval);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).openOAuth2Popup = originalOpenOAuth2Popup;
    };
  }, [oauthLoading]);

  // Ajoute ce useEffect pour surveiller la fermeture du popup
  useEffect(() => {
    if (!oauthPopup || !oauthLoading) return;
    const interval = setInterval(() => {
      if (oauthPopup.closed) {
        if (!authCompleted) {
          setOauthLoading(null);
          toast.dismiss();
          toast.error("Connexion annulée ou non terminée.");
        }
        setOauthPopup(null);
        clearInterval(interval);
      }
    }, 400);
    return () => clearInterval(interval);
  }, [oauthPopup, oauthLoading, authCompleted]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
            <div className="w-full max-w-md md:max-w-full flex flex-col md:flex-row md:justify-center gap-6">
        <Card className="shadow-lg w-full md:max-w-md grid items-center">
                    <CardHeader className="space-y-1 text-center">
                        <CardTitle className="text-2xl font-bold">Connexion</CardTitle>
                        <CardDescription>Connectez-vous à votre compte Mongo</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
            {/* Boutons OAuth2 */}
            <div className="flex flex-col gap-3">
                <Button
                    type="button"
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2"
                    disabled={loading || !!oauthLoading}
                    onClick={() => {
                        setOauthLoading("google");
                        toast.loading("Connexion avec Google en cours...");
                        const { popup } = openOAuth2Popup("google");
                        setOauthPopup(popup);
                        if (!popup) {
                            toast.dismiss();
                            toast.error("Impossible d'ouvrir la fenêtre Google");
                            setOauthLoading(null);
                        }
                    }}
                >
                    <svg width="20" height="20" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><g clipPath="url(#clip0_17_40)"><path d="M47.532 24.552c0-1.636-.146-3.2-.418-4.704H24.48v9.02h12.98c-.56 3.02-2.24 5.58-4.78 7.3v6.06h7.74c4.54-4.18 7.11-10.34 7.11-17.676z" fill="#4285F4"/><path d="M24.48 48c6.48 0 11.92-2.14 15.89-5.82l-7.74-6.06c-2.14 1.44-4.88 2.3-8.15 2.3-6.26 0-11.56-4.22-13.46-9.9H2.5v6.22C6.46 43.78 14.7 48 24.48 48z" fill="#34A853"/><path d="M11.02 28.52A14.98 14.98 0 019.1 24c0-1.58.28-3.12.78-4.52v-6.22H2.5A23.98 23.98 0 000 24c0 3.98.96 7.76 2.5 11.22l8.52-6.7z" fill="#FBBC05"/><path d="M24.48 9.54c3.52 0 6.64 1.22 9.12 3.62l6.82-6.82C36.4 2.14 30.96 0 24.48 0 14.7 0 6.46 4.22 2.5 10.78l8.52 6.7c1.9-5.68 7.2-9.9 13.46-9.9z" fill="#EA4335"/></g><defs><clipPath id="clip0_17_40"><path fill="#fff" d="M0 0h48v48H0z"/></clipPath></defs></svg>
                    {oauthLoading === "google" ? "Connexion..." : "Connexion avec Google"}
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    className="w-full flex items-center justify-center gap-2"
                    disabled={loading || !!oauthLoading}
                    onClick={() => {
                        setOauthLoading("github");
                        toast.loading("Connexion avec GitHub en cours...");
                        const { popup } = openOAuth2Popup("github");
                        setOauthPopup(popup);
                        if (!popup) {
                            toast.dismiss();
                            toast.error("Impossible d'ouvrir la fenêtre GitHub");
                            setOauthLoading(null);
                        }
                    }}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.184 6.839 9.504.5.092.682-.217.682-.482 0-.237-.009-.868-.014-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.004.07 1.532 1.032 1.532 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.221-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.748-1.025 2.748-1.025.546 1.378.202 2.397.1 2.65.64.7 1.028 1.595 1.028 2.688 0 3.847-2.337 4.695-4.566 4.944.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.749 0 .267.18.577.688.48C19.138 20.2 22 16.448 22 12.021 22 6.484 17.523 2 12 2z" fill="#181717"/></svg>
                    {oauthLoading === "github" ? "Connexion..." : "Connexion avec GitHub"}
                </Button>
            </div>
            {/* Fin boutons OAuth2 */}
                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Adresse email</FormLabel>
                                            <FormControl>
                                                <Input
                                                    type="email"
                                                    placeholder="votre@email.com"
                                                    {...field}
                                                    disabled={loading}
                                                    className="h-11"
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="password"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Mot de passe</FormLabel>
                                            <FormControl>
                                                <div className="relative">
                                                    <Input
                                                        type={showPassword ? "text" : "password"}
                                                        placeholder="••••••••"
                                                        {...field}
                                                        disabled={loading}
                                                        className="h-11 pr-10"
                                                    />
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        disabled={loading}
                                                    >
                                                        {showPassword ? (
                                                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                                                        ) : (
                                                            <Eye className="h-4 w-4 text-muted-foreground" />
                                                        )}
                                                        <span className="sr-only">
                              {showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                            </span>
                                                    </Button>
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <SubmitButton className="w-full h-11 mt-6" loading={loading} label="Se connecter" />
                    {/* Lien vers la page d'inscription déplacé ici */}
                    <div className="w-full text-center mt-2">
                      <span className="text-muted-foreground">Pas de compte ? </span>
                      <button
                        type="button"
                        className="text-primary underline hover:no-underline font-medium ml-1 cursor-pointer"
                        onClick={() => router.push("/register")}
                      >
                        Créer un compte
                      </button>
                    </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>

                <Card className="shadow-lg">
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-2">
                            <Info className="h-4 w-4 text-muted-foreground" />
                            <CardTitle className="text-lg">Comptes de démonstration</CardTitle>
                        </div>
                        <CardDescription>Utilisez ces comptes pour tester l&apos;application</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {testAccounts.map((account, index) => {
                            const IconComponent = account.icon
                            return (
                                <div key={account.email}>
                                    <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                                                <IconComponent className="h-4 w-4 text-primary" />
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium leading-none">{account.role}</p>
                                                <p className="text-xs text-muted-foreground">{account.name}</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => fillTestAccount(account.email, account.password)}
                                            disabled={loading}
                                            className="shrink-0"
                                        >
                                            Utiliser
                                        </Button>
                                    </div>
                                    {index < testAccounts.length - 1 && <Separator className="my-3" />}
                                </div>
                            )
                        })}
                    </CardContent>
                </Card>
            </div>
        </div >
    )
}
