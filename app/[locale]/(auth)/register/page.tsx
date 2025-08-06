import { RegistrationForm } from "@/features/auth/components/RegistrationForm";
import { Box } from "@mui/material";

export default function Register() {
  return <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        backgroundColor: 'grey.50',
      }}
    >
        <RegistrationForm />
    </Box>
}