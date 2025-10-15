import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { AuthProvider } from '../context/AuthContext';
import SessionExpiryWarning from '../components/SessionExpiryWarning';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>Joblomo - Jobs You Love More</title>
        <meta name="description" content="Find jobs you love more with Joblomo. Discover careers that ignite your passion." />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <AuthProvider>
        <SessionExpiryWarning />
        <Component {...pageProps} />
      </AuthProvider>
    </>
  );
}
