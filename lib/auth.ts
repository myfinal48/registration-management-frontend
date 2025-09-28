import NextAuth, {NextAuthConfig} from "next-auth";
import Credentials from "next-auth/providers/credentials";
import {getEnv} from "@/lib/env";

export function openOAuth2Popup(provider: string) {
    const width = 500, height = 600;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;
    const url = `${getEnv().apiUrl}/auth/${provider}?role=CANDIDATE`; 
    const popup = window.open(
        url,
        "oauth2_login", 
        `width=${width},height=${height},left=${left},top=${top}`
    );
    return { popup, url };
}

export const authOptions = {
    secret: getEnv().authSecret,
    session: {
        strategy: "jwt",
        maxAge: 24 * 60 * 60, 
    },
    providers: [
        Credentials({
            id: "credentials", 
            credentials: {
                email: {label: "Email", type: "email"},
                password: {label: "Password", type: "password"},
                token: { label: "Token", type: "text", optional: true },
                user: { label: "User Object", type: "text", optional: true }, 
            },
            authorize: async (credentials) => {
                try {
                    const { email, password, token, user } = credentials as Record<string, string>;

                    if (token && user) {
                        const parsedUser = JSON.parse(user); 
                        return {
                            id: parsedUser.id.toString(),
                            firstName: parsedUser.firstName,
                            lastName: parsedUser.lastName,
                            email: parsedUser.email,
                            role: parsedUser.role?.toUpperCase(),
                            accessToken: token, 
                        };
                    }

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
    ],
    callbacks: {
        async jwt({token, user}) {
            if (user) {
                token.accessToken = (user as { accessToken?: string }).accessToken;
                token.role = (user as { role?: string }).role?.toUpperCase();
                token.id = (user as { id?: string | number }).id;
                token.email = (user as { email?: string }).email;
                token.firstName = (user as { firstName?: string }).firstName;
                token.lastName = (user as { lastName?: string }).lastName;
            }
            return token;
        },
        async session({session, token}) {
            if (session.user) {
                session.user.id = token.id as string;
                session.user.role = (token.role as string)?.toUpperCase();
                session.user.email = token.email as string; 
                session.user.firstName = token.firstName as string;
                session.user.lastName = token.lastName as string;
            }
            session.accessToken = token.accessToken as string; 
            return session;
        },
    },
    pages: {
        signIn: "/login",
    }
} as NextAuthConfig;
const nextAuthInstance = NextAuth(authOptions);

export const {auth, signIn, signOut, handlers} = nextAuthInstance
