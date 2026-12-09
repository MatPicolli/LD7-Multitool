// O bundle do Relevo é um script clássico que lê window.React; ele precisa existir antes do import.
import "./react-global";
import "./bundle.js";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "./tokens.css";
import "./bundle.css";

export type { IconName, Tone } from "./types";

export const { Button, IconButton, Card, Badge, Alert, Icon, TextField, SearchField, Select, Checkbox, RadioGroup, Toggle, Tabs, ProgressBar } =
  window.Relevo;
