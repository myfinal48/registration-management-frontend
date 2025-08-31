import NextAuth, {NextAuthConfig} from "next-auth";
import Credentials from "next-auth/providers/credentials";
import {getEnv} from "@/lib/env";

// Ajoute une fonction utilitaire pour ouvrir le popup de façon synchrone
export function openOAuth2Popup(provider: string) {
    const width = 500, height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    // Ensure the URL matches your Spring Boot OAuth2 initiation endpoint
    const url = `${getEnv().apiUrl}/auth/${provider}?role=CANDIDATE`; // Corrected path based on Spring Security defaults
    // Ouvre le popup immédiatement (synchrone)
    const popup = window.open(
        url,
        "oauth2_login", // This name is important for re-referencing the window
        `width=${width},height=${height},left=${left},top=${top}`
    );
    return { popup, url };
}

export const authOptions = {
    secret: getEnv().authSecret,
    session: {
        strategy: "jwt",
        maxAge: 24 * 60 * 60, // 24 hours
    },
    providers: [
        Credentials({
            id: "credentials", // Explicitly name this provider "credentials"
            credentials: {
                email: {label: "Email", type: "email"},
                password: {label: "Password", type: "password"},
                // Add token and user credentials for OAuth2 callback
                token: { label: "Token", type: "text", optional: true },
                user: { label: "User Object", type: "text", optional: true }, // User object as JSON string
            },
            authorize: async (credentials) => {
                try {
                    const { email, password, token, user } = credentials as Record<string, string>;

                    // --- Handle OAuth2 callback directly via token/user credentials ---
                    // If token and user are provided, it means this is an OAuth2 login flow
                    if (token && user) {
                        console.log("NextAuth Credentials Provider: Handling OAuth2 callback.");
                        console.log("Received token (first 10 chars):", token.substring(0, 10) + "...");
                        console.log("Received user string:", user);

                        const parsedUser = JSON.parse(user); // Parse the user object string
                        console.log("Parsed user object:", parsedUser);

                        // For OAuth2, we assume the token is already valid from our backend
                        // and the user object contains all necessary details.
                        // No need to call `/auth/login` again for OAuth2 users.
                        return {
                            id: parsedUser.id.toString(),
                            firstName: parsedUser.firstName,
                            lastName: parsedUser.lastName,
                            email: parsedUser.email,
                            role: parsedUser.role?.toUpperCase(),
                            accessToken: token, // This is the JWT from your Spring Boot backend
                        };
                    }

                    // --- Standard credentials login (if no token/user from OAuth2) ---
                    // This block will be executed for traditional email/password logins
                    console.log("NextAuth Credentials Provider: Handling standard login.");
                    const res = await fetch(`${getEnv().apiUrl}/auth/login`, {
                        method: "POST",
                        body: JSON.stringify({ email, password }),
                        headers: {"Content-Type": "application/json"}
                    });

                    if (!res.ok) {
                        const error = await res.json();
                        throw new Error(error.message ?? "Authentication failed");
                    }

                    const {token: backendToken, user: backendUser} = await res.json();
                    return {
                        id: backendUser.id.toString(),
                        firstName: backendUser.firstName,
                        lastName: backendUser.lastName,
                        email: backendUser.email,
                        role: (backendUser.role as string)?.toUpperCase(),
                        accessToken: backendToken,
                    };
                } catch (error) {
                    console.error("Authorization error:", error);
                    return null;
                }
            },
        }),
        // REMOVED: OAuth2Provider
        // The custom OAuth2Provider is removed because LoginForm's useEffect
        // directly listens for the postMessage and then calls `signIn("credentials")`
        // with the received token and user data. This streamlines the flow.
    ],
    callbacks: {
        async jwt({token, user}) {
            // `user` is available on the first sign-in (when `authorize` returns a user object)
            if (user) {
                console.log("NextAuth JWT Callback: User object received:", user);
                token.accessToken = (user as { accessToken?: string }).accessToken;
                token.role = (user as { role?: string }).role?.toUpperCase();
                token.id = (user as { id?: string | number }).id;
                token.email = (user as { email?: string }).email;
                token.firstName = (user as { firstName?: string }).firstName;
                token.lastName = (user as { lastName?: string }).lastName;
            } else {
                console.log("NextAuth JWT Callback: No user object, returning existing token.");
            }
            // If the token has expired, NextAuth might try to refresh it or redirect to login.
            // For now, we rely on `maxAge` and the backend's JWT validity.
            // In a real application, you might add logic here to check token expiry and attempt refresh
            // by making a call to your backend's refresh endpoint if the token is near expiration.
            return token;
        },
        async session({session, token}) {
            // `session.user` is what's exposed to the client via `useSession()`
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = (token.role as string)?.toUpperCase();
                session.user.email = token.email as string; // Pass email to session user
                session.user.firstName = token.firstName as string;
                session.user.lastName = token.lastName as string;
            }
            session.accessToken = token.accessToken as string; // Make accessToken available in session
            console.log("NextAuth Session Callback: Session updated:", session);
            return session;
        },
    },
    pages: {
        signIn: "/login",
    }
} as NextAuthConfig;
const nextAuthInstance = NextAuth(authOptions);

export const {auth, signIn, signOut, handlers} = nextAuthInstance
