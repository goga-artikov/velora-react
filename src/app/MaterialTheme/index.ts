import { createTheme } from "@mui/material/styles";
import { common } from "@mui/material/colors";
import shadow from "./shadow";
import typography from "./typography";

/**
 * VELORA THEME (Skiincare uslubi: oq, qora, iliq amber)
 */
const light = {
  palette: {
    type: "light",
    background: {
      default: "#f3f1ee",
      paper: common.white,
    },
    primary: {
      contrastText: "#ffffff",
      main: "#121212",
    },
    secondary: {
      contrastText: "#121212",
      main: "#c8875a",
    },
    text: {
      primary: "#121212",
      secondary: "#6b6b6b",
      dark: common.black,
    },
  },
  shape: { borderRadius: 14 },
  components: {
    MuiContainer: {
      styleOverrides: {
        root: {
          height: "100%",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          borderRadius: 999,
          fontWeight: 500,
          boxShadow: "none",
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        html: { height: "100%" },
        body: { background: "#f3f1ee", height: "100%", minHeight: "100%" },
      },
    },
  },
  shadow,
  typography: {
    ...typography,
    fontFamily: '"Manrope", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
  },
};

// A custom theme for this app
let theme = createTheme(light);
theme = createTheme(theme, {
  components: {
    MuiContainer: {
      styleOverrides: {
        maxWidthLg: {
          [theme.breakpoints.up("lg")]: {
            maxWidth: "1300px",
          },
        },
      },
    },
  },
});

export default theme;
