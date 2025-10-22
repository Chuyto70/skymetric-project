/* eslint-disable @typescript-eslint/no-explicit-any */
import { cookies } from 'next/headers';

export async function getCurrentUserRole(): Promise<'exporter' | 'forwarder' | null> {
    try {
        const cookieName = process.env.NEXT_COOKIE_NAME || 'skymetrics-auth-token';
        const cookiesRes = await cookies();

        const userData = cookiesRes.get(cookieName)?.value;
        if (!userData) return null;

        const token = JSON.parse(userData);
        return token?.user_type || null;
    } catch (error) {
        console.error('Error getting user role:', error);
        return null;
    }
}

export function hasPermission(userRole: string | null, requiredRoles: string[]): boolean {
    if (!userRole) return false;
    return requiredRoles.includes(userRole);
}