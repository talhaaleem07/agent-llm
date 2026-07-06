// app/layout.jsx

import "./globals.css";
import { ShellClient } from "../components/shellClient";

export const metadata = {
  title: "Blog Agent — LangGraph Console",
  description:
    "Enter a title. Watch a four-node LangGraph agent plan, write, illustrate, and compose a full blog post.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ShellClient>{children}</ShellClient>
      </body>
    </html>
  );
}