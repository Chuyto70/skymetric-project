'use client';

import { createTheme } from '@mui/material/styles';
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

const skymetricsColors = {
  primary: {
    main: '#2563eb',
    dark: '#1e40af',
  },
  blue: '#2563eb',
  blueLight: '#EFF6FF',
  blueDark: '#1E40AF',
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  grey: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
};

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: skymetricsColors.blue,
      light: skymetricsColors.blueLight,
      dark: skymetricsColors.blueDark,
    },
    secondary: {
      main: skymetricsColors.grey[800],
    },
    success: {
      main: skymetricsColors.success,
      light: skymetricsColors.successLight,
    },
    warning: {
      main: skymetricsColors.warning,
      light: skymetricsColors.warningLight,
    },
    error: {
      main: skymetricsColors.danger,
      light: skymetricsColors.dangerLight,
    },
    grey: skymetricsColors.grey,
    background: {
      default: skymetricsColors.grey[50],
      paper: '#FFFFFF',
    },
    text: {
        primary: skymetricsColors.grey[800],
        secondary: skymetricsColors.grey[600],
    }
  },
  typography: {
    fontFamily: inter.style.fontFamily,
    h1: {
      fontWeight: 700,
      fontSize: '2.5rem',
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: '8px',
          fontWeight: 600,
        },
        containedPrimary: {
            // Estilos para el botón primario
        }
      },
    },
    MuiTextField: {
        styleOverrides: {
            root: {
                // Estilos para todos los text fields
            }
        }
    }
  },
});

export default theme;