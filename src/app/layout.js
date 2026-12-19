import { Plus_Jakarta_Sans } from "next/font/google";
import Toaster from "@/components/ui/Toaster/Toaster";
import ThemeScript from "@/components/theme/ThemeScript";
import ThemeSync from "@/components/theme/ThemeSync";
import "@/styles/app.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata = {
  title: {
    default: "BizzMoney",
    template: "%s · BizzMoney",
  },
  description: "Business money, cards and ad spend in one place.",
};

export const viewport = {
  themeColor: "#060b26",
};

export default function RootLayout({ children }) {
  return (
    // ThemeScript sets the saved theme colors on <html> before React loads, so
    // this element's attributes differ from the server HTML on purpose.
    <html lang="en" className={jakarta.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <ThemeScript />
        {children}
        <ThemeSync />
        <Toaster />
      </body>
    </html>
  );
}
