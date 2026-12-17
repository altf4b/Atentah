import { createContext, useContext } from "react";

export const FocusContext = createContext(null);
export const useFocus = () => useContext(FocusContext);