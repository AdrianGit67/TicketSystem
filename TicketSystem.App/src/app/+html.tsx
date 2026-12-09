import { ScrollViewStyleReset, useServerDocumentContext } from "expo-router/html";
import { type PropsWithChildren } from "react";

const fontCss = `
body, body * {
  font-family: "DM Sans", "Segoe UI", Roboto, Arial, sans-serif !important;
}
`;

export default function Root({ children }: PropsWithChildren) {
   const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } = useServerDocumentContext();
   return (
      <html lang="pl" {...htmlAttributes}>
         <head>
            <meta charSet="utf-8" />
            <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
            <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
            <ScrollViewStyleReset />
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
            <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
            <style dangerouslySetInnerHTML={{ __html: fontCss }} />
            {headNodes}
         </head>
         <body {...bodyAttributes}>
            {children}
            {bodyNodes}
         </body>
      </html>
   );
}