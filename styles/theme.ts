import { createTheme } from "@mui/material/styles";

const cssVar = (name: string) => `var(${name})`;
const motionStandard = cssVar("--motion-standard");

const fontSans =
  "var(--font-sans), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

const palette = {
  primary: {
    main: cssVar("--color-accent"),
    contrastText: "#ffffff",
  },
  text: {
    primary: cssVar("--color-foreground"),
    secondary: cssVar("--color-muted-foreground"),
  },
  background: {
    default: cssVar("--color-background"),
    paper: cssVar("--color-elevated"),
  },
  divider: cssVar("--color-border"),
  action: {
    active: cssVar("--color-foreground"),
    hover: cssVar("--color-control-hover-bg"),
    selected: cssVar("--color-control-active-bg"),
    focus: cssVar("--color-accent-light"),
    disabled: cssVar("--color-muted-foreground"),
  },
};

export const muiTheme = createTheme({
  breakpoints: {
    values: {
      xs: 0,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
    },
  },
  cssVariables: {
    colorSchemeSelector: "class",
    nativeColor: true,
  },
  colorSchemes: {
    light: {
      palette: {
        mode: "light",
        ...palette,
      },
    },
    dark: {
      palette: {
        mode: "dark",
        ...palette,
      },
    },
  },
  shape: {
    borderRadius: 4,
  },
  typography: {
    fontFamily: fontSans,
    button: {
      fontFamily: fontSans,
      fontWeight: 500,
      letterSpacing: 0,
      textTransform: "none",
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: cssVar("--color-background"),
          color: cssVar("--color-foreground"),
        },
      },
    },
    MuiButtonBase: {
      defaultProps: {
        disableRipple: true,
      },
      styleOverrides: {
        root: {
          "&.Mui-focusVisible": {
            outline: `2px solid ${cssVar("--color-accent")}`,
            outlineOffset: 2,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: "none",
          minHeight: 36,
          paddingInline: 14,
          transition: `background-color ${motionStandard}, color ${motionStandard}, border-color ${motionStandard}`,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          color: cssVar("--color-muted-foreground"),
          transition: `background-color ${motionStandard}, color ${motionStandard}, border-color ${motionStandard}`,
          "&:hover": {
            backgroundColor: cssVar("--color-sidebar-hover-bg"),
            color: cssVar("--color-sidebar-hover-text"),
          },
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          borderRadius: 0,
          backgroundImage: "none",
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: cssVar("--color-sidebar-bg"),
          backgroundImage: "none",
          color: cssVar("--color-foreground"),
          borderColor: cssVar("--color-border"),
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(15, 23, 42, 0.24)",
          backdropFilter: "blur(2px)",
        },
      },
    },
    MuiMenu: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        paper: {
          marginTop: 8,
          minWidth: 156,
          border: `1px solid ${cssVar("--color-border")}`,
          borderRadius: 4,
          backgroundColor: cssVar("--color-elevated"),
          backgroundImage: "none",
          boxShadow: cssVar("--box-shadow-medium"),
        },
        list: {
          padding: 4,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          minHeight: 36,
          borderRadius: 3,
          gap: 10,
          fontSize: "0.8125rem",
          color: cssVar("--color-muted-foreground"),
          "&:hover": {
            backgroundColor: cssVar("--color-control-hover-bg"),
            color: cssVar("--color-foreground"),
          },
          "&.Mui-selected": {
            backgroundColor: cssVar("--color-control-active-bg"),
            color: cssVar("--color-foreground"),
          },
          "&.Mui-selected:hover": {
            backgroundColor: cssVar("--color-control-active-hover-bg"),
          },
          "& .MuiListItemIcon-root": {
            minWidth: 20,
            color: "inherit",
          },
          "& .MuiListItemText-primary": {
            fontSize: "0.8125rem",
          },
        },
      },
    },
    MuiList: {
      styleOverrides: {
        root: {
          padding: 0,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          color: "inherit",
          textDecorationColor: cssVar("--color-border"),
          textUnderlineOffset: 4,
          transition: `color ${motionStandard}, text-decoration-color ${motionStandard}`,
          "&:hover": {
            color: cssVar("--color-foreground"),
            textDecorationColor: cssVar("--color-foreground"),
          },
        },
      },
    },
  },
});
