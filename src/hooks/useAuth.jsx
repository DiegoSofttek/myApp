import { createContext, useContext, useEffect, useMemo } from "react";
import { logoutFirebase, userListener } from "../config/authCall";
import useLocalStorage from "./useLocalStorage";

//Inicializamos el contexto vacío
export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    //Null es como si estuviera no logueado
    const [user, setUser] = useLocalStorage('user', null);

    useEffect(() => {
        // Mantener sincronizado el estado autenticado desde el montaje inicial.
        return userListener(setUser);
    }, [setUser]);

    const logout = () => {
        logoutFirebase();
        setUser(null);
    }

    const value = useMemo(
        () => ({
            user,
            logout
        }),
        [user]
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
    return useContext(AuthContext);
}