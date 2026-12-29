import { createContext } from "react";

/** What screen readers call the figure. Set by <Chart>. On its own so pages without charts don't load D3. */
export const LabelContext = createContext("");
