"use client";

import { UserProfileModel } from "@/lib/models/user-model";
import { UserOperation } from "@/lib/operations/user-operation";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import {
	createContext,
	ReactNode,
	useContext,
	useEffect,
	useState,
} from "react";

const UserContext = createContext<UserContextType | null>(null);

export interface UserProviderProps {
	children: ReactNode;
}

export interface UserContextType {
	user: User | null;
	profile: UserProfileModel | null;
	loading: boolean;
	error: string | null;
	refreshProfile: () => Promise<void>;
}

export function UserProvider({ children }: UserProviderProps) {
	const [user, setUser] = useState<User | null>(null);
	const [profile, setProfile] = useState<UserProfileModel | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	const userOperation = new UserOperation();

	const fetchUserAndProfile = async () => {
		try {
			setError(null);
			const supabase = createClient();

			// Get user
			const { data: userData, error: userError } =
				await supabase.auth.getUser();

			if (userError) throw userError;

			if (!userData.user) {
				setUser(null);
				setProfile(null);
				return;
			}

			setUser(userData.user);

			// Get profile
			const profileData = await userOperation.getProfileByUserId(
				userData.user.id
			);

			setProfile(profileData);
		} catch (err) {
			console.error("Error fetching user data:", err);
			setError(
				err instanceof Error ? err.message : "Failed to fetch user data"
			);
			setUser(null);
			setProfile(null);
		} finally {
			setLoading(false);
		}
	};

	const refreshProfile = async () => {
		if (!user) return;

		try {
			setError(null);
			const supabase = createClient();

			const profileData = await userOperation.getProfileByUserId(user.id);

			setProfile(profileData);
		} catch (err) {
			throw err;
			console.error("Error refreshing profile:", err);
			setError(
				err instanceof Error ? err.message : "Failed to refresh profile"
			);
		}
	};

	useEffect(() => {
		const supabase = createClient();

		// Initial fetch
		fetchUserAndProfile();

		// Listen for auth changes
		const {
			data: { subscription },
		} = supabase.auth.onAuthStateChange((event, session) => {
			if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
				fetchUserAndProfile();
			} else if (event === "SIGNED_OUT") {
				setUser(null);
				setProfile(null);
				setLoading(false);
			}
		});

		return () => subscription.unsubscribe();
	}, []);

	const value: UserContextType = {
		user,
		profile,
		loading,
		error,
		refreshProfile,
	};

	return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
	const context = useContext(UserContext);
	if (!context) {
		throw new Error("useUser must be used within a UserProvider");
	}
	return context;
}
