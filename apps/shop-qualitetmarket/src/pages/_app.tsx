import Head from "next/head";
import type { AppProps } from "next/app";
import "../styles/shop.css";

export default function ShopApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <link rel="icon" type="image/png" href="/branding/icon-512.png" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
