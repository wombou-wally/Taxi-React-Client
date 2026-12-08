import { createContext } from "react";
import type { Profile } from "../lib/types";

export interface AuthContextValue
{
    profile : Profile | null;
    login(email:string,password:string) : Promise<Profile>;
    logout() : void;
    loading : boolean;
}
export const AuthContext = createContext<AuthContextValue | null>(null);
