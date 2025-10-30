import {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
 
const nextConfig: NextConfig = {
    typescript: {
    // Advertencia: Esto permitirá que tu proyecto se com ile incluso si tiene errores de tipo.
        ignoreBuildErrors: true,
  },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'skym-airlines-logos.s3.us-east-1.amazonaws.com',
            },
        ],
    },
};
 
const withNextIntl = createNextIntlPlugin();
export default withNextIntl(nextConfig);