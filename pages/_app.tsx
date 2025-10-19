import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { AuthProvider } from '../context/AuthContext';
import SessionExpiryWarning from '../components/SessionExpiryWarning';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>JobSootra - Your Career Journey Partner</title>
        <meta name="description" content="Find your perfect career with JobSootra. Your trusted guide to discovering opportunities that ignite your passion." />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <AuthProvider>
        <SessionExpiryWarning />
        <Component {...pageProps} />
      </AuthProvider>
    </>
  );
}
