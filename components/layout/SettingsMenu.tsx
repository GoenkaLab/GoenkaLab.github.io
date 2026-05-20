"use client";

import { useState, type MouseEvent } from "react";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import ComputerOutlinedIcon from "@mui/icons-material/ComputerOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import ViewSidebarOutlinedIcon from "@mui/icons-material/ViewSidebarOutlined";
import WebAssetOutlinedIcon from "@mui/icons-material/WebAssetOutlined";
import { useColorScheme } from "@mui/material/styles";
import { useLabSettings, type NavLayout } from "./LabSettingsProvider";

type Theme = "light" | "dark" | "system";

const themeOptions: Array<{
  key: Theme;
  label: string;
  description?: string;
  icon: typeof LightModeOutlinedIcon;
}> = [
  {
    key: "light",
    label: "Light",
    icon: LightModeOutlinedIcon,
  },
  {
    key: "dark",
    label: "Dark",
    icon: DarkModeOutlinedIcon,
  },
  {
    key: "system",
    label: "System",
    description: "Match your device preference.",
    icon: ComputerOutlinedIcon,
  },
];

const navOptions: Array<{
  key: NavLayout;
  label: string;
  description?: string;
  icon: typeof WebAssetOutlinedIcon;
}> = [
  {
    key: "topbar",
    label: "Top bar",
    icon: WebAssetOutlinedIcon,
  },
  {
    key: "sidebar",
    label: "Side bar",
    icon: ViewSidebarOutlinedIcon,
  },
];

function SettingsGroupLabel({ children }: { children: string }) {
  return (
    <Typography
      component="p"
      sx={{
        color: "var(--color-muted-foreground)",
        fontSize: "0.6875rem",
        fontWeight: 700,
        letterSpacing: "0.08em",
        px: 1.25,
        py: 0.75,
        textTransform: "uppercase",
      }}
    >
      {children}
    </Typography>
  );
}

export function SettingsMenu() {
  const { mode, setMode } = useColorScheme();
  const { navLayout, setNavLayout, layoutControlsVisible } = useLabSettings();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);
  const theme = mode ?? "system";

  const openMenu = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const closeMenu = () => {
    setAnchorEl(null);
  };

  const onSelect = (option: Theme | NavLayout) => {
    closeMenu();
    if (option === theme || option === navLayout) {
      return;
    }

    if (option === "light" || option === "dark" || option === "system") {
      setMode(option);
    } else {
      setNavLayout(option);
    }
  };

  return (
    <>
      <IconButton
        aria-label="Open site settings"
        aria-controls={open ? "site-settings-menu" : undefined}
        aria-expanded={open ? "true" : undefined}
        aria-haspopup="menu"
        className="settings-toggle-button"
        onClick={openMenu}
        size="small"
      >
        <SettingsOutlinedIcon fontSize="small" />
      </IconButton>
      <Menu
        id="site-settings-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={closeMenu}
        className="settings-menu"
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              width: "18rem",
              maxWidth: "calc(100vw - 2rem)",
              borderRadius: 0,
            },
          },
          list: {
            "aria-label": "Site settings",
            dense: true,
          },
        }}
      >
        <Box sx={{ pb: 0.5 }}>
          <SettingsGroupLabel>Theme</SettingsGroupLabel>
          {themeOptions.map(({ key, label, description, icon: Icon }) => {
            const selected = theme === key;

            return (
              <MenuItem
                key={key}
                selected={selected}
                onClick={() => onSelect(key)}
              >
                <ListItemIcon>
                  <Icon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={label} secondary={description} />
                {selected ? <CheckOutlinedIcon fontSize="small" /> : null}
              </MenuItem>
            );
          })}
        </Box>

        {layoutControlsVisible && <div className="hidden sm:block">
          <Divider />

          <Box sx={{ pt: 0.5 }}>
            <SettingsGroupLabel>Navigation</SettingsGroupLabel>
            {navOptions.map(({ key, label, description, icon: Icon }) => {
              const selected = navLayout === key;

              return (
                <MenuItem
                  key={key}
                  selected={selected}
                  onClick={() => onSelect(key)}
                >
                  <ListItemIcon>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary={label} secondary={description} />
                  {selected ? <CheckOutlinedIcon fontSize="small" /> : null}
                </MenuItem>
              );
            })}
          </Box>
        </div>}
      </Menu>
    </>
  );
}
