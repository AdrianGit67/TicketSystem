import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

WebBrowser.maybeCompleteAuthSession();

const ISSUER = process.env.EXPO_PUBLIC_KEYCLOAK_ISSUER!;
const CLIENT_ID = process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID!;

type Auth = {
    token: string | null;
    username: string | null;
    roles: string[];
    login: () => void;
    logout: () => void;
};

const AuthContext = createContext<Auth | null>(null);

function readToken(token: string) {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
    const payload = JSON.parse(atob(padded));
    return {
        username: payload.preferred_username as string,
        roles: (payload.roles ?? []) as string[],
        exp: payload.exp as number,
    };
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const discovery = AuthSession.useAutoDiscovery(ISSUER);
    const redirectUri = AuthSession.makeRedirectUri({ scheme: "ticketsystemapp" });
    const [request, response, promptAsync] = AuthSession.useAuthRequest(
        { clientId: CLIENT_ID, redirectUri, scopes: ["openid", "profile"] },
        discovery
    );
    const [token, setToken] = useState<string | null>(null);
    const [idToken, setIdToken] = useState<string | null>(null);
    const [refreshToken, setRefreshToken] = useState<string | null>(null);

    useEffect(() => {
        async function exchangeCode() {
            if (response?.type !== "success" || !discovery || !request?.codeVerifier) {
                return;
            }
            try {
                const result = await AuthSession.exchangeCodeAsync(
                    {
                        clientId: CLIENT_ID,
                        redirectUri,
                        code: response.params.code,
                        extraParams: { code_verifier: request.codeVerifier },
                    },
                    discovery
                );
                setToken(result.accessToken);
                setIdToken(result.idToken ?? null);
                setRefreshToken(result.refreshToken ?? null);

            } catch (e) {
                console.warn("Nie udało się pobrać tokena", e);
            }
        }
        exchangeCode();
    }, [response]);
    useEffect(() => {
        if (!token || !refreshToken || !discovery) return;

        const expiresAt = readToken(token).exp * 1000;
        const delay = Math.max(expiresAt - Date.now() - 30 * 1000, 0);

        const timer = setTimeout(async () => {
            try {
                const result = await AuthSession.refreshAsync(
                    { clientId: CLIENT_ID, refreshToken },
                    discovery
                );
                setToken(result.accessToken);
                setRefreshToken(result.refreshToken ?? refreshToken);
                if (result.idToken) setIdToken(result.idToken);
            } catch {
                setToken(null);
                setIdToken(null);
                setRefreshToken(null);
            }
        }, delay);

        return () => clearTimeout(timer);
    }, [token, refreshToken, discovery]);
    async function logout() {
        try {
            if (discovery?.endSessionEndpoint && idToken) {
                const url =
                    `${discovery.endSessionEndpoint}?client_id=${CLIENT_ID}` +
                    `&id_token_hint=${idToken}` +
                    `&post_logout_redirect_uri=${encodeURIComponent(redirectUri)}`;
                await WebBrowser.openAuthSessionAsync(url, redirectUri);
            }
        } finally {
            // Nawet gdy okno Keycloaka się nie otworzy (np. zablokowane), aplikacja musi zapomnieć użytkownika.
            setToken(null);
            setIdToken(null);
            setRefreshToken(null);
        }
    }
    const info = token ? readToken(token) : null;
    return (
        <AuthContext.Provider
            value={{
                token,
                username: info ? info.username : null,
                roles: info ? info.roles : [],
                login: () => {
                    if (request) promptAsync();
                },
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const auth = useContext(AuthContext);
    if (!auth) {
        throw new Error("useAuth musi być użyte wewnątrz AuthProvider");
    }
    return auth;
}