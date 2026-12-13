import AuraNavigation from "../components/aura-navigation";
import type { AppProps } from "next/app";
import Head from "next/head";
import QualitetWelcome from "../components/qualitet-welcome";
import "../styles/shop.css";

export default function ShopApp({ Component, pageProps }: AppProps) {
  return <><Head><link rel="icon" href="/qualitet-one.svg" type="image/svg+xml" /><link rel="manifest" href="/qualitet.webmanifest" /><meta name="theme-color" content="#101b32" /></Head><AuraNavigation /><Component {...pageProps} /><QualitetWelcome /></>;
}
